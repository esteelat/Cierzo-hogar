import sys
P='/home/claude/app/src.html'
s=open(P,encoding='utf-8').read()
G='/home/claude/gen/'
def rep(a,b,cnt=1):
    global s
    n=s.count(a)
    assert n==cnt,(a[:100],n)
    s=s.replace(a,b)

# ---------- CSS ----------
css=open(G+'gestion.css',encoding='utf-8').read()
i=s.index('</style>')
s=s[:i]+css+s[i:]

# ---------- Navegación ----------
rep('<a class="nav" href="#cartera" data-v="cartera">',
 '<a class="nav" href="#inmuebles" data-v="inmuebles"><svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h5"/></svg><span class="lbl">Inmuebles</span></a>\n    <a class="nav" href="#cartera" data-v="cartera">')
i=s.index('<a class="nav" href="#comercial" data-v="comercial">')
s=s[:i]+'<a class="nav" href="#crm" data-v="crm"><svg viewBox="0 0 24 24"><path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/></svg><span class="lbl">Consultas y visitas</span></a>\n    '+s[i:]

# ---------- Secciones nuevas ----------
sec='''<section class="vista" id="v-inmuebles">
        <div class="ph"><div><h2 class="ph-t">Registro de inmuebles</h2><p>Una ficha por inmueble. El portal, la cartera, las consultas y los informes leen de aquí, así que cada dato se escribe una sola vez.</p><div class="chips" data-chips="inmuebles"></div></div>
          <div class="im-acc"><button class="btn pri" type="button" id="imAlta">Dar de alta un inmueble</button><button class="btn" type="button" id="imExp">Descargar copia de seguridad</button><label class="btn">Restaurar copia<input type="file" id="imImp" accept="application/json,.json" hidden></label></div></div>
        <div class="kstrip" id="imK" style="--n:5"></div>
        <div class="panel mb"><div class="panel-h"><div class="seg" data-seg="imTab" aria-label="Qué ver"><button data-v="inm" class="on">Inmuebles</button><button data-v="prop">Propietarios</button><button data-v="hist">Historial de cambios</button></div>
          <div class="im-fil" id="imFil"></div></div>
          <div id="imBody"></div></div>
      </section>

      <section class="vista" id="v-crm">
        <div class="ph"><div><h2 class="ph-t">Consultas, visitas y seguimiento</h2><p>Cada consulta queda unida a un cliente, un inmueble, una fecha y un canal. De la consulta se pasa a la visita y de la visita a la operación sin volver a escribir los datos.</p><div class="chips" data-chips="crm"></div></div>
          <div class="im-acc"><button class="btn pri" type="button" id="qNueva">Nueva consulta</button></div></div>
        <div class="kstrip" id="qK" style="--n:5"></div>
        <div class="q-g"><div class="panel"><div class="q-bar"><div class="seg" data-seg="qFil" aria-label="Filtrar consultas"><button data-v="abiertas" class="on">Abiertas</button><button data-v="cerrada">Cerradas</button><button data-v="perdida">Perdidas</button><button data-v="todas">Todas</button></div>
            <input type="search" id="qBus" placeholder="Buscar cliente, inmueble o necesidad" aria-label="Buscar consultas"></div><div class="q-l" id="qLista"></div></div>
          <div class="panel" id="qDet" aria-live="polite"></div></div>
        <div class="g2e"><div class="panel"><div class="panel-h"><div><h2>Agenda</h2><p>Visitas programadas y recordatorios pendientes, por fecha</p></div></div><div id="qAgenda"></div></div>
          <div class="panel"><div class="panel-h"><div><h2>Embudo de oportunidades</h2><p>Hasta qué etapa ha llegado cada consulta</p></div></div><div id="qEmb"></div></div></div>
      </section>

      '''
rep('<section class="vista" id="v-comercial">',sec+'<section class="vista" id="v-comercial">')
rep('<div class="plb" id="ptLb"','<div class="pf" id="imFicha" aria-hidden="true"><div class="pf-ov" data-imcerrar></div><div class="pf-in" role="dialog" aria-modal="true" aria-labelledby="imT" id="imIn"></div></div>\n      <div class="gm" id="gm" aria-hidden="true"><div class="gm-in" id="gmIn" role="dialog" aria-modal="true"></div></div>\n      <div class="pt-cmpbar" id="ptCmpBar" hidden role="region" aria-label="Comparador"></div>\n      <div class="plb" id="ptLb"')

