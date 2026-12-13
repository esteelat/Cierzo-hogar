/* =========================================================
   21. GESTIÓN INMOBILIARIA · REGISTRO ÚNICO DE INMUEBLES
   ---------------------------------------------------------
   Una sola ficha por inmueble. El portal (OFSIM.ofertas) y la
   cartera (CART) siguen pintando con sus propios objetos, pero esos
   objetos son la ficha: los cambios se guardan aquí y se aplican
   sobre ellos, así que no hay dos copias del mismo dato.
   - Inmuebles del portal y de la cartera: simulados (demo).
   - Altas nuevas: propias o anuncios de terceros (referencia).
   Persistencia: localStorage de este navegador (ver ARQ).
   ========================================================= */
const GK={ov:"ch-inm-ov",meta:"ch-inm-meta",altas:"ch-inm-altas",hist:"ch-inm-hist",crm:"ch-crm-v1",img:"ch-img-meta",cmp:"ch-portal-cmp"};
function guardar(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){toast("No se ha podido guardar: el almacenamiento del navegador está lleno o bloqueado");return false}}
const ORIGEN={sim:{n:"Simulado",c:"simulado",d:"Inmueble inventado para la demostración. No existe."},propio:{n:"Propio",c:"definitivo",d:"Inmueble captado por Cierzo Hogar."},tercero:{n:"Anuncio de terceros",c:"provisional",d:"Referencia de mercado de otro anunciante. No es de Cierzo Hogar: no se publica ni entra en la cartera."}};
const ESTCOM=["En captación","Disponible","Publicado","Reservado","Alquilado","Vendido","Retirado"];
const GESTION=["Alquiler","Alquiler con gestión integral","Venta","Venta en exclusiva"];
const TIPOS={piso:"Piso",estudio:"Estudio",atico:"Ático",duplex:"Dúplex",chalet:"Chalet",habitacion:"Habitación"};
const CARACT=["Ascensor","Exterior","Terraza o balcón","Garaje","Trastero","Amueblado","Aire acondicionado","Calefacción","Piscina o zona verde","Admite mascotas"];
const hoyISO=()=>new Date().toISOString().slice(0,10);
const zonaCp=cp=>ZON.find(z=>z.cp===cp);
const cpBarrio=cp=>{const z=zonaCp(cp);return z?z.n:"Zaragoza"};

/* Campos de la ficha: nombre, etiqueta, tipo */
const CAMPOS={tipo:"Tipo",op:"Operación",direccion:"Dirección",cp:"Código postal",barrio:"Barrio",m2:"Superficie",hab:"Habitaciones",banos:"Baños",planta:"Planta",
  ascensor:"Ascensor",exterior:"Exterior",caract:"Características",precio:"Precio",desc:"Descripción",estado:"Estado de conservación",
  origen:"Origen",propietario:"Propietario",propContacto:"Contacto del propietario",propConsent:"Consentimiento del propietario",gestion:"Modalidad de gestión",estadoCom:"Estado comercial",
  alta:"Fecha de incorporación",destacado:"Destacado",publicado:"Publicado en el portal",enCartera:"En cartera",docs:"Documentación",fotos:"Fotografías"};
const META_K=["origen","propietario","propContacto","propConsent","gestion","estadoCom","alta","destacado","publicado","enCartera","docs","cartera"];

