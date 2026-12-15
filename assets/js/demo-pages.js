/* Sólo se incluye en la versión visual de GitHub Pages. Sin datos de ocupaciones. */
window.SIERRAS_DEMO=true;
(function(){
 const catalog=fetch(new URL('assets/data/catalogo-demo.json',document.baseURI)).then(r=>{if(!r.ok)throw Error('No se pudo cargar el catálogo de muestra.');return r.json()});
 window.sierrasDemoApi=async function(action,{data={}}={}){
  const units=await catalog;
  if(action==='catalog')return {units,availability_ready:false,demo:true};
  if(action==='calendar')return {unit_id:data.unit_id,month:data.month,ready:true,occupied:[],demo:true};
  if(action==='availability')return {units:units.filter(u=>!u.capacity||u.capacity>=Number(data.adults)+Number(data.children)),demo:true};
  if(action==='inquiry'){
   const unit=units.find(u=>u.id===data.unit_id);if(!unit)throw Error('Elegí un alojamiento.');
   const lines=['Hola, estoy viendo la versión de muestra de la web de Sierras Cabañas.','Quisiera consultar la disponibilidad real de '+unit.name+'.','','Ingreso: '+data.arrival,'Salida: '+data.departure,'Adultos: '+data.adults,'Menores: '+data.children];
   if(Number(data.children))lines.push('Edades: '+data.ages);if(data.notes)lines.push('Consulta: '+data.notes);
   lines.push('','Entiendo que las fechas de la muestra no confirman disponibilidad ni una reserva.');
   return {whatsapp_url:'https://wa.me/5493515172571?text='+encodeURIComponent(lines.join('\n'))};
  }
  throw Error('Esta función de administración no está habilitada en la versión visual.');
 };
})();