# ---------- Portal: cabecera, filtros y destacados ----------
rep('<p>Anuncios de demostración para enseñar cómo buscará, comparará y presentará pisos Cierzo Hogar. Ninguno es un inmueble real disponible.</p><div class="chips"><span class="chip simulado" style="cursor:default">Demo · anuncios simulados</span></div>',
    '<p>Inmuebles de Cierzo Hogar publicados desde el registro. Los marcados DEMO son simulados: ninguno es un inmueble real disponible. Los anuncios de terceros nunca se publican aquí.</p><div class="chips"><span class="chip simulado" style="cursor:default">DEMO · anuncios simulados</span><span class="chip definitivo" style="cursor:default">Cierzo Hogar · altas propias</span></div>')
rep('<label>Barrio <select id="ptBarrio"></select></label>','<label>Zona <select id="ptZona"></select></label>\n          <label>Barrio <select id="ptBarrio"></select></label>\n          <label>Tipo <select id="ptTipo"></select></label>')
rep('<option value="100">Desde 100 m²</option></select></label>','<option value="100">Desde 100 m²</option></select></label>\n          <label>Baños <select id="ptBanos"><option value="0">Cualquiera</option><option value="1">1 o más</option><option value="2">2 o más</option></select></label>\n          <details class="pt-car" id="ptCarD"><summary id="ptCarS">Características</summary><div class="pt-carl" id="ptCar"></div></details>\n          <label class="of-jov"><input type="checkbox" id="ptDestF"> Destacados</label>\n          <label class="of-jov"><input type="checkbox" id="ptNuevF"> Nuevas incorporaciones</label>')
rep('<div class="pt-rh"><div><b id="ptN"></b>','<div class="pt-dest" id="ptDestB"></div>\n        <div class="pt-rh"><div><b id="ptN"></b>')
rep('<option value="nuevas">Más recientes</option><option value="baratos">','<option value="destacados">Destacados primero</option><option value="nuevas">Más recientes</option><option value="baratos">')

# ---------- Mercado: comparar zonas ----------
rep('<div class="panel mb" id="mkFicha"></div>','<div class="panel mb" id="mkFicha"></div>\n        <div class="panel mb"><div class="panel-h"><div><h2>Comparar zonas</h2><p>Hasta tres códigos postales, con el origen de cada dato: oficial, portal, estimación o simulado</p></div></div><div id="czBody"></div></div>')

# ---------- Informes ----------
rep('<p>Informe mensual de gestión para la dirección, generado con los datos del periodo seleccionado.</p><div class="chips" data-chips="informes"></div>',
    '<p>Informe mensual de gestión para la dirección e informe de actividad comercial con los datos del registro y del CRM.</p><div class="chips" data-chips="informes"></div><div class="inf-tipo"><div class="seg" data-seg="infTipo" aria-label="Tipo de informe"><button data-v="gestion" class="on">Gestión mensual</button><button data-v="comercial">Actividad comercial</button></div><label class="of-jov" id="infSim" hidden><input type="checkbox" id="infSimC" checked> Incluir datos simulados</label></div>')

# ---------- Fuentes ----------
rep('  cartera:{nivel:"A",n:"Cartera de inmuebles"','  registro:{nivel:"A",n:"Registro de inmuebles y consultas",estado:"simulado",apartado:"Inmuebles y consultas de demostración, más las altas hechas en este navegador",uso:"Inmuebles, portal, cartera, consultas e informe comercial",pendiente:"Los inmuebles y consultas de demostración están marcados. Lo que se dé de alta se guarda en este navegador hasta que haya un servidor."},\n  cartera:{nivel:"A",n:"Cartera de inmuebles"')
rep('const CHIPS_VISTA={','const CHIPS_VISTA={inmuebles:["registro"],crm:["registro"],')

