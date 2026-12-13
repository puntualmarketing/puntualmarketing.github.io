'use strict';
// Versión estática (GitHub Pages): sin servidor. El formulario arma el pedido y abre WhatsApp.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const WHATSAPP = '59175578747';

  // ---- sonido del video demo ----
  const video = $('#demo'), btnSound = $('[data-sound]');
  btnSound?.addEventListener('click', () => {
    video.muted = !video.muted;
    if (!video.muted) { video.currentTime = 0; video.play().catch(() => {}); }
    btnSound.setAttribute('aria-pressed', String(!video.muted));
    btnSound.querySelector('span').textContent = video.muted ? 'Activar sonido' : 'Silenciar';
  });

  // ---- planes: seleccionar en el formulario y bajar ----
  const form = $('#form'), fsPlan = $('.f-plan');
  $$('[data-plan]').forEach((b) => b.addEventListener('click', () => {
    const r = form.querySelector(`input[name="plan"][value="${b.dataset.plan}"]`);
    if (r) r.checked = true;
    form.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    fsPlan.classList.remove('flash'); void fsPlan.offsetWidth; fsPlan.classList.add('flash');
    setTimeout(() => form.querySelector('input[name="nombre"]').focus({ preventScroll: true }), 650);
  }));

  // ---- Edición Express: sin personaje ni fotos, videos por WhatsApp ----
  const esEdicion = () => form.querySelector('input[name="plan"]:checked')?.value === 'edicion';
  function modoPlan() {
    const ed = esEdicion();
    $$('[data-solo-video]', form).forEach((el) => { el.hidden = ed; });
    $('#ed-aviso').hidden = !ed;
    const fa = $('#fotos-aviso'); if (fa) fa.hidden = ed;
    $('#enviar').textContent = ed ? 'Enviar y mandar mis videos por WhatsApp' : 'Enviar y seguir por WhatsApp';
  }
  $$('input[name="plan"]', form).forEach((r) => r.addEventListener('change', modoPlan));
  $$('[data-plan]').forEach((b) => b.addEventListener('click', modoPlan));
  modoPlan();

  // ---- barra fija en móvil ----
  const sticky = $('#sticky'), hero = $('.hero'), armar = $('#armar');
  const updSticky = () => {
    if (!sticky || !hero || !armar) return;
    const h = hero.getBoundingClientRect(), a = armar.getBoundingClientRect();
    sticky.classList.toggle('show', h.bottom < 0 && a.top > innerHeight);
  };
  addEventListener('scroll', updSticky, { passive: true }); addEventListener('resize', updSticky); updSticky();

  // ---- texto del pedido ----
  const PLANES = {
    prueba: 'Video de Prueba (99 Bs)', suelto: 'Video Suelto (150 Bs)',
    crecimiento: 'Plan Crecimiento (490 Bs/mes)', escala: 'Plan Escala (850 Bs/mes)',
    edicion: 'Edición Express (49 Bs por video)',
  };
  const CTAS = { whatsapp: 'Escribir por WhatsApp', ubicacion: 'Visitar la tienda', web: 'Entrar al sitio web', otro: 'Otro' };
  const PERSONAJES = { presentadora: 'Presentadora', presentador: 'Presentador', exclusivo: 'Personaje exclusivo de la marca' };
  const limpio = (s) => String(s || '').replace(/\s+/g, ' ').trim();

  function waTexto(d) {
    const ed = d.plan === 'edicion';
    const cta = CTAS[d.cta_tipo] + (limpio(d.cta_detalle) ? ` (${limpio(d.cta_detalle)})` : '');
    return [
      ed ? '¡Hola Puntual Market! Quiero que editen mis videos.' : '¡Hola Puntual Market! Quiero armar mi video.',
      '',
      `*Plan:* ${PLANES[d.plan]}`,
      `*Nombre:* ${limpio(d.nombre)}`,
      `*Mi WhatsApp:* ${limpio(d.telefono)}`,
      `*Negocio:* ${limpio(d.negocio)}`,
      `*Vendo:* ${limpio(d.vende)}`,
      `*Oferta/tema:* ${limpio(d.oferta)}`,
      `*CTA:* ${cta}`,
      ed ? null : `*Personaje:* ${PERSONAJES[d.personaje] || 'Presentadora'}`,
      limpio(d.notas) ? `*Notas:* ${limpio(d.notas)}` : null,
      '',
      ed ? '_Ahora te mando mis videos por acá._' : '_Ahora te mando las fotos de mi local por acá._',
    ].filter((l) => l !== null).join('\n');
  }

  // ---- enviar ----
  const err = $('#err');
  function mostrarError(m) { err.textContent = m; err.hidden = false; }
  function ocultarError() { err.hidden = true; }

  const NOMBRES = { nombre: 'tu nombre', telefono: 'tu WhatsApp', negocio: 'el nombre del negocio', vende: 'qué vendés', oferta: 'la oferta o tema' };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    ocultarError();
    $$('[aria-invalid]', form).forEach((el) => el.removeAttribute('aria-invalid'));
    const datos = Object.fromEntries(new FormData(form).entries());
    const faltan = Object.keys(NOMBRES).filter((k) => !limpio(datos[k]));
    if (!faltan.includes('telefono') && String(datos.telefono).replace(/\D/g, '').length < 8) faltan.push('telefono');
    if (faltan.length) {
      faltan.forEach((k) => form.elements[k].setAttribute('aria-invalid', 'true'));
      mostrarError('Completá ' + faltan.map((k) => NOMBRES[k]).join(', ') + '.');
      form.elements[faltan[0]].focus();
      return;
    }
    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(waTexto(datos))}`;
    const okBox = $('#ok');
    $('#ok-wa').href = url;
    form.hidden = true; okBox.hidden = false; okBox.focus();
    window.__ultimoPedido = url; // útil para pruebas
    if (!location.hash.includes('sin-wa')) setTimeout(() => { location.href = url; }, 1400);
  });
})();