/* Lectura y escritura de los campos nativos según de dónde viene el objeto */
const NAT={
  portal:{get:(o,k)=>({tipo:o.tipo,op:o.op,direccion:o.direccion,cp:o.cp,barrio:o.barrio,m2:o.m2,hab:o.hab,banos:o.banos,planta:o.planta,ascensor:o.ascensor,exterior:o.exterior,caract:o.caract,precio:o.precio,desc:o.desc,estado:o.estado})[k],
    set:(o,k,v)=>{if(k in o||["caract","desc","estado"].includes(k))o[k]=v;if(k==="precio"||k==="m2")o.pm2=o.tipo==="habitacion"?null:Math.round(o.precio/o.m2*10)/10}},
  cartera:{get:(o,k)=>({tipo:/^Estudio/.test(o.desc)?"estudio":"piso",op:o.op==="Venta"?"venta":"alquiler",direccion:o.calle,cp:o.cp,barrio:cpBarrio(o.cp),m2:o.m2,hab:o.hab,banos:o.banos,planta:null,ascensor:o.ascensor,exterior:null,
      caract:[o.ascensor?"Ascensor":null,o.terraza?"Terraza o balcón":null].filter(Boolean),precio:o.precio,desc:o.desc,estado:o.estado})[k],
    set:(o,k,v)=>{const m={direccion:"calle",m2:"m2",hab:"hab",banos:"banos",ascensor:"ascensor",precio:"precio",estado:"estado"};if(m[k])o[m[k]]=v;if(k==="caract")o.terraza=v.includes("Terraza o balcón")}}
};
const INM=[]; // registro único: {id, src:"portal"|"cartera"|"alta", o}
const inmId=id=>INM.find(r=>r.id===id);
function metaDef(r){
  if(r.src==="portal"){const o=r.o;return {origen:"sim",propietario:`Propietario simulado ${o.id.slice(2)}`,propContacto:"",propConsent:true,gestion:o.op==="venta"?"Venta en exclusiva":"Alquiler",estadoCom:"Publicado",alta:o.visto_desde,destacado:["P-01","P-05","P-08"].includes(o.id),publicado:true,enCartera:false,docs:[{n:"Nota simple (simulada)",t:"Registro",f:o.visto_desde}]}}
  if(r.src==="cartera"){const o=r.o,d=new Date(2026,11-Math.max(1,o.meses||1),1);return {origen:"sim",propietario:o.prop+" (simulado)",propContacto:"",propConsent:true,gestion:o.op,estadoCom:o.estadoCom,alta:d.toISOString().slice(0,10),destacado:false,publicado:false,enCartera:true,docs:[{n:o.op==="Venta"?"Encargo de venta (simulado)":"Contrato de gestión (simulado)",t:"Contrato",f:d.toISOString().slice(0,10)}]}}
  return {};
}
const OV=LS.get(GK.ov,{}),MT=LS.get(GK.meta,{});
function val(r,k){
  if(r.src==="alta")return r.o[k];
  if(META_K.includes(k))return (MT[r.id]&&k in MT[r.id])?MT[r.id][k]:metaDef(r)[k];
  if(OV[r.id]&&k in OV[r.id])return OV[r.id][k];
  return NAT[r.src].get(r.o,k);
}
const esSim=r=>val(r,"origen")==="sim",esTercero=r=>val(r,"origen")==="tercero";
const tituloInm=r=>`${TIPOS[val(r,"tipo")]||"Vivienda"} en ${val(r,"direccion")||cpBarrio(val(r,"cp"))}`;
function histAdd(id,campo,antes,despues){
  const h=LS.get(GK.hist,[]);h.unshift({id,f:new Date().toISOString(),campo,antes,despues});guardar(GK.hist,h.slice(0,800));
}
const fmtVal=(k,v)=>v==null||v===""?"—":typeof v==="boolean"?(v?"Sí":"No"):Array.isArray(v)?(k==="docs"?v.map(d=>d.n).join(", "):v.join(", ")):k==="precio"?eur(v):k==="m2"?v+" m²":k==="origen"?ORIGEN[v].n:k==="tipo"?TIPOS[v]||v:String(v);
/* Cambiar un campo: guarda, deja rastro en el historial y actualiza el objeto que usan portal y cartera */
function setCampo(r,k,v,silencio){
  const antes=val(r,k);if(JSON.stringify(antes)===JSON.stringify(v))return false;
  if(r.src==="alta"){r.o[k]=v;guardarAltas()}
  else if(META_K.includes(k)){MT[r.id]={...(MT[r.id]||{}),[k]:v};guardar(GK.meta,MT)}
  else{OV[r.id]={...(OV[r.id]||{}),[k]:v};guardar(GK.ov,OV);NAT[r.src].set(r.o,k,v)}
  if(r.src==="cartera"&&k==="estadoCom")r.o.estadoCom=v;
  if(r.src==="cartera"&&k==="gestion")r.o.op=v;
  if(!silencio)histAdd(r.id,k,fmtVal(k,antes),fmtVal(k,v));
  return true;
}
/* Altas: inmuebles nuevos. Si están publicados o en cartera, se crean los objetos que leen el portal y la cartera
   a partir de la ficha (derivados: no se guardan dos veces). Lo mismo para un anuncio del portal que se incorpora a la cartera. */
