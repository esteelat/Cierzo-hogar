/* ===== Diálogos y formularios con validación ===== */
function abrirDlg(html,ancho){const g=$("gm");$("gmIn").innerHTML=html;$("gmIn").style.maxWidth=(ancho||640)+"px";g.classList.add("on");g.setAttribute("aria-hidden","false");
  setTimeout(()=>{const f=$("gmIn").querySelector("input:not([type=hidden]):not([type=checkbox]),select,textarea");if(f)f.focus()},30)}
function cerrarDlg(){$("gm").classList.remove("on");$("gm").setAttribute("aria-hidden","true")}
$("gm").addEventListener("click",e=>{if(e.target.id==="gm"||e.target.closest("[data-gmcerrar]"))cerrarDlg()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("gm").classList.contains("on")){e.stopPropagation();cerrarDlg()}},true);
const campo=(n,l,html,ayuda,full)=>`<div class="fm-c${full?" full":""}" data-c="${n}"><label for="f-${n}">${l}</label>${html}${ayuda?`<small>${ayuda}</small>`:""}<span class="fm-err" id="e-${n}" role="alert"></span></div>`;
const inpx=(n,v,attr="")=>`<input id="f-${n}" name="${n}" value="${escR(v??"")}" ${attr}>`;
const selx=(n,opts,v)=>`<select id="f-${n}" name="${n}">${opts.map(o=>{const[k,t]=Array.isArray(o)?o:[o,o];return `<option value="${escR(k)}" ${String(k)===String(v??"")?"selected":""}>${escR(t)}</option>`}).join("")}</select>`;
function errores(form,E){form.querySelectorAll(".fm-err").forEach(x=>x.textContent="");form.querySelectorAll("[aria-invalid]").forEach(x=>x.removeAttribute("aria-invalid"));
  Object.entries(E).forEach(([k,t])=>{const e=form.querySelector("#e-"+k),i=form.querySelector(`[name="${k}"]`);if(e)e.textContent=t;if(i)i.setAttribute("aria-invalid","true")});
  const k=Object.keys(E)[0];if(k){const i=form.querySelector(`[name="${k}"]`);if(i)i.focus();toast("Revisa los campos marcados")}return !k}
const telOk=t=>!t||/^[+\d][\d\s-]{6,16}$/.test(t.trim()),mailOk=t=>!t||/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t.trim());

