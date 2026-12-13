/* ===== Vista: consultas, visitas y seguimiento (CRM) ===== */
const QS={sel:null,fil:"abiertas",txt:""};
const ORD_EST={consulta:0,contactado:1,visita:2,visitado:3,negociacion:4,cerrada:5};
const alcanceQ=q=>q.est!=="perdida"?ORD_EST[q.est]:(q.vis.some(v=>v.e==="realizada")?3:q.vis.length?2:q.acc.length?1:0);
const dHoy=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const fD=s=>new Date(s+"T12:00");
const diasHasta=s=>Math.round((fD(s)-dHoy())/DIA-.5);
function agendaQ(){
  const out=[];CRMQ.forEach(q=>{q.vis.forEach(v=>{if(v.e==="programada")out.push({q,tipo:"visita",f:v.f,h:v.h,x:`Visita a ${q.inm}`})});q.rec.forEach((r,j)=>{if(!r.ok)out.push({q,tipo:"rec",f:r.f,x:r.x,j})})});
  return out.sort((a,b)=>(a.f+(a.h||"")).localeCompare(b.f+(b.h||"")));
}
function pintarCRM(){
  const ab=CRMQ.filter(q=>!["cerrada","perdida"].includes(q.est)),ag=agendaQ(),venc=ag.filter(a=>diasHasta(a.f)<0),sem=ag.filter(a=>a.tipo==="visita"&&diasHasta(a.f)>=0&&diasHasta(a.f)<=7);
  const cer=CRMQ.filter(q=>q.est==="cerrada"),cerP=cer.filter(q=>!qSim(q));
  $("qK").innerHTML=[["Consultas abiertas",ab.length,`${CRMQ.length} registradas · ${CRMQ.filter(qSim).length} de demostración`],["Visitas en 7 días",sem.length,sem[0]?`La próxima: ${fDia(fD(sem[0].f))} a las ${sem[0].h}`:"Ninguna programada"],
    ["Recordatorios pendientes",ag.filter(a=>a.tipo==="rec").length,venc.length?`<span class="down">${venc.length} ${venc.length===1?"vencido":"vencidos"}</span>`:"Ninguno vencido"],
    ["Operaciones cerradas",cer.length,`${cerP.length} propias · ${cer.length-cerP.length} simuladas`],["Conversión",CRMQ.length?num(cer.length/CRMQ.length*100,0)+" %":"—","De consulta a operación cerrada"]]
    .map(([l,v,s])=>`<div class="k"><div class="k-l">${l}</div><div class="k-v">${v}</div><div class="k-s">${s}</div></div>`).join("");
  segOn("qFil",QS.fil);
  const t=QS.txt.trim().toLowerCase();
  const L=CRMQ.filter(q=>(QS.fil==="todas"||(QS.fil==="abiertas"?!["cerrada","perdida"].includes(q.est):q.est===QS.fil))&&(!t||[q.id,q.cli.n,q.inm,q.nec,q.canal].join(" ").toLowerCase().includes(t))).sort((a,b)=>b.f.localeCompare(a.f));
  if(!QS.sel||!CRMQ.some(q=>q.id===QS.sel))QS.sel=(L[0]||CRMQ[0]||{}).id||null;
  $("qLista").innerHTML=L.length?L.map(q=>{const r=qInm(q);return `<button type="button" class="q-i ${q.id===QS.sel?"on":""}" data-qsel="${q.id}"><span class="q-i1"><b>${escR(q.cli.n)}</b><span class="q-e q-${q.est}">${CRM_EN[q.est]}</span></span>
     <span class="k-s">${q.id} · ${r?escR(tituloInm(r)):"Inmueble eliminado"} · ${fDia(fD(q.f))}</span><span class="k-s">${escR(q.canal)}${qSim(q)?" · demo":""}</span></button>`}).join(""):`<p class="k-s" style="padding:10px">Ninguna consulta con este filtro.</p>`;
  pintarDetQ();
  $("qAgenda").innerHTML=ag.length?`<ul class="q-ag">${ag.slice(0,12).map(a=>{const d=diasHasta(a.f);return `<li class="${d<0?"venc":d===0?"hoy":""}"><span class="q-agf"><b>${d===0?"Hoy":d===1?"Mañana":d<0?`Hace ${-d} d`:fDia(fD(a.f)).slice(0,-5)}</b>${a.h?`<span>${a.h}</span>`:""}</span><span><b>${a.tipo==="visita"?"Visita":"Recordatorio"}</b> · ${escR(a.x)}<br><button type="button" class="lnk" data-qsel="${a.q.id}">${a.q.id} · ${escR(a.q.cli.n)}</button></span></li>`}).join("")}</ul>`:`<p class="k-s">Nada pendiente.</p>`;
  const reach=[0,1,2,3,4,5].map(i=>CRMQ.filter(q=>alcanceQ(q)>=i).length),N=CRMQ.length||1,et=["Consulta recibida","Contactado","Visita programada","Visita realizada","Negociación","Operación cerrada"];
  $("qEmb").innerHTML=et.map((e,i)=>`<div class="emb-r"><span class="emb-n">${e}</span><span class="emb-b"><i style="width:${reach[i]/N*100}%"></i></span><b>${reach[i]}</b><span class="emb-p">${i&&reach[i-1]?num(reach[i]/reach[i-1]*100,0)+" % pasa":""}</span></div>`).join("")+
    `<p class="k-s" style="margin-top:8px">${CRMQ.filter(q=>q.est==="perdida").length} perdidas. Incluye las consultas de demostración; el informe comercial permite separarlas.</p>`;
}
function pintarDetQ(){
  const q=CRMQ.find(x=>x.id===QS.sel),el=$("qDet");
  if(!q){el.innerHTML=`<div class="pt-vacio"><b>Sin consultas.</b><p class="k-s">Registra la primera desde aquí o desde la ficha de un inmueble del portal.</p></div>`;return}
  const r=qInm(q),fs=r?fotosInm(r):[],cerr=["cerrada","perdida"].includes(q.est);
  const tl=[...q.acc.map(a=>({f:a.f,t:CRM_ACC[a.t],x:a.x})),...q.vis.map(v=>({f:v.f,t:v.e==="programada"?"Visita programada":v.e==="realizada"?"Visita realizada":"Visita "+v.e,x:[v.h?`a las ${v.h}`:"",v.r,v.x].filter(Boolean).join(" · ")})),...(q.op?[{f:q.op.f,t:"Operación cerrada",x:`${q.op.tipo==="venta"?"Venta":"Alquiler"} por ${eur(q.op.precio)}${q.op.tipo==="alquiler"?"/mes":""} · honorarios ${eur(q.op.hon)}`}]:[]),...(q.est==="perdida"?[{f:q.fp||q.f,t:"Perdida",x:q.motivo}]:[])].sort((a,b)=>b.f.localeCompare(a.f));
  el.innerHTML=`<div class="q-dh"><div><span class="k-s">${q.id} · alta ${fDia(fD(q.f))}${qSim(q)?" · <span class=\"chip simulado\" style=\"cursor:default\">Demo</span>":""}</span><h2>${escR(q.cli.n)}</h2></div>
    <label class="im-row">Estado ${selx("qEst",CRM_EST.map(([k,t])=>[k,t]),q.est)}</label></div>
   <div class="q-inm">${r?`<button type="button" class="im-th sm ${fs[0]&&bib()[fs[0]].tipo==="collage"?"es-collage":""}" data-inm="${r.id}" aria-label="Abrir ficha de ${r.id}">${fs[0]?imgTag(fs[0]):""}</button><div><button type="button" class="lnk" data-inm="${r.id}"><b>${escR(tituloInm(r))}</b></button><div class="k-s">${r.id} · ${escR(cpBarrio(val(r,"cp")))} · ${eur(val(r,"precio"))}${val(r,"op")==="alquiler"?"/mes":""} · ${escR(val(r,"estadoCom"))}</div></div>`:`<p class="k-s">El inmueble ya no está en el registro.</p>`}</div>
   <dl class="pf-dl"><div><dt>Canal</dt><dd>${escR(q.canal)}</dd></div><div><dt>Presupuesto</dt><dd>${q.pres?eur(q.pres)+(r&&val(r,"op")==="alquiler"?"/mes":""):"—"}</dd></div><div><dt>Contacto</dt><dd>${[q.cli.tel,q.cli.email].filter(Boolean).map(escR).join(" · ")||"Sin datos de contacto"}</dd></div><div><dt>Necesidad</dt><dd>${escR(q.nec||"—")}</dd></div></dl>
   <div class="q-acc">${cerr?"":`<button class="btn" type="button" data-qa="contacto">Registrar contacto</button><button class="btn" type="button" data-qa="visita">Programar visita</button><button class="btn" type="button" data-qa="rec">Recordatorio</button><button class="btn pri" type="button" data-qa="op">Convertir en operación</button><button class="btn" type="button" data-qa="perdida">Marcar como perdida</button>`}<button class="btn" type="button" data-qa="editar">Editar</button><button class="btn" type="button" data-qa="anon">Borrar datos personales</button></div>
   ${q.vis.some(v=>v.e==="programada")?`<div class="q-sec"><h3>Visitas pendientes</h3>${q.vis.map((v,j)=>v.e!=="programada"?"":`<div class="q-vis"><span><b>${fDia(fD(v.f))}</b> a las ${v.h}</span><button class="btn" type="button" data-qres="${j}">Registrar resultado</button></div>`).join("")}</div>`:""}
   ${q.rec.length?`<div class="q-sec"><h3>Recordatorios</h3>${q.rec.map((x,j)=>`<label class="im-chk q-rec ${!x.ok&&diasHasta(x.f)<0?"venc":""}"><input type="checkbox" data-qrec="${j}" ${x.ok?"checked":""}> <span>${fDia(fD(x.f))} · ${escR(x.x)}</span></label>`).join("")}</div>`:""}
   <div class="q-sec"><h3>Historial de contactos</h3>${tl.length?`<ol class="q-tl">${tl.map(x=>`<li><span class="k-s">${fDia(fD(x.f))}</span><b>${x.t}</b>${x.x?`<p>${escR(x.x)}</p>`:""}</li>`).join("")}</ol>`:`<p class="k-s">Sin actuaciones todavía.</p>`}</div>`;
  $("f-qEst").onchange=e=>{cambiarEstQ(q,e.target.value)};
  el.querySelectorAll("[data-qa]").forEach(b=>b.onclick=()=>({contacto:formContacto,visita:formVisita,rec:formRec,op:formOperacion,perdida:formPerdida,editar:x=>formConsulta(x),anon:anonimizar})[b.dataset.qa](q));
  el.querySelectorAll("[data-qres]").forEach(b=>b.onclick=()=>formResultado(q,+b.dataset.qres));
  el.querySelectorAll("[data-qrec]").forEach(c=>c.onchange=()=>{q.rec[+c.dataset.qrec].ok=c.checked;guardarCRM();pintarCRM()});
}
function cambiarEstQ(q,e){if(e==="cerrada"&&!q.op){formOperacion(q);pintarDetQ();return}if(e==="perdida"&&q.est!=="perdida"){formPerdida(q);pintarDetQ();return}q.est=e;guardarCRM();pintarCRM();toast("Estado actualizado")}
const avanza=(q,e)=>{if(q.est!=="perdida"&&q.est!=="cerrada"&&ORD_EST[e]>ORD_EST[q.est])q.est=e};
document.addEventListener("click",e=>{const b=e.target.closest("[data-qsel]");if(b){QS.sel=b.dataset.qsel;pintarCRM();if(innerWidth<900)$("qDet").scrollIntoView({behavior:"smooth"})}});
document.querySelector('[data-seg="qFil"]').addEventListener("click",e=>{const b=e.target.closest("button");if(b){QS.fil=b.dataset.v;QS.sel=null;pintarCRM()}});
$("qBus").oninput=e=>{QS.txt=e.target.value;pintarCRM()};
$("qNueva").onclick=()=>formConsulta(null);