# ---------- Portal: lógica ----------
rep('const anuncios=()=>OFSIM.ofertas||[];','const anuncios=()=>(OFSIM.ofertas||[]).filter(o=>enPortal(o.id));')
rep('const PT={op:"todas",barrio:"",pmax:0,hab:0,m2:0,jov:false,fav:false,orden:"nuevas",','const PT={op:"todas",zona:"",barrio:"",tipo:"",banos:0,car:[],dest:false,nuev:false,pmax:0,hab:0,m2:0,jov:false,fav:false,orden:"destacados",')
rep('''  $("ptHab").value=PT.hab;$("ptM2").value=PT.m2;''','''  const zonas=[...new Set(L.map(o=>o.distrito).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"es")),tipos=[...new Set(L.map(o=>o.tipo))];
  $("ptZona").innerHTML=`<option value="">Todas</option>`+zonas.map(z=>`<option ${z===PT.zona?"selected":""}>${escR(z)}</option>`).join("");
  $("ptTipo").innerHTML=`<option value="">Todos</option>`+tipos.map(t=>`<option value="${t}" ${t===PT.tipo?"selected":""}>${TIPO_OF[t]||t}</option>`).join("");
  $("ptBanos").value=PT.banos;$("ptDestF").checked=PT.dest;$("ptNuevF").checked=PT.nuev;
  $("ptCar").innerHTML=CAR_PT.map(([c])=>`<label class="im-chk"><input type="checkbox" value="${c}" ${PT.car.includes(c)?"checked":""}> ${c}</label>`).join("");
  $("ptCarS").textContent=PT.car.length?`Características (${PT.car.length})`:"Características";
  $("ptHab").value=PT.hab;$("ptM2").value=PT.m2;''')
rep('const L=anuncios(),barrios=[...new Set(L.map(o=>o.barrio))]','const L=anuncios(),barrios=[...new Set(L.filter(o=>!PT.zona||o.distrito===PT.zona).map(o=>o.barrio))]')
rep('''  let R=anuncios().filter(o=>(PT.op==="todas"||o.op===PT.op)&&(!PT.barrio||o.barrio===PT.barrio)&&''','''  let R=anuncios().filter(o=>(PT.op==="todas"||o.op===PT.op)&&(!PT.zona||o.distrito===PT.zona)&&(!PT.barrio||o.barrio===PT.barrio)&&(!PT.tipo||o.tipo===PT.tipo)&&(!PT.banos||o.banos>=PT.banos)&&PT.car.every(c=>tieneCar(o,c))&&(!PT.dest||esDest(o))&&(!PT.nuev||esNueva(o))&&''')
rep('const ord={nuevas:(a,b)=>b.visto_desde.localeCompare(a.visto_desde),baratos:','const ord={destacados:(a,b)=>(esDest(b)-esDest(a))||b.visto_desde.localeCompare(a.visto_desde),nuevas:(a,b)=>b.visto_desde.localeCompare(a.visto_desde),baratos:')
rep('''    <span class="pt-cnt">${fs.length?i+1:0}/${fs.length}</span><span class="pt-demo">DEMO</span>
    ${o.visto_desde===OFSIM.consultado?`<span class="pt-tag">Nuevo</span>`:o.precioAnt?''','''    <span class="pt-cnt">${fs.length?i+1:0}/${fs.length}</span>${o.sim?`<span class="pt-demo">DEMO</span>`:`<span class="pt-demo propio">Cierzo Hogar</span>`}
    ${esDest(o)?`<span class="pt-tag dest">Destacado</span>`:""}${esNueva(o)?`<span class="pt-tag">Nuevo</span>`:o.precioAnt?''')
rep('''publicado ${hace(o.visto_desde,OFSIM.consultado)}</span><button class="btn" type="button" data-ficha="${o.id}">Ver ficha</button></div></div></article>`;''',
    '''publicado ${hace(o.visto_desde,hoyISO())}</span><span class="im-acc"><button class="btn pt-cmpb ${CMPP.includes(o.id)?"on":""}" type="button" data-cmp="${o.id}" aria-pressed="${CMPP.includes(o.id)}">Comparar</button><button class="btn" type="button" data-ficha="${o.id}">Ver ficha</button></span></div></div></article>`;''')
rep('''  $("ptNs").textContent=` de ${L.length} · ${PT.op==="todas"?"alquiler y venta":PT.op}${PT.barrio?" · "+PT.barrio:""} · datos de demostración`;''',
    '''  $("ptNs").textContent=` de ${L.length} · ${PT.op==="todas"?"alquiler y venta":PT.op}${PT.barrio?" · "+PT.barrio:""} · ${L.filter(o=>o.sim).length} de demostración`;
  pintarDestacados();barraCmp();''')