/* ===== Vista: registro de inmuebles ===== */
const IM={tab:"inm",q:"",origen:"",est:"",gest:"",abierta:null};
function pintarInmuebles(){
  const T=INM,n=o=>T.filter(o).length;
  $("imK").innerHTML=[["Inmuebles en el registro",T.length,`${n(r=>val(r,"origen")==="propio")} propios · ${n(esSim)} simulados · ${n(esTercero)} de terceros`],
    ["Publicados en el portal",n(r=>!esTercero(r)&&enPortal(r.id)&&(r.src!=="cartera")),"Solo inmuebles propios o de demostración"],
    ["En cartera",CART.length,`${n(r=>r.src!=="cartera"&&val(r,"enCartera"))} incorporados desde el registro`],
    ["Con consultas abiertas",new Set(CRMQ.filter(q=>!["cerrada","perdida"].includes(q.est)).map(q=>q.inm)).size,`${CRMQ.length} consultas en total`],
    ["Cambios registrados",LS.get(GK.hist,[]).length,"Historial guardado en este navegador"]]
    .map(([l,v,s])=>`<div class="k"><div class="k-l">${l}</div><div class="k-v">${v}</div><div class="k-s">${s}</div></div>`).join("");
  segOn("imTab",IM.tab);
  $("imFil").hidden=IM.tab!=="inm";
  if(IM.tab==="inm")pintarListaInm();else if(IM.tab==="prop")pintarPropietarios();else pintarHistorial();
}
function filtrosInm(){
  $("imFil").innerHTML=`<input type="search" id="imQ" placeholder="Buscar por dirección, barrio, referencia o propietario" value="${escR(IM.q)}" aria-label="Buscar inmuebles">
   <label>Origen ${selx("imO",[["","Todos"],...Object.entries(ORIGEN).map(([k,o])=>[k,o.n])],IM.origen)}</label>
   <label>Estado ${selx("imE",[["","Todos"],...ESTCOM],IM.est)}</label>
   <label>Gestión ${selx("imG",[["","Todas"],...GESTION],IM.gest)}</label>`;
  $("imQ").oninput=e=>{IM.q=e.target.value;pintarListaInm()};
  $("f-imO").onchange=e=>{IM.origen=e.target.value;pintarListaInm()};$("f-imE").onchange=e=>{IM.est=e.target.value;pintarListaInm()};$("f-imG").onchange=e=>{IM.gest=e.target.value;pintarListaInm()};
}
function pintarListaInm(){
  const q=IM.q.trim().toLowerCase();
  const L=INM.filter(r=>(!IM.origen||val(r,"origen")===IM.origen)&&(!IM.est||val(r,"estadoCom")===IM.est)&&(!IM.gest||val(r,"gestion")===IM.gest)&&
    (!q||[r.id,val(r,"direccion"),cpBarrio(val(r,"cp")),val(r,"cp"),val(r,"propietario")].join(" ").toLowerCase().includes(q)))
    .sort((a,b)=>String(val(b,"alta")).localeCompare(String(val(a,"alta"))));
  $("imBody").innerHTML=L.length?`<div class="im-lista">${L.map(filaInm).join("")}</div>`:`<div class="pt-vacio"><b>Ningún inmueble con estos filtros.</b><p class="k-s">Cambia la búsqueda o da de alta uno nuevo.</p></div>`;
}
function chipOrigen(r){const o=ORIGEN[val(r,"origen")];return `<span class="chip ${o.c}" style="cursor:default" title="${escR(o.d)}">${o.n}</span>`}
function pillCom(e){const c={"Alquilado":"ok","Vendido":"ok","Reservado":"warn","Retirado":"neu","En captación":"neu"}[e]||"info";return `<span class="pill-c ${c}">${escR(e)}</span>`}
function filaInm(r){
  const fs=fotosInm(r),nq=CRMQ.filter(q=>q.inm===r.id).length,op=val(r,"op");
  return `<article class="im-f" data-inm="${r.id}" tabindex="0" role="button" aria-label="Abrir la ficha de ${escR(r.id)}">
   <div class="im-th ${fs[0]&&bib()[fs[0]].tipo==="collage"?"es-collage":""}">${fs[0]?imgTag(fs[0],'loading="lazy"'):`<span class="pt-sinf">Sin fotos</span>`}</div>
   <div class="im-b"><div class="im-l1"><b>${escR(tituloInm(r))}</b><span class="k-s">${r.id} · ${escR(cpBarrio(val(r,"cp")))} · ${val(r,"cp")}</span></div>
    <div class="im-l2">${chipOrigen(r)} ${pillCom(val(r,"estadoCom"))} <span class="k-s">${escR(val(r,"gestion")||"—")}</span>
     ${!esTercero(r)&&enPortal(r.id)&&r.src!=="cartera"?`<span class="im-fl">Portal</span>`:""}${r.src==="cartera"||val(r,"enCartera")?`<span class="im-fl">Cartera</span>`:""}${nq?`<span class="im-fl q">${nq} ${nq===1?"consulta":"consultas"}</span>`:""}${val(r,"destacado")?`<span class="im-fl d">Destacado</span>`:""}</div></div>
   <div class="im-p"><b>${eur(val(r,"precio"))}${op==="alquiler"?"<small>/mes</small>":""}</b><span class="k-s">${val(r,"m2")} m² · ${val(r,"hab")||0} hab.</span></div></article>`;
}
function pintarPropietarios(){
  const G={};INM.filter(r=>!esTercero(r)).forEach(r=>{const p=val(r,"propietario")||"Sin propietario";(G[p]=G[p]||[]).push(r)});
  $("imBody").innerHTML=`<p class="k-s" style="margin-top:0">Los contactos de propietarios son datos personales: solo se guardan si consta su consentimiento. Los de la demostración son ficticios.</p><div class="tw"><table class="md-t"><thead><tr><th>Propietario</th><th>Inmuebles</th><th>Gestión</th><th>Contacto</th><th class="num">Ingresos previstos al año</th></tr></thead><tbody>${Object.entries(G).sort((a,b)=>a[0].localeCompare(b[0],"es")).map(([p,rs])=>{
    const ing=rs.reduce((t,r)=>{const g=val(r,"gestion");return t+(g==="Alquiler con gestión integral"?PRECIO.gest*12:0)},0),c=rs.map(r=>val(r,"propContacto")).find(Boolean);
    return `<tr><td><b>${escR(p)}</b>${rs.some(esSim)?` <span class="chip simulado" style="cursor:default">Simulado</span>`:""}</td><td>${rs.map(r=>`<button type="button" class="lnk" data-inm="${r.id}">${r.id}</button>`).join(", ")}</td><td>${[...new Set(rs.map(r=>val(r,"gestion")))].map(escR).join(", ")}</td><td>${c?escR(c):`<span class="k-s">—</span>`}</td><td class="num">${ing?eur(ing):"—"}</td></tr>`}).join("")}</tbody></table></div>`;
}
function pintarHistorial(){
  const H=LS.get(GK.hist,[]);
  $("imBody").innerHTML=H.length?`<div class="tw"><table class="md-t"><thead><tr><th>Fecha</th><th>Inmueble</th><th>Campo</th><th>Antes</th><th>Después</th></tr></thead><tbody>${H.slice(0,200).map(h=>`<tr><td>${fDia(new Date(h.f))} ${new Date(h.f).toTimeString().slice(0,5)}</td><td><button type="button" class="lnk" data-inm="${h.id}">${h.id}</button></td><td>${escR(CAMPOS[h.campo]||h.campo)}</td><td class="k-s">${escR(h.antes)}</td><td>${escR(h.despues)}</td></tr>`).join("")}</tbody></table></div>`
    :`<div class="pt-vacio"><b>Todavía no hay cambios.</b><p class="k-s">Cada vez que alguien edita una ficha, el cambio queda aquí con la fecha y el valor anterior.</p></div>`;
}
document.querySelector('[data-seg="imTab"]').addEventListener("click",e=>{const b=e.target.closest("button");if(b){IM.tab=b.dataset.v;pintarInmuebles()}});