let ALTAS=LS.get(GK.altas,[]);
function guardarAltas(){guardar(GK.altas,ALTAS)}
const tituloCorto=r=>`${TIPOS[val(r,"tipo")]||"Vivienda"}${val(r,"hab")?` de ${val(r,"hab")} ${val(r,"hab")===1?"dormitorio":"dormitorios"}`:""}`;
function objPortal(r){const v=k=>val(r,k),z=zonaCp(v("cp"))||{lat:41.6488,lon:-0.8891,dist:"Zaragoza"},tipo=v("tipo");
  return {id:r.id,sim:false,deriv:true,op:v("op"),tipo,url:"",fotos:r.o.fotos||[],precio:v("precio"),precioAnt:null,m2:v("m2"),pm2:tipo==="habitacion"?null:Math.round(v("precio")/v("m2")*10)/10,hab:v("hab"),banos:v("banos"),planta:v("planta")||"—",ascensor:!!v("ascensor"),exterior:!!v("exterior"),
    estado:v("estado")||"—",distrito:z.dist,barrio:cpBarrio(v("cp")),direccion:v("direccion"),cp:v("cp"),lat:z.lat,lon:z.lon,aprox:true,anunciante:"Cierzo Hogar",jovenes:false,amueblado:(v("caract")||[]).includes("Amueblado"),anio:"—",orientacion:"—",cee:"—",gastosCom:null,fianza:v("op")==="alquiler"?1:null,
    caract:v("caract")||[],desc:v("desc")||"",visto_desde:v("alta")}}
function objCartera(r){const v=k=>val(r,k),z=zonaCp(v("cp"))||{lat:41.6488,lon:-0.8891},c=v("cartera")||{};
  return {id:r.id,deriv:true,sim:esSim(r),cp:v("cp"),desc:tituloCorto(r),op:v("gestion"),prop:v("propietario"),m2:v("m2"),hab:v("hab"),banos:v("banos"),estado:v("estado")||"—",ascensor:!!v("ascensor"),terraza:(v("caract")||[]).includes("Terraza o balcón")||(v("caract")||[]).includes("Terraza")||(v("caract")||[]).includes("Balcón"),cee:"—",precio:v("precio"),
    estadoCom:["Publicado","En captación"].includes(v("estadoCom"))?"Disponible":v("estadoCom"),dias:0,meses:c.meses||0,firmado:!!c.firmado,gastos:c.gastos||{mant:0,rep:0,otros:0},prev:c.prev||{mant:0,rep:0,otros:0},incid:c.incid||"",calle:v("direccion"),lat:r.o.lat||z.lat,lon:r.o.lon||z.lon}}