rep('function limpiarPortal(){Object.assign(PT,{op:"todas",barrio:"",pmax:0,hab:0,m2:0,jov:false,fav:false});pintarPortal()}',
    '''function limpiarPortal(){Object.assign(PT,{op:"todas",zona:"",barrio:"",tipo:"",banos:0,car:[],dest:false,nuev:false,pmax:0,hab:0,m2:0,jov:false,fav:false});pintarPortal()}
const CAR_PT=[["Ascensor"],["Exterior"],["Terraza o balcón"],["Garaje"],["Amueblado"],["Aire acondicionado"],["Trastero"]];
function tieneCar(o,c){const t=(o.caract||[]).join(" ").toLowerCase();return c==="Ascensor"?!!o.ascensor:c==="Exterior"?!!o.exterior:c==="Amueblado"?(!!o.amueblado||t.includes("amueblado")):c==="Terraza o balcón"?/terraza|balc/.test(t):c==="Garaje"?/garaje/.test(t):t.includes(c.toLowerCase())}
const esDest=o=>{const r=inmId(o.id);return !!(r&&val(r,"destacado"))};
const esNueva=o=>o.visto_desde&&(new Date(hoyISO()+"T12:00")-new Date(o.visto_desde+"T12:00"))/DIA<=14;
function pintarDestacados(){const D=anuncios().filter(esDest).slice(0,4),fil=PT.zona||PT.barrio||PT.tipo||PT.dest||PT.nuev||PT.fav||PT.car.length;
  $("ptDestB").innerHTML=!D.length||fil?"":`<div class="pt-dh"><b>Destacados</b><span class="k-s">Elegidos desde la ficha de cada inmueble</span></div>`+D.map(o=>{const f=fotosDe(o)[0],B=bib();return `<button type="button" class="pt-dc" data-ficha="${o.id}"><span class="im-th ${f&&B[f].tipo==="collage"?"es-collage":""}">${f?imgTag(f,'loading="lazy"'):""}</span><span><b>${eur(o.precio)}${o.op==="venta"?"":"<small>/mes</small>"}</b><span>${escR(tituloAn(o))}</span></span></button>`}).join("")}
$("ptZona").onchange=e=>{PT.zona=e.target.value;PT.barrio="";pintarPortal()};
$("ptTipo").onchange=e=>{PT.tipo=e.target.value;pintarPortal()};
$("ptBanos").onchange=e=>{PT.banos=+e.target.value;pintarPortal()};
$("ptDestF").onchange=e=>{PT.dest=e.target.checked;pintarPortal()};
$("ptNuevF").onchange=e=>{PT.nuev=e.target.checked;pintarPortal()};
$("ptCar").addEventListener("change",e=>{PT.car=[...$("ptCar").querySelectorAll("input:checked")].map(x=>x.value);pintarPortal();$("ptCarD").open=true});
document.addEventListener("click",e=>{const d=$("ptCarD");if(d&&d.open&&!e.target.closest("#ptCarD"))d.open=false});''')
# ficha del portal: acciones y textos según origen
rep('''<div class="pf-top"><button class="btn" type="button" data-pfcerrar>← Volver a los resultados</button><div><button class="pt-fav big''',
    '''<div class="pf-top"><button class="btn" type="button" data-pfcerrar>← Volver a los resultados</button><div><button class="btn" type="button" data-qnueva="${o.id}">Registrar consulta</button><button class="btn" type="button" data-inm="${o.id}">Ficha del inmueble</button><button class="btn pt-cmpb ${CMPP.includes(o.id)?"on":""}" type="button" data-cmp="${o.id}" aria-pressed="${CMPP.includes(o.id)}">Comparar</button><button class="pt-fav big''')
rep('''<span class="pt-cnt">${fs.length?i+1:0}/${fs.length}</span><span class="pt-demo">DEMO · imagen generada con IA</span>''','''<span class="pt-cnt">${fs.length?i+1:0}/${fs.length}</span>${o.sim?`<span class="pt-demo">DEMO · imagen generada con IA</span>`:""}''')
rep('''<span class="k-s">Calle real; el anuncio es simulado y la posición, aproximada.</span>''','''<span class="k-s">${o.sim?"Calle real; el anuncio es simulado y la posición, aproximada.":"La posición del mapa es la del centro del código postal, no la del portal."}</span>''')
rep('''<p class="k-s">Anuncio de demostración publicado ${hace(o.visto_desde,OFSIM.consultado)}. Las fotos están generadas con IA y no corresponden a esta dirección.</p>''',
    '''<p class="k-s">${o.sim?`Anuncio de demostración publicado ${hace(o.visto_desde,hoyISO())}. Las fotos están generadas con IA y no corresponden a esta dirección.`:`Publicado por Cierzo Hogar ${hace(o.visto_desde,hoyISO())}. Referencia ${o.id}.`}</p>''')