function formConsulta(q,inmPre){
  const nuevo=!q,opts=INM.filter(r=>!esTercero(r)).map(r=>[r.id,`${r.id} · ${tituloInm(r)} · ${eur(val(r,"precio"))}`]);
  abrirDlg(`<form id="fmQ" novalidate><div class="dp-h"><div><h2>${nuevo?"Nueva consulta":"Editar "+q.id}</h2><p class="k-s">Cliente, inmueble, canal y necesidad quedan unidos. Luego no hay que volver a escribirlos.</p></div><button class="x" type="button" data-gmcerrar aria-label="Cerrar">×</button></div><div class="fm-g">
    ${campo("cli","Nombre del cliente",inpx("cli",q?q.cli.n:"",'maxlength="60" autocomplete="off"'),"",true)}
    ${campo("tel","Teléfono",inpx("tel",q?q.cli.tel:"",'type="tel" maxlength="20" autocomplete="off"'))}
    ${campo("email","Correo",inpx("email",q?q.cli.email:"",'type="email" maxlength="80" autocomplete="off"'))}
    <div class="fm-c full"><label class="im-chk"><input type="checkbox" name="consent" ${!q||q.cli.consent?"checked":""}> El cliente ha aceptado que guardemos sus datos para gestionar su consulta</label><span class="fm-err" id="e-consent" role="alert"></span></div>
    ${campo("inm","Inmueble",selx("inm",[["","Elige…"],...opts],q?q.inm:inmPre),"",true)}
    ${campo("canal","Canal de captación",selx("canal",CRM_CAN,q?q.canal:(inmPre?"Portal de Cierzo Hogar":CRM_CAN[0])))}
    ${campo("f","Fecha",inpx("f",q?q.f:hoyISO(),'type="date" max="'+hoyISO()+'"'))}
    ${campo("pres","Presupuesto del cliente (€)",inpx("pres",q?q.pres:"",'type="number" min="0" step="10"'),"Al mes si busca alquiler")}
    ${campo("nec","Qué necesita",`<textarea id="f-nec" name="nec" rows="2" maxlength="300">${escR(q?q.nec:"")}</textarea>`,"",true)}
    ${nuevo?campo("acc","Primera actuación (opcional)",`<div class="fm-2">${selx("accT",Object.entries(CRM_ACC),"llamada")}<input name="accX" maxlength="200" placeholder="Qué se habló"></div>`,"",true):""}
   </div><div class="fm-pie"><button class="btn" type="button" data-gmcerrar>Cancelar</button><button class="btn pri" type="submit">${nuevo?"Registrar consulta":"Guardar"}</button></div></form>`,700);
  const f=$("fmQ");
  f.onsubmit=e=>{e.preventDefault();const d={n:f.cli.value.trim(),tel:f.tel.value.trim(),email:f.email.value.trim(),consent:f.consent.checked,inm:f.inm.value,canal:f.canal.value,f:f.f.value,pres:f.pres.value===""?null:+f.pres.value,nec:f.nec.value.trim()},E={};
    if(d.n.length<2)E.cli="Escribe el nombre o una referencia del cliente.";
    if(!telOk(d.tel))E.tel="Teléfono no válido.";if(!mailOk(d.email))E.email="Correo no válido.";
    if(!d.consent)E.consent="Sin su consentimiento no podemos guardar la consulta con sus datos.";
    if(!inmId(d.inm))E.inm="Elige el inmueble.";if(!d.f||d.f>hoyISO())E.f="La fecha no puede ser futura.";
    if(d.pres!=null&&!(d.pres>=0&&d.pres<=5000000))E.pres="Importe no válido.";
    if(!errores(f,E))return;
    if(nuevo){let n=1;while(CRMQ.some(x=>x.id==="Q-"+String(n).padStart(3,"0")))n++;
      const nq={id:"Q-"+String(n).padStart(3,"0"),sim:false,f:d.f,cli:{n:d.n,tel:d.tel,email:d.email,consent:true},inm:d.inm,canal:d.canal,nec:d.nec,pres:d.pres,est:"consulta",acc:[],vis:[],rec:[],op:null,motivo:""};
      if(f.accX.value.trim()){nq.acc.push({f:d.f,t:f.accT.value,x:f.accX.value.trim()});nq.est="contactado"}
      CRMQ.push(nq);QS.sel=nq.id;QS.fil="abiertas"}
    else{Object.assign(q,{f:d.f,inm:d.inm,canal:d.canal,nec:d.nec,pres:d.pres});Object.assign(q.cli,{n:d.n,tel:d.tel,email:d.email,consent:true})}
    guardarCRM();cerrarDlg();toast(nuevo?"Consulta registrada":"Consulta actualizada");
    if(vista!=="crm"){cerrarInm();if($("ptFicha").classList.contains("on"))cerrarFichaPt();location.hash="#crm"}else pintarCRM()};
}
function formContacto(q){
  abrirDlg(`<form id="fmC" novalidate><div class="dp-h"><h2>Registrar contacto · ${escR(q.cli.n)}</h2><button class="x" type="button" data-gmcerrar aria-label="Cerrar">×</button></div><div class="fm-g">
   ${campo("t","Tipo",selx("t",Object.entries(CRM_ACC),"llamada"))}${campo("f","Fecha",inpx("f",hoyISO(),'type="date" max="'+hoyISO()+'"'))}
   ${campo("x","Resumen",`<textarea id="f-x" name="x" rows="3" maxlength="300"></textarea>`,"",true)}</div>
   <div class="fm-pie"><button class="btn" type="button" data-gmcerrar>Cancelar</button><button class="btn pri" type="submit">Guardar</button></div></form>`,560);
  $("fmC").onsubmit=e=>{e.preventDefault();const f=e.target,E={};if(f.x.value.trim().length<3)E.x="Resume qué se habló.";if(!f.f.value||f.f.value<q.f)E.f="No puede ser anterior a la consulta.";if(!errores(f,E))return;
    q.acc.push({f:f.f.value,t:f.t.value,x:f.x.value.trim()});avanza(q,"contactado");guardarCRM();cerrarDlg();pintarCRM();toast("Contacto registrado")};
}
function formVisita(q){
  abrirDlg(`<form id="fmV" novalidate><div class="dp-h"><h2>Programar visita · ${escR(q.inm)}</h2><button class="x" type="button" data-gmcerrar aria-label="Cerrar">×</button></div><div class="fm-g">
   ${campo("f","Día",inpx("f","",'type="date" min="'+hoyISO()+'"'))}${campo("h","Hora",inpx("h","18:00",'type="time" min="08:00" max="21:00"'))}
   <div class="fm-c full"><label class="im-chk"><input type="checkbox" name="rec" checked> Crear un recordatorio para confirmar la visita el día anterior</label></div></div>
   <div class="fm-pie"><button class="btn" type="button" data-gmcerrar>Cancelar</button><button class="btn pri" type="submit">Programar</button></div></form>`,520);
  $("fmV").onsubmit=e=>{e.preventDefault();const f=e.target,E={};if(!f.f.value||f.f.value<hoyISO())E.f="Elige un día a partir de hoy.";if(!/^\d\d:\d\d$/.test(f.h.value)||f.h.value<"08:00"||f.h.value>"21:00")E.h="Entre las 8:00 y las 21:00.";
    const choque=CRMQ.some(x=>x.vis.some(v=>v.e==="programada"&&v.f===f.f.value&&v.h===f.h.value));if(choque)E.h="Ya hay otra visita a esa hora.";if(!errores(f,E))return;
    q.vis.push({f:f.f.value,h:f.h.value,e:"programada",r:"",x:""});
    if(f.rec.checked){const d=fD(f.f.value);d.setDate(d.getDate()-1);const s=d.toISOString().slice(0,10);q.rec.push({f:s<hoyISO()?hoyISO():s,x:`Confirmar la visita del ${fDia(fD(f.f.value))} a las ${f.h.value}`,ok:false})}
    avanza(q,"visita");guardarCRM();cerrarDlg();pintarCRM();toast("Visita programada")};
}
function formResultado(q,j){
  const v=q.vis[j];
  abrirDlg(`<form id="fmR" novalidate><div class="dp-h"><h2>Resultado de la visita del ${fDia(fD(v.f))}</h2><button class="x" type="button" data-gmcerrar aria-label="Cerrar">×</button></div><div class="fm-g">
   ${campo("e","Qué pasó",selx("e",[["realizada","Se hizo la visita"],["cancelada","Se canceló"],["no acudió","El cliente no acudió"]],"realizada"))}
   ${campo("r","Valoración del cliente",selx("r",["Le interesa","Duda","No le interesa"],"Le interesa"))}
   ${campo("x","Notas",`<textarea id="f-x" name="x" rows="3" maxlength="300"></textarea>`,"",true)}</div>
   <div class="fm-pie"><button class="btn" type="button" data-gmcerrar>Cancelar</button><button class="btn pri" type="submit">Guardar resultado</button></div></form>`,560);
  $("fmR").onsubmit=e=>{e.preventDefault();const f=e.target;Object.assign(v,{e:f.e.value,r:f.e.value==="realizada"?f.r.value:"",x:f.x.value.trim()});
    if(f.e.value==="realizada"){avanza(q,"visitado");if(f.r.value==="Le interesa")avanza(q,"negociacion")}guardarCRM();cerrarDlg();pintarCRM();toast("Resultado guardado")};
}
function formRec(q){
  abrirDlg(`<form id="fmRc" novalidate><div class="dp-h"><h2>Nuevo recordatorio</h2><button class="x" type="button" data-gmcerrar aria-label="Cerrar">×</button></div><div class="fm-g">
   ${campo("f","Día",inpx("f",hoyISO(),'type="date" min="'+hoyISO()+'"'))}${campo("x","Qué hay que hacer",inpx("x","",'maxlength="120"'),"",true)}</div>
   <div class="fm-pie"><button class="btn" type="button" data-gmcerrar>Cancelar</button><button class="btn pri" type="submit">Guardar</button></div></form>`,520);
  $("fmRc").onsubmit=e=>{e.preventDefault();const f=e.target,E={};if(!f.f.value||f.f.value<hoyISO())E.f="Elige hoy o un día posterior.";if(f.x.value.trim().length<3)E.x="Escribe la tarea.";if(!errores(f,E))return;
    q.rec.push({f:f.f.value,x:f.x.value.trim(),ok:false});guardarCRM();cerrarDlg();pintarCRM();toast("Recordatorio creado")};
}
function formOperacion(q){
  const r=qInm(q);if(!r){toast("El inmueble ya no está en el registro");return}
  const op=val(r,"op"),pre=val(r,"precio"),hon=op==="venta"?Math.round(pre*.03):pre;
  abrirDlg(`<form id="fmO" novalidate><div class="dp-h"><div><h2>Convertir en operación</h2><p class="k-s">${escR(q.cli.n)} · ${r.id} ${escR(tituloInm(r))}. Los datos del cliente y del inmueble ya están: solo faltan las cifras finales.</p></div><button class="x" type="button" data-gmcerrar aria-label="Cerrar">×</button></div><div class="fm-g">
   ${campo("f","Fecha de firma",inpx("f",hoyISO(),'type="date" max="'+hoyISO()+'"'))}
   ${campo("precio",op==="venta"?"Precio de venta (€)":"Renta mensual firmada (€)",inpx("precio",pre,'type="number" min="1"'))}
   ${campo("hon","Honorarios de Cierzo Hogar (€)",inpx("hon",hon,'type="number" min="0"'),op==="venta"?"Por defecto, el 3 % del precio":"Por defecto, una mensualidad. En vivienda habitual los paga el propietario (Ley 12/2023).")}
   ${esSim(r)||qSim(q)?`<p class="fm-c full k-s">El inmueble o la consulta son de demostración: la operación se guarda como simulada y no se suma a las operaciones propias.</p>`:""}
   </div><div class="fm-pie"><button class="btn" type="button" data-gmcerrar>Cancelar</button><button class="btn pri" type="submit">Cerrar la operación</button></div></form>`,600);
  $("fmO").onsubmit=e=>{e.preventDefault();const f=e.target,E={};if(!f.f.value||f.f.value<q.f||f.f.value>hoyISO())E.f="Entre la fecha de la consulta y hoy.";if(!(+f.precio.value>0))E.precio="Indica el importe.";if(!(+f.hon.value>=0))E.hon="Indica los honorarios (0 si no hay).";if(!errores(f,E))return;
    q.op={f:f.f.value,precio:+f.precio.value,hon:+f.hon.value,tipo:op};q.est="cerrada";
    q.rec.forEach(x=>x.ok=true);guardarCRM();
    setCampo(r,"estadoCom",op==="venta"?"Vendido":"Alquilado");if(r.src==="cartera"&&op==="alquiler"){r.o.firmado=true}
    sincronizarAltas();cerrarDlg();pintarCRM();
    const gi=val(r,"gestion")==="Alquiler con gestión integral"&&r.src!=="cartera"&&!val(r,"enCartera");
    toast(gi?`Operación cerrada. ${r.id} tiene gestión integral: incorpóralo a la cartera desde su ficha`:"Operación cerrada y estado del inmueble actualizado")};
}
function formPerdida(q){
  abrirDlg(`<form id="fmP" novalidate><div class="dp-h"><h2>Marcar como perdida</h2><button class="x" type="button" data-gmcerrar aria-label="Cerrar">×</button></div><div class="fm-g">
   ${campo("m","Motivo",selx("m",MOTIVOS,MOTIVOS[0]),"",true)}</div>
   <div class="fm-pie"><button class="btn" type="button" data-gmcerrar>Cancelar</button><button class="btn pri" type="submit">Guardar</button></div></form>`,480);
  $("fmP").onsubmit=e=>{e.preventDefault();q.est="perdida";q.motivo=e.target.m.value;q.fp=hoyISO();q.rec.forEach(x=>x.ok=true);guardarCRM();cerrarDlg();pintarCRM();toast("Consulta marcada como perdida")};
}
function anonimizar(q){
  abrirDlg(`<div class="dp-h"><h2>Borrar datos personales</h2><button class="x" type="button" data-gmcerrar aria-label="Cerrar">×</button></div>
   <p>Se borran el nombre, el teléfono y el correo de <b>${escR(q.cli.n)}</b>. La consulta se queda como «Cliente anónimo» para no perder las estadísticas. No se puede deshacer.</p>
   <div class="fm-pie"><button class="btn" type="button" data-gmcerrar>Cancelar</button><button class="btn pri" type="button" id="anOk">Borrar sus datos</button></div>`,480);
  $("anOk").onclick=()=>{q.cli={n:"Cliente anónimo "+q.id.slice(2),tel:"",email:"",consent:false};q.acc.forEach(a=>a.x="[Texto borrado al anonimizar]");guardarCRM();cerrarDlg();pintarCRM();toast("Datos personales borrados")};
}