function sincronizarAltas(){
  OFSIM.ofertas=OFSIM.ofertas.filter(o=>!o.deriv);for(let i=CART.length-1;i>=0;i--)if(CART[i].deriv)CART.splice(i,1);
  for(let i=INM.length-1;i>=0;i--)if(INM[i].src==="alta")INM.splice(i,1);
  ALTAS.forEach(a=>INM.push({id:a.id,src:"alta",o:a}));
  INM.forEach(r=>{if(esTercero(r))return;
    if(r.src==="alta"&&val(r,"publicado")&&!["Retirado","En captación"].includes(val(r,"estadoCom")))OFSIM.ofertas.push(objPortal(r));
    if(r.src!=="cartera"&&val(r,"enCartera"))CART.push(objCartera(r));});
}
(function iniciarRegistro(){
  OFSIM.ofertas.forEach(o=>INM.push({id:o.id,src:"portal",o}));
  CART.forEach(c=>INM.push({id:c.id,src:"cartera",o:c}));
  INM.forEach(r=>{const ov=OV[r.id];if(ov)for(const k in ov)NAT[r.src].set(r.o,k,ov[k]);
    if(r.src==="cartera"){const m=MT[r.id]||{};if(m.estadoCom)r.o.estadoCom=m.estadoCom;if(m.gestion)r.o.op=m.gestion}});
  sincronizarAltas();
})();
function nuevoIdInm(){let n=1;while(inmId("IN-"+String(n).padStart(3,"0")))n++;return "IN-"+String(n).padStart(3,"0")}
/* ¿Se ve en el portal? Solo inmuebles no ajenos, publicados y no retirados */
function enPortal(id){const r=inmId(id);if(!r)return false;if(r.src==="alta")return true;return val(r,"publicado")&&!["Retirado","En captación"].includes(val(r,"estadoCom"))}

/* ===== Metadatos de imágenes: estancia, procedencia y derechos ===== */
const ESTANCIAS=["Salón","Cocina","Dormitorio","Baño","Terraza","Fachada","Zonas comunes","Collage","Otra"];
const DERECHOS=["Generada con IA para la demo","Propia del grupo","Cedida por el propietario","Licencia libre (indicar fuente)","Sin confirmar"];
function imgMeta(id){
  const m=LS.get(GK.img,{})[id],f=bib()[id]||{};if(m)return m;
  const n=(f.n||"").toLowerCase(),est=f.tipo==="collage"?["Collage"]:ESTANCIAS.filter(e=>n.includes(e.toLowerCase().slice(0,5)));
  return f.subida?{est:est.length?est:["Otra"],proc:"Subida desde este navegador",der:"Sin confirmar"}:{est:est.length?est:["Otra"],proc:"Aportada por el grupo para la demostración",der:"Generada con IA para la demo"};
}
function setImgMeta(id,m){const all=LS.get(GK.img,{});all[id]=m;guardar(GK.img,all)}
/* Fotos de cualquier inmueble del registro (portal, cartera o alta) */
const fotosInm=r=>fotosDe(r.o);

