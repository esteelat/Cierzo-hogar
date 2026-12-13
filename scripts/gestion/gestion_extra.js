/* ===== Informe de actividad comercial e inmuebles =====
   Indicadores preparados para el CMI: se calculan, pero NO sustituyen ni aprueban
   ningún objetivo del apartado 7. */
const ICOM={sim:true};
function datosComerciales(conSim){
  const R=INM.filter(r=>!esTercero(r)&&(conSim||!esSim(r))),Qs=CRMQ.filter(q=>conSim||!qSim(q));
  const vis=Qs.flatMap(q=>q.vis.filter(v=>v.e==="realizada").map(v=>({...v,q}))),ops=Qs.filter(q=>q.est==="cerrada"&&q.op);
  const tCom=ops.map(q=>{const r=qInm(q);return r&&val(r,"alta")?Math.max(0,Math.round((fD(q.op.f)-fD(val(r,"alta")))/DIA)):null}).filter(x=>x!=null);
  return {R,Qs,vis,ops,tCom};
}
function pintarInfComercial(){
  const D=datosComerciales(ICOM.sim),{R,Qs,vis,ops,tCom}=D,hon=ops.reduce((t,q)=>t+q.op.hon,0);
  const meses=[...Array(6)].map((_,i)=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-5+i);return d.toISOString().slice(0,7)});
  const porMes=k=>meses.map(m=>k(m));
  const capt=porMes(m=>R.filter(r=>String(val(r,"alta")).startsWith(m)).length),cons=porMes(m=>Qs.filter(q=>q.f.startsWith(m)).length),visM=porMes(m=>vis.filter(v=>v.f.startsWith(m)).length),opsM=porMes(m=>ops.filter(q=>q.op.f.startsWith(m)).length);
  const barrios={};R.forEach(r=>{const b=cpBarrio(val(r,"cp"));(barrios[b]=barrios[b]||{inm:0,alq:[],ven:[],q:0,v:0,o:0}).inm++;(val(r,"op")==="venta"?barrios[b].ven:barrios[b].alq).push(val(r,"precio"))});
  Qs.forEach(q=>{const r=qInm(q);if(!r||!barrios[cpBarrio(val(r,"cp"))])return;const b=barrios[cpBarrio(val(r,"cp"))];b.q++;b.v+=q.vis.filter(v=>v.e==="realizada").length;if(q.est==="cerrada")b.o++});
  const med=a=>a.length?a.reduce((t,v)=>t+v,0)/a.length:null;
  const KPI=[["Inmuebles captados",R.filter(r=>val(r,"origen")!=="sim"||ICOM.sim).length,"Nº de fichas propias en el registro","P1 Captar inmuebles en exclusiva"],
    ["Consultas recibidas",Qs.length,"Nº de consultas registradas en el CRM","C4 Reconocimiento de marca (sin ficha)"],
    ["Ratio visita / consulta",Qs.length?num(Qs.filter(q=>q.vis.some(v=>v.e==="realizada")).length/Qs.length*100,0)+" %":"—","Consultas con al menos una visita ÷ consultas","P5 Calidad de la comercialización (sin ficha)"],
    ["Conversión comercial",Qs.length?num(ops.length/Qs.length*100,0)+" %":"—","Operaciones cerradas ÷ consultas","F1 Ingresos por comisiones"],
    ["Tiempo medio de comercialización",tCom.length?num(med(tCom),0)+" días":"—","Días desde la incorporación del inmueble hasta la firma","P2 Reducir el tiempo de cierre"],
    ["Honorarios de las operaciones",eur(hon),"Suma de honorarios de las operaciones cerradas","F1 Ingresos por comisiones"]];
  const chs=CRM_CAN.map(c=>{const a=Qs.filter(q=>q.canal===c);return {c,n:a.length,v:a.filter(q=>q.vis.some(v=>v.e==="realizada")).length,o:a.filter(q=>q.est==="cerrada").length}}).filter(x=>x.n);
  const nS=CRMQ.filter(qSim).length,nP=CRMQ.length-nS;
  $("infHoja").innerHTML=`<div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap"><div><h1>Informe de actividad comercial</h1><p class="inf-meta">Cierzo Hogar · inmuebles, consultas, visitas y operaciones · generado el ${fLarga(new Date())}</p></div></div>
   <p class="inf-borrador"><b>${ICOM.sim?"Incluye datos de demostración.":"Solo datos propios."}</b> ${nP} consultas propias y ${nS} de demostración en este navegador. ${ICOM.sim?"Desmarca «Incluir datos simulados» para ver solo la actividad real.":""}</p>
   <h2>1. Resumen</h2><div class="tw"><table><tbody>${[["Inmuebles en el registro (sin terceros)",R.length],["Consultas recibidas",Qs.length],["Visitas realizadas",vis.length],["Operaciones cerradas",ops.length],["Conversión de consulta a operación",Qs.length?num(ops.length/Qs.length*100,1)+" %":"—"],["Honorarios generados",eur(hon)]].map(([k,v])=>`<tr><td>${k}</td><td><b>${v}</b></td></tr>`).join("")}</tbody></table></div>
   <h2>2. Evolución de los últimos seis meses</h2><div class="tw"><table><thead><tr><th></th>${meses.map(m=>`<th>${MESC[+m.slice(5)-1]} ${m.slice(2,4)}</th>`).join("")}</tr></thead><tbody>${[["Inmuebles captados",capt],["Consultas",cons],["Visitas realizadas",visM],["Operaciones cerradas",opsM]].map(([k,a])=>`<tr><td>${k}</td>${a.map(v=>`<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
   <h2>3. Conversión comercial</h2><p>De ${Qs.length} consultas, ${Qs.filter(q=>alcanceQ(q)>=1).length} llegaron a contactarse, ${Qs.filter(q=>alcanceQ(q)>=3).length} visitaron el inmueble y ${ops.length} acabaron en operación. ${Qs.filter(q=>q.est==="perdida").length} se perdieron${Qs.some(q=>q.est==="perdida")?`; el motivo más repetido es «${Object.entries(Qs.filter(q=>q.est==="perdida").reduce((o,q)=>(o[q.motivo]=(o[q.motivo]||0)+1,o),{})).sort((a,b)=>b[1]-a[1])[0][0].toLowerCase()}»`:""}.</p>
   <h2>4. Actividad por barrios</h2><div class="tw"><table><thead><tr><th>Barrio</th><th>Inmuebles</th><th>Alquiler medio</th><th>Venta media</th><th>Consultas</th><th>Visitas</th><th>Operaciones</th></tr></thead><tbody>${Object.entries(barrios).sort((a,b)=>b[1].q-a[1].q||b[1].inm-a[1].inm).map(([b,x])=>`<tr><td>${escR(b)}</td><td>${x.inm}</td><td>${x.alq.length?eur(med(x.alq)):"—"}</td><td>${x.ven.length?eur(med(x.ven)):"—"}</td><td>${x.q}</td><td>${x.v}</td><td>${x.o}</td></tr>`).join("")}</tbody></table></div>
   <h2>5. Tiempo de comercialización</h2><p>${tCom.length?`Las ${tCom.length} operaciones cerradas tardaron de media <b>${num(med(tCom),0)} días</b> desde que el inmueble entró en el registro (mínimo ${Math.min(...tCom)}, máximo ${Math.max(...tCom)}).`:"Todavía no hay operaciones cerradas para medirlo."} Siguen en comercialización ${R.filter(r=>["Publicado","Disponible","Reservado"].includes(val(r,"estadoCom"))).length} inmuebles.</p>
   <h2>6. Rendimiento de los canales de captación</h2><div class="tw"><table><thead><tr><th>Canal</th><th>Consultas</th><th>Con visita</th><th>Cerradas</th><th>Conversión</th></tr></thead><tbody>${chs.sort((a,b)=>b.n-a.n).map(x=>`<tr><td>${escR(x.c)}</td><td>${x.n}</td><td>${x.v}</td><td>${x.o}</td><td>${num(x.o/x.n*100,0)} %</td></tr>`).join("")||`<tr><td colspan="5">Sin consultas.</td></tr>`}</tbody></table></div>
   <h2>7. Indicadores preparados para el Cuadro de Mando Integral</h2><p>Se calculan con los datos del registro y del CRM. Son una propuesta: no sustituyen a los indicadores aprobados en el apartado 7 ni se han incorporado al CMI.</p>
   <div class="tw"><table><thead><tr><th>Indicador</th><th>Valor</th><th>Cálculo</th><th>Objetivo del mapa al que podría servir</th><th>Estado</th></tr></thead><tbody>${KPI.map(([n,v,c,o])=>`<tr><td><b>${n}</b></td><td>${v}</td><td>${c}</td><td>${o}</td><td>Propuesto, sin aprobar</td></tr>`).join("")}</tbody></table></div>
   <p class="inf-pie">Generado por Cierzo Hogar, versión ${VERSION.n}. Los anuncios de terceros no cuentan en ningún dato de este informe. Datos guardados en este navegador.</p>`;
}
const INF={tipo:"gestion"};
function pintarInformes(){segOn("infTipo",INF.tipo);$("infSim").hidden=INF.tipo!=="comercial";$("infSimC").checked=ICOM.sim;if(INF.tipo==="gestion")pintarInforme();else pintarInfComercial()}
document.querySelector('[data-seg="infTipo"]').addEventListener("click",e=>{const b=e.target.closest("button");if(b){INF.tipo=b.dataset.v;pintarInformes()}});
$("infSimC").onchange=e=>{ICOM.sim=e.target.checked;pintarInfComercial()};

/* ===== Mercado: comparar zonas, separando el origen de cada dato ===== */
const CZ={cps:LS.get("ch-cz",["50009","50005","50015"])};
const TIPO_DATO={of:["Oficial","definitivo"],po:["Portal inmobiliario","provisional"],es:["Estimación","neu"],si:["Simulado","simulado"]};
function pintarCompZonas(){
  const el=$("czBody");if(!el)return;
  const Z=CZ.cps.map(zonaCp).filter(Boolean),dz=z=>MERC.distritos.find(d=>d.n===z.dist)||{};
  const prop=z=>INM.filter(r=>!esTercero(r)&&val(r,"cp")===z.cp&&(r.src==="cartera"||enPortal(r.id)));
  const F=[["Alquiler medio declarado","of","aeat",z=>eur(z.alq)+"/mes"],["Alquiler de los contratos nuevos","of","aeatn",z=>eur(z.alqN)+"/mes"],["Alquiler por m²","of","aeat",z=>num(z.m2alq,1)+" €/m²"],["Superficie media alquilada","of","aeat",z=>z.m2+" m²"],["Viviendas alquiladas","of","aeat",z=>num(z.viv)],["Valor de referencia catastral medio","of","aeat",z=>eur(z.vref)],
    ["Precio de venta en anuncios (distrito)","po","idealistaV",z=>dz(z).iv?num(dz(z).iv)+" €/m²":"—"],["Variación anual venta (anuncios)","po","idealistaV",z=>dz(z).ivA!=null?(dz(z).ivA>0?"+":"")+num(dz(z).ivA,1)+" %":"—"],["Alquiler en anuncios (distrito)","po","idealistaA",z=>dz(z).ia?num(dz(z).ia,1)+" €/m²":"—"],["Variación anual alquiler (anuncios)","po","idealistaA",z=>dz(z).iaA!=null?(dz(z).iaA>0?"+":"")+num(dz(z).iaA,1)+" %":"—"],
    ["Rentabilidad bruta del alquiler","es","aeat",z=>num(z.rent,1)+" %"],["Diferencia entre anuncio y contrato declarado","es","",z=>dz(z).ia?(()=>{const d=(dz(z).ia/z.m2alq-1)*100;return (d>0?"+":"")+num(d,0)+" %"})():"—"],
    ["Oferta disponible de Cierzo Hogar","si","",z=>prop(z).length+" inmuebles"],["Superficie media de nuestra oferta","si","",z=>{const p=prop(z);return p.length?num(p.reduce((t,r)=>t+val(r,"m2"),0)/p.length,0)+" m²":"—"}],["Con ascensor","si","",z=>{const p=prop(z);return p.length?num(p.filter(r=>val(r,"ascensor")).length/p.length*100,0)+" %":"—"}]];
  el.innerHTML=`<div class="cz-sel">${[0,1,2].map(i=>`<label>Zona ${i+1} <select data-cz="${i}"><option value="">—</option>${ZON.slice().sort((a,b)=>a.n.localeCompare(b.n,"es")).map(z=>`<option value="${z.cp}" ${CZ.cps[i]===z.cp?"selected":""}>${escR(z.n)} · ${z.cp}</option>`).join("")}</select></label>`).join("")}</div>
   <div class="tw"><table class="md-t cz-t"><thead><tr><th>Dato</th><th>Origen</th>${Z.map(z=>`<th class="num">${escR(z.n)}<br><span class="k-s">${z.cp} · ${escR(z.dist)}</span></th>`).join("")}</tr></thead><tbody>${F.map(([n,t,s,f])=>`<tr><td>${n}${s&&MERC.fuentes[s]?`<br><span class="k-s">${escR(MERC.fuentes[s].corto)}</span>`:""}</td><td><span class="chip ${TIPO_DATO[t][1]}" style="cursor:default">${TIPO_DATO[t][0]}</span></td>${Z.map(z=>`<td class="num">${f(z)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
   <p class="nota">Oficial: Agencia Tributaria (IRPF 2024) y Catastro. Portal: precio medio de anuncio del distrito según Idealista (los portales no dan datos por código postal). Estimación: cálculo de la app con esos datos. Simulado: inmuebles de demostración del registro. Los portales y el AEAT no publican habitaciones ni tipología por zona, por eso esa comparación solo se hace con nuestra oferta.</p>`;
  el.querySelectorAll("[data-cz]").forEach(s=>s.onchange=()=>{CZ.cps[+s.dataset.cz]=s.value;LS.set("ch-cz",CZ.cps);pintarCompZonas()});
}

/* ===== Portal: comparador de inmuebles ===== */
let CMPP=LS.get(GK.cmp,[]).filter(id=>enPortal(id));
function togCmp(id){const i=CMPP.indexOf(id);if(i>=0)CMPP.splice(i,1);else{if(CMPP.length>=3){toast("Puedes comparar hasta 3 inmuebles");return}CMPP.push(id)}LS.set(GK.cmp,CMPP);barraCmp();
  document.querySelectorAll(`[data-cmp="${id}"]`).forEach(b=>{b.classList.toggle("on",CMPP.includes(id));b.setAttribute("aria-pressed",CMPP.includes(id))})}
function barraCmp(){const b=$("ptCmpBar");if(!b)return;b.hidden=!CMPP.length||vista!=="portal";
  b.innerHTML=`<span><b>${CMPP.length} ${CMPP.length===1?"inmueble":"inmuebles"} para comparar</b> ${CMPP.map(id=>`<span class="cmp-t">${id}<button type="button" data-cmp="${id}" aria-label="Quitar ${id}">×</button></span>`).join("")}</span><span><button class="btn" type="button" id="cmpVaciar">Vaciar</button><button class="btn pri" type="button" id="cmpVer" ${CMPP.length<2?"disabled":""}>Comparar</button></span>`;
  $("cmpVaciar").onclick=()=>{CMPP=[];LS.set(GK.cmp,CMPP);barraCmp();if(vista==="portal")pintarPortal()};$("cmpVer").onclick=verCmp}
function verCmp(){
  const L=CMPP.map(id=>OFSIM.ofertas.find(o=>o.id===id)).filter(Boolean),minP=Math.min(...L.map(o=>o.pm2||1e9));
  const filas=[["Precio",o=>eur(o.precio)+(o.op==="venta"?"":"/mes")],["Precio por m²",o=>o.pm2?`${num(o.pm2,o.op==="venta"?0:1)} €/m²${o.pm2===minP&&L.length>1?" · el más bajo":""}`:"—"],["Frente a su distrito",o=>{const r=refDistrito(o),d=o.pm2&&r.v?(o.pm2/r.v-1)*100:null;return d==null?"—":(d>0?"+":"")+num(d,0)+" %"}],
    ["Superficie",o=>o.m2+" m²"],["Habitaciones",o=>o.hab||"Estudio"],["Baños",o=>o.banos],["Planta",o=>o.planta],["Ascensor",o=>o.ascensor?"Sí":"No"],["Exterior",o=>o.exterior?"Sí":"No"],["Estado",o=>o.estado],["Barrio",o=>o.barrio],["Características",o=>o.caract.join(", ")],["Origen",o=>o.sim?"Demostración":"Cierzo Hogar"]];
  abrirDlg(`<div class="dp-h"><h2>Comparación de inmuebles</h2><button class="x" type="button" data-gmcerrar aria-label="Cerrar">×</button></div>
   <div class="tw"><table class="md-t cmp-t"><thead><tr><th></th>${L.map(o=>`<th><div class="cmp-f ${bib()[fotosDe(o)[0]]&&bib()[fotosDe(o)[0]].tipo==="collage"?"es-collage":""}">${fotosDe(o)[0]?imgTag(fotosDe(o)[0]):""}</div><button type="button" class="lnk" data-ficha="${o.id}" data-gmcerrar>${escR(tituloAn(o))}</button></th>`).join("")}</tr></thead>
   <tbody>${filas.map(([n,f])=>`<tr><td><b>${n}</b></td>${L.map(o=>`<td>${escR(String(f(o)))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`,960);
}

/* ===== Biblioteca: estancias, procedencia, derechos y asignación ===== */
const BF={est:"",inm:""};
function usoImg(id){const m=LS.get("ch-portal-fotos",{});return INM.filter(r=>(m[r.id]||r.o.fotos||[]).includes(id)).map(r=>r.id)}
function pintarBibliotecaG(){
  const B=bib(),todos=Object.keys(B);$("ptBibN").textContent=` · ${todos.length} imágenes`;
  if(!$("ptBibD").open)return;
  const ids=todos.filter(id=>(!BF.est||imgMeta(id).est.includes(BF.est))&&(!BF.inm||(BF.inm==="-"?!usoImg(id).length:usoImg(id).includes(BF.inm))));
  const destinos=INM.filter(r=>!esTercero(r));
  $("ptBib").innerHTML=`<p class="k-s">Cada archivo es una sola imagen, también los collages: se enseñan enteros y nunca se recortan ni se dividen. Pulsa una imagen para verla en su formato original. Las fotos subidas solo se guardan en este navegador.</p>
   <div class="bib-fil"><label>Estancia ${selx("bfE",[["","Todas"],...ESTANCIAS],BF.est)}</label><label>Inmueble ${selx("bfI",[["","Todos"],["-","Sin asignar"],...destinos.map(r=>[r.id,r.id])],BF.inm)}</label><span class="k-s">${ids.length} de ${todos.length}</span></div>
   <div class="pt-bg">${ids.map(id=>{const f=B[id],u=usoImg(id),m=imgMeta(id);return `<figure class="${f.tipo==="collage"?"es-collage":""}"><button type="button" class="pt-bimg" data-lb="${id}" aria-label="Ver ${escR(f.n||id)} en formato original">${imgTag(id,'loading="lazy"')}</button>
     <figcaption><b>${escR(f.n||id)}</b><span class="bib-tags">${m.est.map(e=>`<span>${escR(e)}</span>`).join("")}</span>
     <span class="k-s">${f.tipo==="collage"?"Collage · ":""}${f.w?f.w+"×"+f.h+" px · ":""}${u.length?"En "+u.map(x=>`<a href="#portal" data-inm="${x}">${x}</a>`).join(", "):"Sin asignar"}</span>
     <span class="k-s">${escR(m.proc)} · ${escR(m.der)}</span>
     <span class="bib-acc"><button type="button" class="lnk" data-bed="${id}">Etiquetas y derechos</button>
      <select data-basig="${id}" aria-label="Asignar a un inmueble"><option value="">Asignar a…</option>${destinos.filter(r=>!u.includes(r.id)).map(r=>`<option value="${r.id}">${r.id}</option>`).join("")}</select>
      <label class="lnk">Sustituir<input type="file" accept="image/*" data-bsus="${id}" hidden></label>${LS.get("ch-portal-subidas",{})[id]&&BIB0[id]?`<button type="button" class="lnk" data-brest="${id}">Restaurar original</button>`:""}
      ${f.subida&&!BIB0[id]?`<button type="button" class="lnk" data-borrar="${id}">Borrar</button>`:""}</span></figcaption></figure>`}).join("")}</div>
   <label class="btn pf-up">Subir una foto a la biblioteca<input type="file" accept="image/*" id="ptBibUp" hidden></label>`;
  const P=$("ptBib");
  $("f-bfE").onchange=e=>{BF.est=e.target.value;pintarBibliotecaG()};$("f-bfI").onchange=e=>{BF.inm=e.target.value;pintarBibliotecaG()};
  P.querySelectorAll("[data-lb]").forEach(b=>b.onclick=()=>abrirLb(b.dataset.lb));
  P.querySelectorAll("[data-basig]").forEach(s=>s.onchange=()=>{const r=inmId(s.value);if(!r)return;const l=fotosInm(r);fijarFotos(r.id,[...l,s.dataset.basig]);histAdd(r.id,"fotos",l.length+" fotos",(l.length+1)+" fotos");toast(`Imagen asignada a ${r.id}`);pintarBibliotecaG();refrescarPortal()});
  P.querySelectorAll("[data-bed]").forEach(b=>b.onclick=()=>editarImg(b.dataset.bed));
  P.querySelectorAll("[data-bsus]").forEach(i=>i.onchange=()=>{const file=i.files[0];if(!file)return;subirFoto(file,nid=>{const sub=LS.get("ch-portal-subidas",{}),x=sub[nid];delete sub[nid];x.n=(B[i.dataset.bsus].n||"Imagen")+" (sustituida)";sub[i.dataset.bsus]=x;
    if(!guardar("ch-portal-subidas",sub))return;const m=imgMeta(i.dataset.bsus);setImgMeta(i.dataset.bsus,{...m,proc:"Subida desde este navegador",der:"Sin confirmar"});toast("Imagen sustituida en todos los inmuebles que la usan");pintarBibliotecaG();refrescarPortal()})});
  P.querySelectorAll("[data-brest]").forEach(b=>b.onclick=()=>{const sub=LS.get("ch-portal-subidas",{});delete sub[b.dataset.brest];guardar("ch-portal-subidas",sub);const all=LS.get(GK.img,{});delete all[b.dataset.brest];guardar(GK.img,all);toast("Imagen original restaurada");pintarBibliotecaG();refrescarPortal()});
  P.querySelectorAll("[data-borrar]").forEach(b=>b.onclick=()=>{const id=b.dataset.borrar,u=usoImg(id);const m=LS.get("ch-portal-fotos",{});u.forEach(x=>{const r=inmId(x);fijarFotos(x,fotosInm(r).filter(y=>y!==id))});
    const sub=LS.get("ch-portal-subidas",{});delete sub[id];guardar("ch-portal-subidas",sub);toast(u.length?`Foto borrada y quitada de ${u.join(", ")}`:"Foto borrada");pintarBibliotecaG();refrescarPortal()});
  $("ptBibUp").onchange=e=>{const f=e.target.files[0];if(f)subirFoto(f,()=>pintarBibliotecaG())};
}
function editarImg(id){
  const m=imgMeta(id),f=bib()[id];
  abrirDlg(`<form id="fmImg" novalidate><div class="dp-h"><div><h2>Etiquetas y derechos</h2><p class="k-s">${escR(f.n||id)}</p></div><button class="x" type="button" data-gmcerrar aria-label="Cerrar">×</button></div>
   <div class="fm-g"><div class="fm-c full"><label>Estancias que aparecen</label><div class="fm-chk">${ESTANCIAS.map(e=>`<label><input type="checkbox" name="est" value="${e}" ${m.est.includes(e)?"checked":""}> ${e}</label>`).join("")}</div><span class="fm-err" id="e-est" role="alert"></span></div>
   ${campo("proc","Procedencia",inpx("proc",m.proc,'maxlength="120"'),"Quién hizo la foto o de dónde sale",true)}
   ${campo("der","Derechos de uso",selx("der",DERECHOS,m.der),"Antes de publicar fuera de la demo, todas deben tener derechos confirmados.",true)}</div>
   <div class="fm-pie"><button class="btn" type="button" data-gmcerrar>Cancelar</button><button class="btn pri" type="submit">Guardar</button></div></form>`,560);
  $("fmImg").onsubmit=e=>{e.preventDefault();const F=e.target,est=[...F.querySelectorAll("[name=est]:checked")].map(x=>x.value),E={};if(!est.length)E.est="Marca al menos una.";if(F.proc.value.trim().length<3)E.proc="Indica la procedencia.";if(!errores(F,E))return;
    setImgMeta(id,{est,proc:F.proc.value.trim(),der:F.der.value});cerrarDlg();pintarBibliotecaG();toast("Etiquetas guardadas")};
}

/* ===== Arquitectura: lo que falta para un uso real (se muestra en «Estado de los datos») ===== */
function arqHTML(){
  const usado=(()=>{let t=0;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith("ch-"))t+=(localStorage.getItem(k)||"").length}}catch(e){}return t})();
  return `<h3 style="font-size:14px;margin:18px 0 6px">Dónde se guardan los datos ahora</h3><p style="font-size:13.5px;margin:0">Inmuebles, consultas, fotos subidas, etiquetas e historial se guardan en el almacenamiento de este navegador (${num(usado/1024,0)} KB usados de unos 5.000 KB). Otra persona u otro ordenador no los ve. Desde «Inmuebles» se puede descargar una copia de seguridad y restaurarla.</p>
   <h3 style="font-size:14px;margin:18px 0 6px">Qué hace falta para usarla de verdad</h3><p style="font-size:13.5px;margin:0 0 6px">Nada de esto está conectado. Son los requisitos para el paso siguiente:</p>
   <div class="tw"><table class="est-t"><thead><tr><th>Necesidad</th><th>Qué hace falta</th><th>Estado</th></tr></thead><tbody>${[
    ["Datos compartidos por todo el equipo","Base de datos en un servidor (por ejemplo PostgreSQL) con tablas de inmuebles, propietarios, clientes, consultas, visitas, operaciones e historial, y una API propia","No conectado"],
    ["Fotos y documentos","Almacenamiento de archivos privado (por ejemplo, un bucket S3 o similar) con copias de seguridad","No conectado"],
    ["Usuarios y permisos","Inicio de sesión y roles: dirección, comercial, administración. Cada cambio del historial firmado por su autor","No conectado"],
    ["Copias de seguridad","Copia automática diaria del servidor. Ahora solo existe la copia manual en un archivo","Manual"],
    ["Protección de datos","Registro de actividades de tratamiento, cláusula informativa para clientes y propietarios, plazo de conservación y borrado. La app ya pide consentimiento y permite borrar los datos de un cliente","Parcial"],
    ["Anuncios reales de Idealista","Credenciales de la API oficial guardadas como secretos del servidor (IDEALISTA_API_KEY y IDEALISTA_API_SECRET), nunca en el código","Sin credenciales"],
    ["Avisos fuera de la app","Servicio de correo o notificaciones para recordatorios y visitas","No conectado"]].map(([a,b,c])=>`<tr><td><b>${a}</b></td><td>${b}</td><td>${c}</td></tr>`).join("")}</tbody></table></div>`;
}
