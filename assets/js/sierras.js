/* Sierras Cabañas — interacciones propias sobre Hartfield. Sin dependencias. */
(function () {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const localDate = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const nextDay = (value) => { const d = new Date(`${value}T12:00:00`); d.setDate(d.getDate() + 1); return localDate(d); };
  const prettyDate = (value) => new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${value}T12:00:00`));
  const menuButton = $('.sc-menu-toggle');
  const nav = $('#navegacion');
  function closeMenu() { nav.classList.remove('is-open'); menuButton.setAttribute('aria-expanded', 'false'); menuButton.setAttribute('aria-label', 'Abrir menú'); }
  menuButton.addEventListener('click', () => { const open = menuButton.getAttribute('aria-expanded') !== 'true'; nav.classList.toggle('is-open', open); menuButton.setAttribute('aria-expanded', String(open)); menuButton.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); });
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
  document.addEventListener('click', (event) => { if (!event.target.closest('.sc-header')) closeMenu(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && nav.classList.contains('is-open')) { closeMenu(); menuButton.focus(); } });
  $('#year').textContent = new Date().getFullYear();
  const header = $('.sc-header');
  const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 60);
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  const slides = [...document.querySelectorAll('[data-slide]')];
  const slideButtons = [...document.querySelectorAll('[data-slide-to]')];
  const captions = ['LA PILETA Y LAS SIERRAS', 'TU LUGAR EN CÓRDOBA', 'RINCONES PARA COMPARTIR'];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeSlide = 0;
  let slideTimer = null;
  let userPaused = reducedMotion.matches || Boolean(navigator.connection && navigator.connection.saveData);
  let heroVisible = true;
  function showSlide(index) {
    activeSlide = index;
    slides.forEach((slide, i) => { slide.classList.toggle('is-active', i === index); slide.setAttribute('aria-hidden', String(i !== index)); });
    slideButtons.forEach((button, i) => { button.classList.toggle('is-active', i === index); button.setAttribute('aria-pressed', String(i === index)); });
    $('#slide-current').textContent = String(index + 1).padStart(2, '0');
    $('#hero-caption').textContent = captions[index];
  }
  function scheduleSlide() {
    clearTimeout(slideTimer);
    const paused = userPaused || document.hidden || !heroVisible;
    $('.sc-slideshow-controls').classList.toggle('is-paused', paused);
    $('#pause-slides').setAttribute('aria-pressed', String(userPaused));
    $('#pause-slides').setAttribute('aria-label', userPaused ? 'Reanudar cambios de imagen' : 'Pausar cambios de imagen');
    $('#pause-slides span').textContent = userPaused ? '▷' : 'Ⅱ';
    if (!paused) slideTimer = setTimeout(() => { showSlide((activeSlide + 1) % slides.length); scheduleSlide(); }, 9000);
  }
  slideButtons.forEach((button) => button.addEventListener('click', () => { showSlide(Number(button.dataset.slideTo)); scheduleSlide(); }));
  $('#pause-slides').addEventListener('click', () => { userPaused = !userPaused; scheduleSlide(); });
  document.addEventListener('visibilitychange', scheduleSlide);
  reducedMotion.addEventListener('change', () => { userPaused = reducedMotion.matches; scheduleSlide(); });
  if ('IntersectionObserver' in window) new IntersectionObserver((entries) => { heroVisible = entries[0].isIntersecting; scheduleSlide(); }, { threshold: 0.05 }).observe($('.sc-hero'));
  scheduleSlide();

  document.querySelectorAll('[data-play-video]').forEach((button) => button.addEventListener('click', async () => {
    const video = document.getElementById(button.dataset.playVideo);
    document.querySelectorAll('.sc-video-shell video').forEach((other) => { if (other !== video) other.pause(); });
    const source = video.querySelector('source');
    if (!source.src) { source.src = source.dataset.src; video.load(); }
    video.controls = true;
    try { await video.play(); button.hidden = true; } catch { button.hidden = false; video.controls = true; }
  }));
  document.querySelectorAll('.sc-video-shell video').forEach((video) => video.addEventListener('play', () => {
    document.querySelectorAll('.sc-video-shell video').forEach((other) => { if (other !== video) other.pause(); });
    video.closest('.sc-video-shell').querySelector('.sc-video-trigger').hidden = true;
  }));

  document.querySelectorAll('[data-select-video]').forEach(button=>button.addEventListener('click',()=>{
    document.querySelectorAll('[data-video-panel]').forEach(panel=>{const active=panel.dataset.videoPanel===button.dataset.selectVideo;panel.hidden=!active;if(!active)panel.querySelector('video').pause();});
    document.querySelectorAll('[data-select-video]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  }));

  const dialog = $('#photo-dialog');
  const gallery = [...document.querySelectorAll('[data-gallery]')];
  let photoIndex = 0;
  let activeGallery = gallery;
  let photoTrigger = null;
  let photoChange = null, photoClose = null;
  function renderPhoto() {
    const photo = activeGallery[photoIndex];
    $('#lightbox-image').src = photo.dataset.gallery;
    $('#lightbox-image').alt = photo.dataset.caption;
    $('#lightbox-caption').textContent = photo.dataset.caption;
    $('#lightbox-count').textContent = `${photoIndex + 1} / ${activeGallery.length}`;
    if(photoChange)photoChange(photoIndex);
  }
  function changePhoto(delta) { photoIndex = (photoIndex + delta + activeGallery.length) % activeGallery.length; renderPhoto(); }
  gallery.forEach((button, index) => button.addEventListener('click', () => {
    photoChange=photoClose=null;$('#lightbox-title').textContent='SIERRAS CABAÑAS / GALERÍA';$('#close-photo').textContent='Cerrar ×';dialog.setAttribute('aria-label','Galería del complejo');
    photoTrigger = button;
    activeGallery = gallery.filter(item => (item.dataset.album || '') === (button.dataset.album || ''));
    photoIndex = activeGallery.indexOf(button);
    renderPhoto();
    if (typeof dialog.showModal === 'function') { dialog.showModal(); document.body.classList.add('sc-modal-open'); } else { window.location.assign(button.dataset.gallery); }
  }));
  window.sierrasOpenPhotos=function({photos,index=0,title,trigger,onChange,onClose}){activeGallery=photos.map(p=>({dataset:{gallery:p.src,caption:p.caption}}));photoIndex=Math.max(0,Math.min(index,activeGallery.length-1));photoTrigger=trigger;photoChange=onChange;photoClose=onClose;$('#lightbox-title').textContent=title||'FOTOS DEL ALOJAMIENTO';$('#close-photo').textContent='Volver al alojamiento ×';dialog.setAttribute('aria-label','Fotos de '+title);renderPhoto();dialog.showModal();document.body.classList.add('sc-modal-open');};
  let photoTouch=null;$('#lightbox-image').addEventListener('touchstart',e=>{photoTouch=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{passive:true});$('#lightbox-image').addEventListener('touchend',e=>{if(!photoTouch||!e.changedTouches.length)return;const dx=e.changedTouches[0].clientX-photoTouch.x,dy=e.changedTouches[0].clientY-photoTouch.y;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4)changePhoto(dx<0?1:-1);photoTouch=null},{passive:true});
  $('#close-photo').addEventListener('click', () => dialog.close());
  $('#previous-photo').addEventListener('click', () => changePhoto(-1));
  $('#next-photo').addEventListener('click', () => changePhoto(1));
  dialog.addEventListener('keydown', (event) => { if (event.key === 'ArrowRight') { event.preventDefault(); changePhoto(1); } if (event.key === 'ArrowLeft') { event.preventDefault(); changePhoto(-1); } });
  dialog.addEventListener('click', (event) => { if (event.target === dialog) { const box = dialog.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close(); } });
  dialog.addEventListener('close', () => { if(!document.querySelector('dialog[open]'))document.body.classList.remove('sc-modal-open');if(photoTrigger?.isConnected)photoTrigger.focus({preventScroll:true});if(photoClose)photoClose(photoIndex);photoChange=photoClose=null; });
})();
