/* =========================================================
   EMP · Solidez y calidad en cada proyecto
   JS puro, sin librerías. Todo degrada con elegancia.
   ========================================================= */

// Número de WhatsApp (único lugar). Si queda vacío, se ocultan los CTA de WhatsApp.
const WHATSAPP_NUMERO = "527773400891";

(function () {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vh = () => window.innerHeight || document.documentElement.clientHeight;
  const body = document.body;

  /* ---------- WhatsApp ---------- */
  function waLink(texto) {
    return 'https://wa.me/' + WHATSAPP_NUMERO + '?text=' + encodeURIComponent(texto);
  }
  const hayWA = String(WHATSAPP_NUMERO || '').replace(/\D/g, '').length >= 10;
  $$('[data-wa]').forEach(a => {
    if (!hayWA) { a.hidden = true; return; }
    a.href = waLink(a.dataset.msg || 'Hola EMP, quiero cotizar materiales para mi obra.');
    a.target = '_blank';
    a.rel = 'noopener';
  });
  if (!hayWA) {
    const wa = $('#wa'); if (wa) wa.hidden = true;
    const fe = $('#f-enviar'); if (fe) fe.hidden = true;
  }

  /* ---------- Cargador ---------- */
  (function cargador() {
    const el = $('#cargador');
    const n = $('#carg-n'), b = $('#carg-b'), t = $('#carg-t');
    const frases = ['Nivelando…', 'Cortando a medida…', 'Listo para tu obra'];
    let fin = false;
    const t0 = performance.now();
    const DUR = 1700;

    function salir() {
      if (fin) return; fin = true;
      if (el) {
        el.classList.add('fuera');
        setTimeout(() => { el.style.display = 'none'; }, 700);
      }
      body.classList.add('listo');
      iniciarHeroLoop();
    }
    function paso(now) {
      if (fin) return;
      const p = clamp((now - t0) / DUR);
      const v = Math.round(easeIO(p) * 100);
      if (n) n.textContent = String(v).padStart(3, '0');
      if (b) b.style.transform = 'scaleX(' + (v / 100) + ')';
      if (t) t.textContent = frases[p < .4 ? 0 : p < .85 ? 1 : 2];
      if (p < 1) requestAnimationFrame(paso);
    }
    if (reduce || !el) { setTimeout(salir, 0); return; }
    requestAnimationFrame(paso);
    // sale a ~1.9 s; mínimo 1.1 s si la página ya cargó
    setTimeout(salir, 1900);
    window.addEventListener('load', () => {
      const falta = Math.max(0, 1100 - (performance.now() - t0));
      setTimeout(() => { if (performance.now() - t0 >= DUR) salir(); }, falta);
    });
  })();

  /* ---------- Revelado + respaldo por geometría ---------- */
  const revelables = $$('.rv, .fig, .reloj');
  const revelar = el => el.classList.add('vis');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting) { revelar(e.target); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -8% 0px' });
    revelables.forEach(el => io.observe(el));
  }
  function revelarVisibles() {
    const h = vh();
    revelables.forEach(el => {
      if (el.classList.contains('vis')) return;
      const r = el.getBoundingClientRect();
      if (r.top < h * .94 && r.bottom > 0) revelar(el);
    });
  }
  setTimeout(revelarVisibles, 2000);
  setTimeout(() => revelables.forEach(revelar), 4000);

  /* ---------- Header + menú ---------- */
  const cab = $('#cab');
  const burger = $('#burger'), menu = $('#menu');
  function setMenu(abrir) {
    burger.setAttribute('aria-expanded', String(abrir));
    burger.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('abierto', abrir);
    menu.setAttribute('aria-hidden', String(!abrir));
    body.classList.toggle('menu-abierto', abrir);
  }
  if (burger && menu) {
    burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
    $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    window.matchMedia('(min-width:1100px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
  }

  /* ---------- Insignia "abierto ahora" ---------- */
  function estadoTienda() {
    let partes;
    try {
      partes = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    } catch (e) { return null; }
    const o = {}; partes.forEach(p => { o[p.type] = p.value; });
    const dias = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const d = dias[o.weekday];
    let h = parseInt(o.hour, 10); if (h === 24) h = 0;
    const hora = h + parseInt(o.minute, 10) / 60;
    return { d, hora };
  }
  function pintarVivo() {
    const s = estadoTienda(); if (!s) return;
    const { d, hora } = s;
    let txt, abierto = false;
    if (d >= 1 && d <= 5) {
      if (hora >= 8 && hora < 18) { abierto = true; txt = 'Abierto ahora · cierra a las 6:00 pm'; }
      else if (hora < 8) txt = 'Cerrado · abre hoy 8:00 am';
      else txt = 'Cerrado · abre mañana 8:00 am';
    } else if (d === 6) {
      if (hora >= 8 && hora < 14) { abierto = true; txt = 'Abierto ahora · cierra a las 2:00 pm'; }
      else if (hora < 8) txt = 'Cerrado · abre hoy 8:00 am';
      else txt = 'Cerrado hoy · abre el lunes 8:00 am';
    } else txt = 'Cerrado hoy · abre el lunes 8:00 am';
    $$('[data-vivo]').forEach(sp => {
      sp.textContent = txt;
      const cont = sp.closest('.vivo'); if (cont) cont.classList.toggle('cerrado', !abierto);
    });
    // marcador "ahora" del reloj
    $$('.reloj__f').forEach(f => {
      const marca = $('.reloj__ahora', f); if (!marca) return;
      const dias = f.dataset.dias === '6' ? [6] : [1, 2, 3, 4, 5];
      const pos = (hora - 6) / 14;
      const on = dias.includes(d) && pos >= 0 && pos <= 1;
      marca.classList.toggle('on', on);
      if (on) marca.style.left = (pos * 100) + '%';
    });
  }
  pintarVivo();
  setInterval(pintarVivo, 60000);

  /* ---------- Manifiesto: palabras ---------- */
  const manif = $('#manif');
  let palabras = [];
  if (manif) {
    const envolver = (nodo, clave) => {
      Array.from(nodo.childNodes).forEach(h => {
        if (h.nodeType === 3) {
          const frag = document.createDocumentFragment();
          h.textContent.split(/(\s+)/).forEach(tk => {
            if (!tk) return;
            if (/^\s+$/.test(tk)) { frag.appendChild(document.createTextNode(tk)); return; }
            const sp = document.createElement('span');
            sp.className = 'w' + (clave ? ' k' : '');
            sp.textContent = tk;
            frag.appendChild(sp);
          });
          h.replaceWith(frag);
        } else if (h.nodeType === 1) {
          envolver(h, clave || h.tagName === 'STRONG');
        }
      });
    };
    envolver(manif, false);
    palabras = $$('.w', manif);
  }

  /* ---------- Sistema 3D ---------- */
  const sis = $('.sistema');
  const capas = $$('.capa');
  const pasosEl = $$('.paso');
  const rielLis = $$('.riel li');
  const etqN = $('#etq-n'), etqT = $('#etq-t'), etq = $('#etq');
  const nombresCapa = ['Perfiles y canales', 'Panel de yeso', 'Tornillería y cinta', 'Ready Mix y Protekto Plus', 'Pintura e impermeabilizante'];
  let sisActivo = -1;
  function actualizarSistema() {
    if (!sis || reduce) return;
    const r = sis.getBoundingClientRect();
    const h = vh();
    if (r.bottom < -50 || r.top > h + 50) return;
    const p = clamp(-r.top / (r.height - h));
    let sep = 150, rx = 58, rz = -36;
    if (p > .88) {
      const k = easeIO(clamp((p - .88) / .12));
      sep = lerp(150, 5, k); rx = lerp(58, 8, k); rz = lerp(-36, -3, k);
    }
    sis.style.setProperty('--sep', sep + 'px');
    sis.style.setProperty('--rx', rx + 'deg');
    sis.style.setProperty('--rz', rz + 'deg');
    sis.style.setProperty('--sello', clamp((p - .9) / .1).toFixed(3));
    capas.forEach((c, i) => {
      const ini = .08 + .16 * i;
      c.style.setProperty('--t', easeOut(clamp((p - ini) / .16)).toFixed(3));
    });
    let act;
    if (p > .9) act = 5;
    else if (p < .08) act = 0;
    else act = clamp(Math.floor((p - .08) / .16), 0, 4);
    if (act !== sisActivo) {
      sisActivo = act;
      pasosEl.forEach((el, i) => el.classList.toggle('act', i === act));
      rielLis.forEach((li, i) => { li.classList.toggle('act', i === Math.min(act, 4)); li.classList.toggle('hecho', i < Math.min(act, 5)); });
      const idx = Math.min(act, 4);
      if (etqN) etqN.textContent = 'Capa 0' + (idx + 1);
      if (etqT) etqT.textContent = nombresCapa[idx];
      if (etq) etq.style.opacity = act === 5 ? '0' : '1';
    }
    const rf = $('#riel-fill');
    if (rf) rf.style.setProperty('--rf', (clamp(p / .9) * 100).toFixed(1) + '%');
  }

  /* ---------- Fachada que se abre ---------- */
  const fach = $('.fachada');
  function actualizarFachada() {
    if (!fach || reduce) return;
    const r = fach.getBoundingClientRect();
    const h = vh();
    if (r.bottom < -50 || r.top > h + 50) return;
    const p = clamp(-r.top / (r.height - h));
    const e = easeIO(clamp((p - .05) / .6));
    fach.style.setProperty('--e', e.toFixed(4));
    fach.classList.toggle('abierta', e > .6);
  }

  /* ---------- Tarjetas apiladas ---------- */
  const apiladas = $$('.apilada');
  function actualizarApiladas() {
    if (!apiladas.length || reduce) return;
    apiladas.forEach((a, i) => {
      const inn = $('.apilada__in', a);
      if (!inn) return;
      const topI = parseFloat(getComputedStyle(a).top) || 0;
      const hI = a.offsetHeight;
      let cubierto = 0;
      for (let j = i + 1; j < apiladas.length; j++) {
        const rj = apiladas[j].getBoundingClientRect();
        cubierto += clamp(1 - (rj.top - topI) / hI);
      }
      inn.style.transform = 'scale(' + (1 - cubierto * .04).toFixed(4) + ')';
      inn.style.setProperty('--dim', (clamp(cubierto, 0, 3) * .12).toFixed(3));
    });
  }

  /* ---------- Línea de tiempo (camión) ---------- */
  const linea = $('#linea');
  function actualizarLinea() {
    if (!linea) return;
    const r = linea.getBoundingClientRect();
    const h = vh();
    if (r.bottom < -50 || r.top > h + 50) return;
    const p = clamp((h * .6 - r.top) / r.height);
    linea.style.setProperty('--p', p.toFixed(4));
  }

  /* ---------- Parallax ---------- */
  const paralajes = $$('[data-par]');
  function actualizarParalaje() {
    if (reduce) return;
    const h = vh();
    paralajes.forEach(el => {
      const ref = el.closest('.fig, .card, .final__bg') || el.parentElement;
      const r = ref.getBoundingClientRect();
      if (r.bottom < -80 || r.top > h + 80) return;
      const c = (r.top + r.height / 2 - h / 2) / h;
      const amt = parseFloat(el.dataset.par) || 0;
      el.style.setProperty('--py', (c * -amt).toFixed(1) + 'px');
    });
  }

  /* ---------- Manifiesto, footer, progreso ---------- */
  const footEmp = $('#foot-emp');
  function actualizarGlobal() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - vh();
    doc.style.setProperty('--scroll', max > 0 ? clamp(window.scrollY / max).toFixed(4) : 0);
    if (cab) cab.classList.toggle('solido', window.scrollY > 40);
    if (manif && palabras.length) {
      const r = manif.getBoundingClientRect();
      const h = vh();
      const p = clamp((h * .85 - r.top) / (r.height + h * .35));
      const n = Math.round(p * palabras.length * 1.05);
      palabras.forEach((w, i) => w.classList.toggle('on', i < n));
    }
    if (footEmp) {
      const r = footEmp.getBoundingClientRect();
      const h = vh();
      footEmp.style.setProperty('--p', clamp((h - r.top) / (r.height + h * .2)).toFixed(3));
    }
  }

  let ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      actualizarGlobal();
      actualizarSistema();
      actualizarFachada();
      actualizarApiladas();
      actualizarLinea();
      actualizarParalaje();
      revelarVisibles();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', onScroll);
  onScroll();

  /* ---------- Inclinación 3D de tarjetas ---------- */
  if (!reduce && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    $$('[data-tilt]').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--ty', ((x - .5) * 12).toFixed(2) + 'deg');
        card.style.setProperty('--tx', ((.5 - y) * 12).toFixed(2) + 'deg');
        card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--ty', '0deg'); card.style.setProperty('--tx', '0deg');
      });
    });
  }

  /* ---------- HERO: canvas + inclinación del emblema ---------- */
  const hero = $('#inicio');
  const cv = $('#hero-canvas');
  const emb = $('#emb');
  let heroLoopIniciado = false;
  let heroVisible = true;
  const ptr = { x: .5, y: .5, tx: .5, ty: .5, activo: false };
  let tiltX = 0, tiltY = 0, tgtX = 0, tgtY = 0;
  let ctx = null, W = 0, H = 0, dpr = 1, parts = [], ultW = 0;

  function iniciarParticulas() {
    const n = W < 700 ? 40 : 60;
    parts = [];
    for (let i = 0; i < n; i++) parts.push(nuevaParticula(true));
  }
  function nuevaParticula(inicial) {
    return {
      x: Math.random() * W,
      y: inicial ? Math.random() * H : H + 10,
      r: .6 + Math.random() * 1.2,
      a: .1 + Math.random() * .3,
      vx: -(.05 + Math.random() * .2),
      vy: -(.08 + Math.random() * .28)
    };
  }
  function medir() {
    if (!cv || !hero) return;
    const r = hero.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ultW = window.innerWidth;
    iniciarParticulas();
  }

  function dibujar(t, dt) {
    if (!ctx) return;
    const g = 56;
    ctx.clearRect(0, 0, W, H);
    const ly = H * (.5 + .38 * Math.sin(t / 1000 * 2 * Math.PI / 9));

    // Cuadrícula horizontal con láser
    ctx.lineWidth = 1;
    for (let y = .5; y <= H; y += g) {
      const d = Math.abs(y - ly);
      const k = Math.exp(-(d * d) / (2 * 70 * 70));
      ctx.strokeStyle = k > .03 ? 'rgba(240,32,43,' + (.05 + .55 * k).toFixed(3) + ')' : 'rgba(255,255,255,.05)';
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    // Verticales base
    ctx.strokeStyle = 'rgba(255,255,255,.05)';
    ctx.beginPath();
    for (let x = .5; x <= W; x += g) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    ctx.stroke();
    // Verticales encendidas cerca del láser
    const gr = ctx.createLinearGradient(0, ly - 140, 0, ly + 140);
    gr.addColorStop(0, 'rgba(240,32,43,0)');
    gr.addColorStop(.5, 'rgba(240,32,43,.55)');
    gr.addColorStop(1, 'rgba(240,32,43,0)');
    ctx.strokeStyle = gr;
    ctx.beginPath();
    for (let x = .5; x <= W; x += g) { ctx.moveTo(x, ly - 140); ctx.lineTo(x, ly + 140); }
    ctx.stroke();
    // Cruces de replanteo
    ctx.strokeStyle = 'rgba(255,255,255,.2)';
    ctx.beginPath();
    for (let x = 0, i = 0; x <= W; x += g, i++) {
      for (let y = 0, j = 0; y <= H; y += g, j++) {
        if (i % 4 === 0 && j % 4 === 0) { ctx.moveTo(x - 5, y + .5); ctx.lineTo(x + 5, y + .5); ctx.moveTo(x + .5, y - 5); ctx.lineTo(x + .5, y + 5); }
      }
    }
    ctx.stroke();

    // Resplandor que sigue al puntero (o deriva sola)
    let gx, gy;
    if (ptr.activo) { gx = ptr.x * W; gy = ptr.y * H; }
    else { gx = W * (.5 + .3 * Math.sin(t / 3100)); gy = H * (.5 + .22 * Math.sin(t / 1550)); }
    const rg = ctx.createRadialGradient(gx, gy, 0, gx, gy, 340);
    rg.addColorStop(0, 'rgba(216,18,28,.2)'); rg.addColorStop(1, 'rgba(216,18,28,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);

    // Láser
    ctx.save();
    ctx.shadowColor = '#F0202B'; ctx.shadowBlur = 24;
    const lg = ctx.createLinearGradient(0, 0, W, 0);
    lg.addColorStop(0, 'rgba(240,32,43,0)'); lg.addColorStop(.2, 'rgba(240,32,43,.95)');
    lg.addColorStop(.8, 'rgba(240,32,43,.95)'); lg.addColorStop(1, 'rgba(240,32,43,0)');
    ctx.strokeStyle = lg; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, ly); ctx.lineTo(W, ly); ctx.stroke();
    ctx.restore();

    // Polvo de yeso
    const f = dt / 16.7;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      p.x += p.vx * f; p.y += p.vy * f;
      if (p.y < -10 || p.x < -10) { parts[i] = nuevaParticula(false); parts[i].x = Math.random() * W + 40; continue; }
      ctx.fillStyle = 'rgba(255,255,255,' + p.a + ')';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
    }
  }

  let tPrev = 0;
  function bucle(t) {
    requestAnimationFrame(bucle);
    if (!heroVisible) { tPrev = t; return; }
    const dt = Math.min(50, t - (tPrev || t)); tPrev = t;
    // inclinación del emblema
    ptr.x = lerp(ptr.x, ptr.tx, .08); ptr.y = lerp(ptr.y, ptr.ty, .08);
    tiltX = lerp(tiltX, tgtX, .07); tiltY = lerp(tiltY, tgtY, .07);
    if (emb) {
      emb.style.setProperty('--rx', tiltX.toFixed(2) + 'deg');
      emb.style.setProperty('--ry', tiltY.toFixed(2) + 'deg');
    }
    dibujar(t, dt);
  }

  function iniciarHeroLoop() {
    if (heroLoopIniciado || !cv) return;
    heroLoopIniciado = true;
    medir();
    if (reduce) { dibujar(3000, 16); return; }
    requestAnimationFrame(bucle);
  }
  if (cv && hero) {
    // Dibuja ya (antes de que termine el cargador) para evitar parpadeo
    medir(); dibujar(1000, 16);
    window.addEventListener('resize', () => { if (window.innerWidth !== ultW) { medir(); if (reduce) dibujar(3000, 16); } });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { heroVisible = es[0].isIntersecting; }, { threshold: 0 }).observe(hero);
    }
    hero.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const r = hero.getBoundingClientRect();
      ptr.activo = true;
      ptr.tx = (e.clientX - r.left) / r.width; ptr.ty = (e.clientY - r.top) / r.height;
      tgtY = (ptr.tx - .5) * 20; tgtX = (.5 - ptr.ty) * 20;
      tgtX = clamp(tgtX, -10, 10); tgtY = clamp(tgtY, -10, 10);
    });
    hero.addEventListener('pointerleave', () => { ptr.activo = false; tgtX = 0; tgtY = 0; });
    if (!reduce && 'DeviceOrientationEvent' in window) {
      window.addEventListener('deviceorientation', e => {
        if (e.gamma == null || e.beta == null) return;
        tgtY = clamp(e.gamma / 3, -10, 10);
        tgtX = clamp((e.beta - 50) / -4, -10, 10);
      }, { passive: true });
    }
  }

  /* ---------- FAQ ---------- */
  $$('.faq__i').forEach(item => {
    const btn = $('button', item);
    btn.addEventListener('click', () => {
      const abrir = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(abrir));
      item.classList.toggle('abierto', abrir);
    });
  });

  /* ---------- Formulario: lista de obra ---------- */
  const form = $('#form-lista');
  if (form) {
    const lista = $('#rem-lista'), vacio = $('#rem-vacio');
    const err = $('#f-err');
    const dom = $('#f-dom'), zonaW = $('#zona-w'), zona = $('#f-zona');
    const nombre = $('#f-nombre');

    function pintarLista() {
      const marcados = $$('input[name="mat"]:checked', form).map(i => i.value);
      const previos = Array.from(lista.children).map(li => li.dataset.v);
      // añade los nuevos con animación, quita los que ya no están
      Array.from(lista.children).forEach(li => { if (!marcados.includes(li.dataset.v)) li.remove(); });
      marcados.forEach(m => {
        if (!previos.includes(m)) {
          const li = document.createElement('li'); li.dataset.v = m;
          li.innerHTML = '<span></span>' + '';
          const txt = document.createElement('b'); txt.textContent = m; txt.style.fontWeight = '500';
          li.appendChild(txt);
          lista.appendChild(li);
        }
      });
      Array.from(lista.children).forEach((li, i) => { li.firstChild.textContent = String(i + 1).padStart(2, '0'); });
      vacio.hidden = marcados.length > 0;
    }
    form.addEventListener('change', e => {
      if (e.target.name === 'mat') pintarLista();
    });
    dom.addEventListener('change', () => { zonaW.hidden = !dom.checked; if (dom.checked) zona.focus(); });
    nombre.addEventListener('input', () => { err.textContent = ''; nombre.closest('.campo').classList.remove('err'); });

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!nombre.value.trim()) {
        err.textContent = 'Escribe tu nombre para que te atendamos mejor.';
        nombre.closest('.campo').classList.add('err');
        nombre.focus();
        return;
      }
      if (!hayWA) { err.textContent = 'Por ahora no podemos abrir WhatsApp desde aquí.'; return; }
      const mats = $$('input[name="mat"]:checked', form).map(i => '• ' + i.value);
      const proyecto = $('#f-proy').value || 'Por definir';
      const notas = $('#f-notas').value.trim() || '—';
      const domTxt = dom.checked ? 'Sí' + (zona.value.trim() ? ' (' + zona.value.trim() + ')' : '') : 'No';
      const msg = 'Hola EMP 👋 Vengo de su página web y quiero cotizar.\n\n' +
        'Nombre: ' + nombre.value.trim() + '\n' +
        'Proyecto: ' + proyecto + '\n' +
        'Materiales:\n' + (mats.length ? mats.join('\n') : '• Por definir') + '\n' +
        'Entrega a domicilio: ' + domTxt + '\n' +
        'Notas: ' + notas;
      err.textContent = '';
      window.open(waLink(msg), '_blank', 'noopener');
    });
    pintarLista();
  }

  /* ---------- Burbuja del WhatsApp flotante ---------- */
  const waBox = $('#wa');
  if (waBox && hayWA) {
    setTimeout(() => {
      waBox.classList.add('hablar');
      setTimeout(() => waBox.classList.remove('hablar'), 5000);
    }, 6000);
  }

  /* ---------- Respaldo final: nada se queda oculto ---------- */
  window.addEventListener('pageshow', () => { onScroll(); });
})();