/* ===== Ficha maestra ===== */
function abrirInm(id){
  const r=inmId(id);if(!r)return;IM.abierta=id;
  const v=k=>val(r,k),fs=fotosInm(r),B=bib(),op=v("op"),z=zonaCp(v("cp")),ter=esTercero(r),vis=!ter&&enPortal(r.id)&&r.src!=="cartera";
  const QS=CRMQ.filter(q=>q.inm===id),H=LS.get(GK.hist,[]).filter(h=>h.id===id);
  const dl=[["Referencia",r.id],["Tipo",TIPOS[v("tipo")]||"—"],["Operación",op==="venta"?"Venta":"Alquiler"],["Dirección",v("direccion")],["Barrio y código postal",`${cpBarrio(v("cp"))} · ${v("cp")}`],["Superficie",v("m2")+" m²"],["Habitaciones",v("hab")??"—"],["Baños",v("banos")??"—"],["Planta",v("planta")||"—"],["Ascensor",v("ascensor")==null?"—":v("ascensor")?"Sí":"No"],["Exterior",v("exterior")==null?"—":v("exterior")?"Sí":"No"],["Estado",v("estado")||"—"],["Fecha de incorporación",v("alta")?fLarga(new Date(v("alta")+"T12:00")):"—"]];
  $("imIn").innerHTML=`<div class="pf-top"><button class="btn" type="button" data-imcerrar>← Volver</button><div class="im-acc">
     <button class="btn" type="button" id="imEd">Editar ficha</button>${vis?`<button class="btn" type="button" data-ficha="${r.id}">Ver en el portal</button>`:""}${r.src==="cartera"||v("enCartera")?`<a class="btn" href="#cartera" data-imcart="${r.id}">Ver en la cartera</a>`:""}
     <button class="x" type="button" data-imcerrar aria-label="Cerrar">×</button></div></div>
   <div class="im-head"><figure class="im-hf ${fs[0]&&B[fs[0]].tipo==="collage"?"es-collage":""}">${fs[0]?imgTag(fs[0]):`<span class="pt-sinf">Sin fotos</span>`}</figure>
    <div><span class="k-s">${r.id} · ${escR(cpBarrio(v("cp")))}</span><h2 id="imT">${escR(tituloInm(r))}</h2>
     <div class="pt-pr big"><b>${eur(v("precio"))}${op==="alquiler"?"<small>/mes</small>":""}</b>${v("m2")&&v("tipo")!=="habitacion"?`<span>${num(v("precio")/v("m2"),op==="venta"?0:1)} €/m²</span>`:""}</div>
     <div class="im-l2">${chipOrigen(r)} ${pillCom(v("estadoCom"))} ${vis?`<span class="im-fl">En el portal</span>`:""}${r.src==="cartera"||v("enCartera")?`<span class="im-fl">En cartera</span>`:""}${v("destacado")?`<span class="im-fl d">Destacado</span>`:""}</div>
     <p class="k-s">${escR(ORIGEN[v("origen")].d)}${z?` Zona de referencia: ${escR(z.n)}, alquiler medio declarado ${eur(z.alq)}/mes (AEAT 2024).`:""}</p></div></div>
   <div class="im-cols"><div>
    <section class="im-s"><h3>Datos del inmueble</h3><dl class="pf-dl">${dl.map(([k,x])=>`<div><dt>${k}</dt><dd>${escR(String(x))}</dd></div>`).join("")}</dl></section>
    <section class="im-s"><h3>Descripción</h3><p>${escR(v("desc")||"Sin descripción.")}</p><h3>Características y equipamiento</h3>${(v("caract")||[]).length?`<ul class="pf-ul">${v("caract").map(c=>`<li>${escR(c)}</li>`).join("")}</ul>`:`<p class="k-s">Sin características anotadas.</p>`}</section>
    <section class="im-s"><h3>Fotografías <span class="k-s">${fs.length}</span></h3>${ter?`<p class="k-s">Los anuncios de terceros no llevan fotos en el registro: se consultan en su web de origen.</p>`:`<div class="im-fotos">${fs.map((fid,j)=>`<figure class="${B[fid].tipo==="collage"?"es-collage":""}"><button type="button" class="pt-bimg" data-lb="${fid}" aria-label="Ver ${escR(B[fid].n||fid)}">${imgTag(fid,'loading="lazy"')}</button><figcaption>${j===0?"<b>Principal</b> · ":""}${escR(imgMeta(fid).est.join(", "))}
       <span class="im-fb">${j?`<button type="button" class="lnk" data-imf="pri" data-j="${j}">Principal</button>`:""}<button type="button" class="lnk" data-imf="del" data-j="${j}">Quitar</button></span></figcaption></figure>`).join("")||`<p class="k-s">Todavía no tiene fotos.</p>`}</div>
     <div class="im-acc" style="margin-top:8px"><label class="pf-add">Añadir desde la biblioteca <select id="imFAdd"><option value="">Elige una imagen…</option>${Object.entries(B).filter(([fid])=>!fs.includes(fid)).map(([fid,x])=>`<option value="${fid}">${escR(x.n||fid)} · ${escR(imgMeta(fid).est.join(", "))}</option>`).join("")}</select></label><label class="btn pf-up">Subir una foto<input type="file" accept="image/*" id="imFUp" hidden></label></div>`}</section>
    <section class="im-s"><h3>Documentación</h3>${(v("docs")||[]).length?`<ul class="im-docs">${v("docs").map((d,j)=>`<li><b>${escR(d.n)}</b><span class="k-s">${escR(d.t||"")} · ${d.f?fDia(new Date(d.f+"T12:00")):""}</span><button type="button" class="lnk" data-imdoc="${j}">Quitar</button></li>`).join("")}</ul>`:`<p class="k-s">Sin documentos anotados.</p>`}
     <form class="im-docf" id="imDocF" novalidate><input name="n" placeholder="Nombre del documento (por ejemplo, nota simple)" maxlength="80" aria-label="Nombre del documento"><select name="t" aria-label="Tipo de documento"><option>Contrato</option><option>Registro</option><option>Certificado energético</option><option>Cédula de habitabilidad</option><option>Inventario</option><option>Otro</option></select><button class="btn" type="submit">Anotar</button></form>
     <p class="k-s">La app solo guarda el nombre y la fecha del documento. Guardar los archivos necesita un servidor con almacenamiento privado.</p></section>
   </div><aside>
    <section class="im-s panel"><h3>Comercialización</h3><dl class="pf-dl one"><div><dt>Modalidad de gestión</dt><dd>${escR(v("gestion")||"—")}</dd></div></dl>
     <label class="im-row">Estado comercial ${selx("imEst",ESTCOM,v("estadoCom"))}</label>
     ${ter?`<p class="k-s">Al ser un anuncio de terceros no se puede publicar, destacar ni incorporar a la cartera.</p>`:`
     ${r.src==="cartera"?"":`<label class="im-chk"><input type="checkbox" id="imPub" ${v("publicado")?"checked":""}> Publicado en el portal</label><label class="im-chk"><input type="checkbox" id="imDest" ${v("destacado")?"checked":""}> Destacado en el portal</label>`}
     ${r.src==="cartera"||v("enCartera")?`<p class="k-s">Forma parte de la cartera${r.src==="cartera"?" de demostración":""}.</p>`:`<button class="btn" type="button" id="imCart">Incorporar a la cartera</button><p class="k-s">Pasa a la cartera con ingresos y gastos a cero, listo para registrar contratos e incidencias.</p>`}`}</section>
    <section class="im-s panel"><h3>Propietario</h3><p><b>${escR(v("propietario")||"Sin propietario")}</b></p><p class="k-s">${v("propContacto")?escR(v("propContacto"))+(v("propConsent")?" · consentimiento registrado":""):"Sin datos de contacto guardados."}</p></section>
    <section class="im-s panel"><h3>Consultas <span class="k-s">${Q.length}</span></h3>${Q.length?`<ul class="im-q">${Q.map(q=>`<li><button type="button" class="lnk" data-qir="${q.id}">${q.id} · ${escR(q.cli.n)}</button><span class="k-s">${CRM_EN[q.est]} · ${fDia(new Date(q.f+"T12:00"))}</span></li>`).join("")}</ul>`:`<p class="k-s">Sin consultas.</p>`}
     ${ter?"":`<button class="btn" type="button" data-qnueva="${r.id}">Registrar consulta</button>`}</section>
    <section class="im-s panel"><h3>Historial de cambios</h3>${H.length?`<ul class="im-h">${H.slice(0,8).map(h=>`<li><span class="k-s">${fDia(new Date(h.f))}</span> ${escR(CAMPOS[h.campo]||h.campo)}: <s>${escR(h.antes)}</s> → ${escR(h.despues)}</li>`).join("")}</ul>`:`<p class="k-s">Sin cambios desde que se creó.</p>`}</section>
   </aside></div>`;
  $("imFicha").classList.add("on");$("imFicha").setAttribute("aria-hidden","false");document.body.classList.add("pf-abierta");
  const re=()=>{abrirInm(id);refrescarModulos()};
  $("imEd").onclick=()=>formInm(r);
  $("f-imEst").onchange=e=>{setCampo(r,"estadoCom",e.target.value);sincronizarAltas();re();toast("Estado comercial actualizado")};
  if($("imPub"))$("imPub").onchange=e=>{setCampo(r,"publicado",e.target.checked);sincronizarAltas();re();toast(e.target.checked?"Publicado en el portal":"Retirado del portal")};
  if($("imDest"))$("imDest").onchange=e=>{setCampo(r,"destacado",e.target.checked);re()};
  if($("imCart"))$("imCart").onclick=()=>{setCampo(r,"enCartera",true);setCampo(r,"cartera",{meses:0,firmado:["Alquilado","Vendido"].includes(v("estadoCom")),gastos:{mant:0,rep:0,otros:0},prev:{mant:0,rep:0,otros:0},incid:""},true);sincronizarAltas();re();toast(`${r.id} incorporado a la cartera`)};
  $("imIn").querySelectorAll("[data-imf]").forEach(b=>b.onclick=()=>{const l=[...fs],j=+b.dataset.j;if(b.dataset.imf==="pri")l.unshift(l.splice(j,1)[0]);else l.splice(j,1);fijarFotos(r.id,l);histAdd(r.id,"fotos",fs.length+" fotos",l.length+" fotos");re()});
  if($("imFAdd"))$("imFAdd").onchange=e=>{if(!e.target.value)return;fijarFotos(r.id,[...fs,e.target.value]);histAdd(r.id,"fotos",fs.length+" fotos",(fs.length+1)+" fotos");re();toast("Foto añadida")};
  if($("imFUp"))$("imFUp").onchange=e=>{const f=e.target.files[0];if(f)subirFoto(f,nid=>{fijarFotos(r.id,[...fotosInm(r),nid]);histAdd(r.id,"fotos",fs.length+" fotos",(fs.length+1)+" fotos");re()})};
  $("imIn").querySelectorAll("[data-imdoc]").forEach(b=>b.onclick=()=>{const d=[...(v("docs")||[])];d.splice(+b.dataset.imdoc,1);setCampo(r,"docs",d);re()});
  $("imDocF").onsubmit=e=>{e.preventDefault();const n=e.target.n.value.trim();if(n.length<3){toast("Escribe el nombre del documento");e.target.n.focus();return}
    setCampo(r,"docs",[...(v("docs")||[]),{n,t:e.target.t.value,f:hoyISO()}]);re();toast("Documento anotado")};
  setTimeout(()=>$("imIn").querySelector("[data-imcerrar]").focus(),30);
}
function cerrarInm(){$("imFicha").classList.remove("on");$("imFicha").setAttribute("aria-hidden","true");if(!$("ptFicha").classList.contains("on"))document.body.classList.remove("pf-abierta");IM.abierta=null}
function refrescarModulos(){if(vista==="inmuebles")pintarInmuebles();else if(vista==="portal")pintarPortal();else if(vista==="cartera")pintarCartera();else if(vista==="crm")pintarCRM();else if(vista==="informes")pintarInformes()}
document.addEventListener("click",e=>{
  const a=e.target.closest("[data-inm]");if(a&&!e.target.closest("[data-imf],[data-imdoc]")){e.preventDefault();if($("ptFicha").classList.contains("on"))cerrarFichaPt();abrirInm(a.dataset.inm);return}
  if(e.target.closest("[data-imcerrar]")){cerrarInm();return}
  const c=e.target.closest("[data-imcart]");if(c){cerrarInm();CR.sel=c.dataset.imcart;return}
  const n=e.target.closest("[data-qnueva]");if(n){e.preventDefault();formConsulta(null,n.dataset.qnueva);return}
  const qi=e.target.closest("[data-qir]");if(qi){e.preventDefault();cerrarInm();if($("ptFicha").classList.contains("on"))cerrarFichaPt();QS.sel=qi.dataset.qir;if(vista!=="crm")location.hash="#crm";else pintarCRM();return}
});
document.addEventListener("keydown",e=>{const f=e.target.closest&&e.target.closest(".im-f[data-inm]");if(f&&e.key==="Enter")abrirInm(f.dataset.inm);if(e.key==="Escape"&&IM.abierta&&!$("gm").classList.contains("on"))cerrarInm()});