rep('''<span class="k-s">${o.op==="venta"?"Venta":"Alquiler"} · ${escR(o.barrio)} · ${o.id}</span>''','''<span class="k-s">${o.op==="venta"?"Venta":"Alquiler"} · ${escR(o.barrio)} · ${o.id}${esDest(o)?" · destacado":""}</span>''')
rep(''' · ${f.tipo==="collage"?"collage: un único archivo":"foto"} · imagen generada con IA</p>`;''',''' · ${f.tipo==="collage"?"collage: un único archivo":"foto"} · ${escR(imgMeta(id).proc)} · ${escR(imgMeta(id).der)}</p>`;''')
# abrir ficha del portal desde otro sitio: cerrar la ficha maestra
rep('''if(fi){e.preventDefault();const id=fi.dataset.ficha||fi.dataset.abrirficha;''','''if(fi){e.preventDefault();const id=fi.dataset.ficha||fi.dataset.abrirficha;if(IM.abierta)cerrarInm();''')
rep('function usoImagen(id){const m=LS.get("ch-portal-fotos",{});return anuncios().filter(o=>(m[o.id]||o.fotos).includes(id)).map(o=>o.id)}','function usoImagen(id){return usoImg(id)}')
rep('function pintarBiblioteca(){\n','function pintarBiblioteca(){pintarBibliotecaG()}\nfunction pintarBibliotecaAnt(){\n')
# ofertas del mercado: solo simuladas o de la API, nunca las altas propias
rep('const real=(OF.ofertas||[]).length>0,src=real?OF:OFSIM,L=src.ofertas||[],est=OF.estado||"sin_credenciales";','const real=(OF.ofertas||[]).length>0,src=real?OF:OFSIM,L=(src.ofertas||[]).filter(o=>real||o.sim),est=OF.estado||"sin_credenciales";')
# fotos del portal: las altas no tienen o.fotos
rep('const fotosDe=o=>{const m=LS.get("ch-portal-fotos",{}),B=bib();return (m[o.id]||o.fotos||[]).filter(id=>B[id])};','const fotosDe=o=>{const m=LS.get("ch-portal-fotos",{}),B=bib();return (m[o.id]||o.fotos||[]).filter(id=>B[id])};')

# ---------- Cartera: texto ----------
rep('<p>Muestra de 12 inmuebles simulados, comparados con los datos públicos de su zona.</p>','<p>Inmuebles en cartera comparados con los datos públicos de su zona. Los 12 de la muestra son simulados; los que se incorporan desde el registro aparecen al final.</p>')

# ---------- Estado de los datos: arquitectura ----------
rep('''   <p class="inf-pie">Los resultados «reales» siempre serán simulados, porque la empresa es ficticia, pero se generarán de forma coherente con el presupuesto definitivo.</p>`;''',
    '''   ${arqHTML()}<p class="inf-pie">Los resultados «reales» siempre serán simulados, porque la empresa es ficticia, pero se generarán de forma coherente con el presupuesto definitivo.</p>`;''')

# ---------- Navegación ----------
rep('const VISTAS={dashboard:"Dashboard ejecutivo",','const VISTAS={inmuebles:"Inmuebles",crm:"Consultas y visitas",dashboard:"Dashboard ejecutivo",')
rep('const GRUPO={dashboard:"General",','const GRUPO={inmuebles:"Mercado y negocio",crm:"Mercado y negocio",dashboard:"General",')
rep('mercado:pintarMercado,cartera:pintarCartera,portal:()=>pintarPortal(),comercial:pintarComercial,','inmuebles:()=>{filtrosInm();pintarInmuebles()},crm:pintarCRM,mercado:()=>{pintarMercado();pintarCompZonas()},cartera:pintarCartera,portal:()=>pintarPortal(),comercial:pintarComercial,')
rep('decisiones:pintarDecisiones,informes:pintarInforme})[v]()}','decisiones:pintarDecisiones,informes:pintarInformes})[v]();barraCmp()}')

# ---------- Módulos JS ----------
js='\n'.join(open(G+f,encoding='utf-8').read() for f in ['gestion_datos.js','gestion_inm.js','gestion_crm.js','gestion_extra.js'])
js+='''
document.addEventListener("click",e=>{const c=e.target.closest("[data-cmp]");if(c){e.preventDefault();togCmp(c.dataset.cmp)}});
'''
marca='/* =========================================================\n   16. NAVEGACIÓN'
assert s.count(marca)==1
s=s.replace(marca,js+'\n'+marca)
open(P,'w',encoding='utf-8').write(s)
print("ok",len(s))
