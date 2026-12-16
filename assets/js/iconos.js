/* Flechas SVG: evitan la representación como emoji en iOS y Android. */
(function(){
 const paths={'↗':'M5 19 19 5M5 5h14v14','→':'M4 12h16m-6-6 6 6-6 6','←':'M20 12H4m6-6-6 6 6 6','↓':'M12 4v16m-6-6 6 6 6-6','↑':'M12 20V4m-6 6 6-6 6 6','⤢':'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5M4 4l6 6m4 4 6 6M20 4l-6 6m-4 4-6 6'};
 window.sierrasIcons=function(root=document){const nodes=[...(root.matches?.('[aria-hidden="true"],button[aria-label]')?[root]:[]),...root.querySelectorAll('[aria-hidden="true"],button[aria-label]')];for(const node of nodes){const path=paths[node.textContent.trim()];if(!path||node.querySelector('svg'))continue;node.innerHTML='<svg class="sc-arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="'+path+'"/></svg>';}};
 window.sierrasIcons();
})();