/* Alta y edición con validación */
function formInm(r){
  const nuevo=!r,v=k=>nuevo?null:val(r,k),car=v("caract")||[];
  const zonas=ZON.slice().sort((a,b)=>a.cp.localeCompare(b.cp)).map(z=>[z.cp,`${z.cp} · ${z.n}`]);
  abrirDlg(`<form id="fmInm" novalidate><div class="dp-h"><div><h2>${nuevo?"Dar de alta un inmueble":"Editar "+r.id}</h2><p class="k-s">${nuevo?"Se crea una ficha única que luego usan el portal, la cartera y el CRM.":"Cada cambio queda en el historial del inmueble."}</p></div><button class="x" type="button" data-gmcerrar aria-label="Cerrar">×</button></div>
   <div class="fm-g">
    ${nuevo?campo("origen","Origen",selx("origen",[["propio","Propio: captado por Cierzo Hogar"],["tercero","Anuncio de terceros (solo como referencia)"]],"propio"),"Los anuncios de terceros no se publican ni entran en la cartera.",true):`<div class="fm-c full"><label>Origen</label><p style="margin:2px 0">${chipOrigen(r)} <span class="k-s">No se puede cambiar.</span></p></div>`}
    ${campo("tipo","Tipo",selx("tipo",Object.entries(TIPOS),v("tipo")||"piso"))}
    ${campo("op","Operación",selx("op",[["alquiler","Alquiler"],["venta","Venta"]],v("op")||"alquiler"))}
    ${campo("direccion","Dirección",inpx("direccion",v("direccion"),'maxlength="120" autocomplete="off" placeholder="Calle y número"'),"Calle real; el número es opcional.",true)}
    ${campo("cp","Código postal y barrio",selx("cp",[["","Elige…"],...zonas],v("cp")),"Zonas con datos públicos en la app")}
    ${campo("planta","Planta",inpx("planta",v("planta"),'maxlength="12" placeholder="3.ª, bajo…"'))}
    ${campo("m2","Superficie (m²)",inpx("m2",v("m2"),'type="number" min="10" max="1000" inputmode="numeric"'))}
    ${campo("hab","Habitaciones",inpx("hab",v("hab")??"",'type="number" min="0" max="12"'))}
    ${campo("banos","Baños",inpx("banos",v("banos")??"",'type="number" min="0" max="6"'))}
    ${campo("precio","Precio (€)",inpx("precio",v("precio"),'type="number" min="1" step="1" inputmode="numeric"'),"Al mes si es alquiler")}
    ${campo("estado","Estado de conservación",selx("estado",["Buen estado","Reformado","A reformar","Obra nueva","—"],v("estado")||"Buen estado"))}
    <div class="fm-c full"><label>Características y equipamiento</label><div class="fm-chk">${[["ascensor","Ascensor",v("ascensor")],["exterior","Exterior",v("exterior")]].map(([k,t,on])=>`<label><input type="checkbox" name="${k}" ${on?"checked":""}> ${t}</label>`).join("")}${CARACT.filter(c=>!["Ascensor","Exterior"].includes(c)).map(c=>`<label><input type="checkbox" name="car" value="${escR(c)}" ${car.includes(c)?"checked":""}> ${escR(c)}</label>`).join("")}</div></div>
    ${campo("desc","Descripción",`<textarea id="f-desc" name="desc" rows="3" maxlength="900">${escR(v("desc")||"")}</textarea>`,"",true)}
    <h3 class="fm-h full">Propietario y gestión</h3>
    ${campo("propietario","Propietario",inpx("propietario",v("propietario"),'maxlength="80" autocomplete="off"'),"Nombre o referencia interna")}
    ${campo("propContacto","Teléfono o correo",inpx("propContacto",v("propContacto"),'maxlength="80" autocomplete="off"'),"Opcional")}
    <div class="fm-c full"><label class="im-chk"><input type="checkbox" name="propConsent" ${v("propConsent")?"checked":""}> Consta el consentimiento del propietario para guardar sus datos de contacto (RGPD)</label><span class="fm-err" id="e-propConsent" role="alert"></span></div>
    ${campo("gestion","Modalidad de gestión",selx("gestion",GESTION,v("gestion")||"Alquiler"))}
    ${campo("estadoCom","Estado comercial",selx("estadoCom",ESTCOM,v("estadoCom")||"En captación"))}
    ${campo("alta","Fecha de incorporación",inpx("alta",v("alta")||hoyISO(),'type="date" max="'+hoyISO()+'"'))}
    ${nuevo||r.src==="alta"?`<div class="fm-c"><label>&nbsp;</label><label class="im-chk"><input type="checkbox" name="publicado" ${v("publicado")?"checked":""}> Publicar en el portal</label></div>`:""}
   </div><div class="fm-pie"><button class="btn" type="button" data-gmcerrar>Cancelar</button><button class="btn pri" type="submit">${nuevo?"Dar de alta":"Guardar cambios"}</button></div></form>`,760);
  const f=$("fmInm");
  const syncG=()=>{const op=f.op.value,g=f.gestion;[...g.options].forEach(o=>o.disabled=op==="venta"?!o.value.startsWith("Venta"):o.value.startsWith("Venta"));if(g.selectedOptions[0].disabled)g.value=op==="venta"?"Venta en exclusiva":"Alquiler"};
  f.op.onchange=syncG;syncG();
  if(f.origen)f.origen.onchange=()=>{const t=f.origen.value==="tercero";if(f.publicado){f.publicado.checked=f.publicado.checked&&!t;f.publicado.disabled=t}};
  f.onsubmit=e=>{e.preventDefault();
    const d={tipo:f.tipo.value,op:f.op.value,direccion:f.direccion.value.trim(),cp:f.cp.value,planta:f.planta.value.trim(),m2:+f.m2.value,hab:f.hab.value===""?null:+f.hab.value,banos:f.banos.value===""?null:+f.banos.value,precio:+f.precio.value,estado:f.estado.value,
      ascensor:f.ascensor.checked,exterior:f.exterior.checked,caract:[...(f.ascensor.checked?["Ascensor"]:[]),...(f.exterior.checked?["Exterior"]:[]),...[...f.querySelectorAll('[name=car]:checked')].map(x=>x.value)],desc:f.desc.value.trim(),
      propietario:f.propietario.value.trim(),propContacto:f.propContacto.value.trim(),propConsent:f.propConsent.checked,gestion:f.gestion.value,estadoCom:f.estadoCom.value,alta:f.alta.value};
    const origen=nuevo?f.origen.value:val(r,"origen"),E={};
    if(d.direccion.length<5)E.direccion="Escribe la calle (mínimo 5 caracteres).";
    if(!zonaCp(d.cp))E.cp="Elige el código postal.";
    if(!(d.m2>=10&&d.m2<=1000))E.m2="Entre 10 y 1.000 m².";
    if(d.hab!=null&&!(d.hab>=0&&d.hab<=12&&Number.isInteger(d.hab)))E.hab="Número entero entre 0 y 12.";
    if(d.banos!=null&&!(d.banos>=0&&d.banos<=6&&Number.isInteger(d.banos)))E.banos="Número entero entre 0 y 6.";
    if(d.op==="alquiler"&&!(d.precio>=100&&d.precio<=10000))E.precio="Un alquiler entre 100 y 10.000 € al mes.";
    if(d.op==="venta"&&!(d.precio>=10000&&d.precio<=5000000))E.precio="Una venta entre 10.000 y 5.000.000 €.";
    if(!d.alta||d.alta>hoyISO())E.alta="La fecha no puede ser futura.";
    if(origen!=="tercero"&&d.propietario.length<2)E.propietario="Indica el propietario o una referencia.";
    if(d.propContacto&&!(telOk(d.propContacto)||mailOk(d.propContacto)))E.propContacto="Escribe un teléfono o un correo válidos.";
    if(d.propContacto&&!d.propConsent)E.propConsent="Sin consentimiento no se pueden guardar sus datos de contacto.";
    if(origen==="tercero"&&["Alquilado","Vendido"].includes(d.estadoCom)&&false)E.estadoCom="";
    if(!errores(f,E))return;
    if(nuevo){const id=nuevoIdInm(),pub=origen!=="tercero"&&f.publicado&&f.publicado.checked;
      ALTAS.push({id,origen,...d,publicado:pub,destacado:false,enCartera:false,docs:[],fotos:[]});guardarAltas();sincronizarAltas();histAdd(id,"origen","—","Alta: "+ORIGEN[origen].n);
      cerrarDlg();refrescarModulos();abrirInm(id);toast(`${id} dado de alta${pub?" y publicado en el portal":""}`);return}
    let n=0;for(const k in d)if(setCampo(r,k,d[k]))n++;
    if(f.publicado&&setCampo(r,"publicado",origen!=="tercero"&&f.publicado.checked))n++;
    sincronizarAltas();cerrarDlg();refrescarModulos();abrirInm(r.id);toast(n?`${n} ${n===1?"cambio guardado":"cambios guardados"}`:"Sin cambios")};
}
$("imAlta").onclick=()=>formInm(null);