/* ===== CRM: consultas, contactos, visitas, recordatorios y operaciones ===== */
const CRM_EST=[["consulta","Consulta recibida"],["contactado","Contactado"],["visita","Visita programada"],["visitado","Visita realizada"],["negociacion","Negociación"],["cerrada","Operación cerrada"],["perdida","Perdida"]];
const CRM_EN=Object.fromEntries(CRM_EST);
const CRM_CAN=["Portal de Cierzo Hogar","Portales inmobiliarios","Página web","Redes sociales","Recomendación","Teléfono","Oficina"];
const CRM_ACC={llamada:"Llamada",mensaje:"Mensaje",email:"Correo",nota:"Nota interna"};
function semillaCRM(){
  const C=(id,f,cli,inm,canal,nec,pres,est,acc,vis,rec,op,mot)=>({id,sim:true,f,cli:{n:cli,tel:"",email:"",consent:true},inm,canal,nec,pres,est,acc:acc||[],vis:vis||[],rec:rec||[],op:op||null,motivo:mot||""});
  return [
    C("Q-001","2026-11-18","Cliente simulado 01","P-12","Portal de Cierzo Hogar","Habitación cerca del campus para el segundo cuatrimestre",380,"cerrada",[{f:"2026-11-18",t:"llamada",x:"Llamada de primer contacto. Estudiante de Medicina."}],[{f:"2026-11-21",h:"17:30",e:"realizada",r:"Le interesa",x:"Le gusta la luz de la habitación."}],[],{f:"2026-11-26",precio:340,hon:340,tipo:"alquiler"}),
    C("Q-002","2026-11-25","Cliente simulado 02","P-02","Portales inmobiliarios","Piso de 3 habitaciones para compartir con dos amigos",1000,"negociacion",[{f:"2026-11-25",t:"mensaje",x:"Pide fotos de la cocina."},{f:"2026-12-02",t:"llamada",x:"Pregunta si el propietario acepta aval de los padres."}],[{f:"2026-11-29",h:"12:00",e:"realizada",r:"Le interesa",x:"Pide bajar a 950 €."}],[{f:"2026-12-15",x:"Llamar con la respuesta del propietario",ok:false}]),
    C("Q-003","2026-12-01","Cliente simulado 03","P-05","Página web","Pareja joven, primer piso en alquiler",900,"visita",[{f:"2026-12-01",t:"email",x:"Enviada la ficha y las condiciones por escrito."}],[{f:"2026-12-16",h:"18:00",e:"programada",r:"",x:""}],[{f:"2026-12-16",x:"Confirmar la visita por la mañana",ok:false}]),
    C("Q-004","2026-12-03","Cliente simulado 04","P-09","Recomendación","Compra de primera vivienda, hipoteca preaprobada",160000,"visitado",[{f:"2026-12-03",t:"llamada",x:"Viene recomendado por un cliente anterior."}],[{f:"2026-12-09",h:"11:00",e:"realizada",r:"Duda",x:"Le preocupa la reforma del baño."}],[{f:"2026-12-14",x:"Enviar presupuesto orientativo de reforma",ok:false}]),
    C("Q-005","2026-12-05","Cliente simulado 05","P-11","Redes sociales","Estudio para una persona, trabaja en Plaza",600,"contactado",[{f:"2026-12-05",t:"mensaje",x:"Contesta por Instagram. Prefiere visita por la tarde."}],[],[{f:"2026-12-12",x:"Proponer dos horarios de visita",ok:false}]),
    C("Q-006","2026-12-08","Cliente simulado 06","P-13","Portal de Cierzo Hogar","Piso amueblado cerca del Ebro",950,"consulta"),
    C("Q-007","2026-11-20","Cliente simulado 07","P-07","Portales inmobiliarios","Inversor: piso para alquilar",200000,"perdida",[{f:"2026-11-20",t:"llamada",x:"Busca rentabilidad superior al 6 %."}],[{f:"2026-11-24",h:"10:30",e:"realizada",r:"No le interesa",x:""}],[],null,"Precio por encima de su presupuesto"),
    C("Q-008","2026-12-10","Cliente simulado 08","P-08","Oficina","Traslado por trabajo, necesita entrar en enero",1300,"visita",[{f:"2026-12-10",t:"nota",x:"Pasa por la oficina. Necesita contrato a nombre de la empresa."}],[{f:"2026-12-17",h:"13:00",e:"programada",r:"",x:""}]),
    C("Q-009","2026-11-12","Cliente simulado 09","P-10","Teléfono","Piso con ascensor para persona mayor y su hija",800,"cerrada",[{f:"2026-11-12",t:"llamada",x:"Necesita ascensor sin escalones en el portal."}],[{f:"2026-11-15",h:"16:00",e:"realizada",r:"Le interesa",x:""}],[],{f:"2026-11-22",precio:790,hon:680,tipo:"alquiler"}),
    C("Q-010","2026-12-11","Cliente simulado 10","P-03","Página web","Compra con su pareja, quieren terraza",230000,"consulta",[],[],[{f:"2026-12-14",x:"Devolver la llamada",ok:false}])
  ];
}
let CRMQ=LS.get(GK.crm,null);if(!Array.isArray(CRMQ)){CRMQ=semillaCRM();guardar(GK.crm,CRMQ)}
const guardarCRM=()=>guardar(GK.crm,CRMQ);
const qInm=q=>inmId(q.inm);
const qSim=q=>q.sim||(qInm(q)&&esSim(qInm(q)));
