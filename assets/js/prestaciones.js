/* Iconos locales: las etiquetas siguen siendo texto accesible. */
window.sierrasAmenity=function(label){
 const value=label.toLowerCase();let paths='';
 if(/wi.?fi/.test(value))paths='<path d="M3 8a15 15 0 0 1 18 0M6 12a10 10 0 0 1 12 0M9 16a5 5 0 0 1 6 0"/><circle cx="12" cy="20" r=".7" fill="currentColor"/>';
 else if(/tv/.test(value))paths='<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>';
 else if(/cochera|estacionamiento/.test(value))paths='<path d="m2 9 10-6 10 6M4 8v13h16V8M8 18v-5h8v5m-8-3h8m-7 3v2m6-2v2"/>';
 else if(/cocina/.test(value))paths='<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16m-11 5h6"/><circle cx="8" cy="6" r=".6"/><circle cx="16" cy="6" r=".6"/>';
 else if(/asador/.test(value))paths='<path d="M4 11h16a8 8 0 0 1-16 0Zm3 10 2-4m8 4-2-4M8 3c-2 2 2 3 0 5m5-5c-2 2 2 3 0 5m5-5c-2 2 2 3 0 5"/>';
 else if(/pileta|piscina/.test(value))paths='<path d="M3 17c3-4 6 4 9 0s6 4 9 0M3 21c3-4 6 4 9 0s6 4 9 0M7 14V5a2 2 0 0 1 4 0m3 9V5a2 2 0 0 1 4 0M7 8h7m-7 4h7"/>';
 else if(/quincho|galer/.test(value))paths='<path d="m2 9 10-6 10 6H2Zm3 0v12m14-12v12M8 15h8m-4 0v6"/>';
 else if(/aire/.test(value))paths='<path d="M12 2v20M3 7l18 10M3 17 21 7m-12-3 3 3 3-3m-6 14 3-3 3 3M4 6l1 4-4 1m22 2-4 1 1 4"/>';
 else paths='<path d="m4 12 5 5L20 6"/>';
 const safe=String(label).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 return '<span class="sc-amenity"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths+'</svg><span>'+safe+'</span></span>';
};