/* Copia de seguridad: exporta e importa todo lo que la app guarda en este navegador */
$("imExp").onclick=()=>{const d={app:"Cierzo Hogar",version:VERSION.n,fecha:new Date().toISOString(),datos:{}};
  for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith("ch-"))d.datos[k]=localStorage.getItem(k)}
  const b=new Blob([JSON.stringify(d,null,1)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=`cierzo-hogar-copia-${hoyISO()}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  toast(`Copia descargada: ${Object.keys(d.datos).length} bloques de datos`)};
$("imImp").onchange=e=>{const file=e.target.files[0];if(!file)return;const fr=new FileReader();fr.onload=()=>{
  let d;try{d=JSON.parse(fr.result)}catch(err){toast("El archivo no es una copia válida");return}
  if(!d||d.app!=="Cierzo Hogar"||typeof d.datos!=="object"){toast("El archivo no es una copia de Cierzo Hogar");return}
  const ks=Object.keys(d.datos).filter(k=>k.startsWith("ch-"));
  abrirDlg(`<div class="dp-h"><div><h2>Restaurar la copia</h2><p class="k-s">Copia del ${fLarga(new Date(d.fecha))} · ${ks.length} bloques de datos</p></div><button class="x" type="button" data-gmcerrar aria-label="Cerrar">×</button></div>
    <p>Se sustituirán los datos guardados en este navegador (inmuebles, consultas, fotos subidas y preferencias) por los de la copia. La app se recargará.</p>
    <div class="fm-pie"><button class="btn" type="button" data-gmcerrar>Cancelar</button><button class="btn pri" type="button" id="impOk">Restaurar</button></div>`,520);
  $("impOk").onclick=()=>{try{for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(k.startsWith("ch-"))localStorage.removeItem(k)}ks.forEach(k=>localStorage.setItem(k,d.datos[k]));location.reload()}catch(err){toast("No se ha podido restaurar: falta espacio en el navegador")}}};
  fr.readAsText(file);e.target.value=""};
