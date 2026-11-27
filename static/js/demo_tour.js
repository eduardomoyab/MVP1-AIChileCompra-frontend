/* ═══════════════════════════════════════════════════════════════
   demo_tour.js — "Cómo funciona": recorrido guiado del asistente de
   Computadores con DATOS FICTICIOS (/computadores?demo=1).

   Se carga ANTES que shell.js / category_wizard.js (ver computadores.html)
   para interceptar fetch() desde el primer request:
   - Nada llega al LLM ni a la base: análisis, facets, precios, Convenio
     Marco, Compra Ágil, mercado, descripciones e historial se responden
     acá con datos de ejemplo, al instante.
   - Solo pasan al backend real el esquema (estático), el uso diario y el
     PDF (ReportLab puro: arma el documento con los datos de ejemplo).
   - sessionStorage queda aislado: la demo no pisa el formulario real que
     la persona tenga abierto en esta pestaña.
   Después, un recorrido automático maneja la interfaz REAL (mismos
   botones y data-* que usa una persona), paso a paso, con un panel que
   explica cada etapa y permite pausar, avanzar o salir.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── 1. Aislar sessionStorage del formulario real ─────────────── */
  const _get = Storage.prototype.getItem, _set = Storage.prototype.setItem;
  Storage.prototype.getItem = function (k) { return (this === window.sessionStorage && String(k).startsWith('cat_')) ? null : _get.apply(this, arguments); };
  Storage.prototype.setItem = function (k) { if (this === window.sessionStorage && String(k).startsWith('cat_')) return; return _set.apply(this, arguments); };

  /* ── 2. Datos ficticios ───────────────────────────────────────── */
  const DEMO_TEXT = 'Necesitamos 20 notebooks para el equipo administrativo: procesador Intel Core i5, al menos 8 GB de RAM, 512 GB SSD y Windows 11 Pro.';
  const ficha = {};            // espejo "servidor" de la ficha de la demo
  const BRANDS = ['Lenovo', 'HP', 'Dell', 'ASUS', 'Acer', 'Samsung'];
  const ORGS = ['Municipalidad de Ejemplo', 'Servicio de Salud Demo', 'Universidad Estatal Ejemplo', 'Gobierno Regional Demo', 'Hospital Ejemplo', 'Subsecretaría Demo'];
  const PROVS = ['Comercial Ejemplo SpA', 'Tecnología Demo Ltda.', 'Servicios Informáticos Ejemplo', 'Distribuidora Demo SpA', 'Soluciones TI Ejemplo'];
  const FACETS = {
    tipo_equipo: ['Laptop', 'AIO', 'Desktop'],
    linea_procesador: ['Intel Core i3', 'Intel Core i5', 'Intel Core i7', 'AMD Ryzen 5', 'AMD Ryzen 7', 'Apple M3'],
    procesador_principal: ['Intel Core i5-1235U', 'Intel Core i5-1335U', 'Intel Core i5-13420H', 'AMD Ryzen 5 7530U', 'AMD Ryzen 5 7535HS'],
    marca: ['Lenovo', 'HP', 'Dell', 'ASUS', 'Acer', 'Samsung'],
    sistema_operativo: ['Microsoft Windows 11 Pro', 'Microsoft Windows 11 Home', 'Ubuntu Linux', 'Sin sistema operativo'],
  };
  const num = (v) => (v && typeof v === 'object' && !Array.isArray(v)) ? (v.min ?? v.max ?? 0) : (Array.isArray(v) ? v[0] : v);
  const listTxt = (v) => Array.isArray(v) ? v.join(' o ') : (v ?? '');
  function basePrice() {
    const proc = String(listTxt(ficha.linea_procesador) || 'i5');
    const tier = /i7|Ryzen 7|M3/.test(proc) ? 2 : /i3/.test(proc) ? 0 : 1;
    const ram = Number(num(ficha.total_ram_gb)) || 16;
    const sto = Number(num(ficha.total_almacenamiento_gb)) || 512;
    const tipo = { Laptop: 0, AIO: 90000, Desktop: -50000 }[ficha.tipo_equipo] || 0;
    return 420000 + tier * 130000 + Math.log2(ram / 4) * 45000 + Math.log2(sto / 128) * 30000 + tipo;
  }
  const r1000 = (n) => Math.round(n / 1000) * 1000;
  function priceData() {
    const m = basePrice();
    const net = (x) => r1000(x / 1.19);
    return { count: 48, min: net(m * 0.72), p25: net(m * 0.9), median: net(m), p75: net(m * 1.14), max: net(m * 1.6), mean: net(m * 1.04),
      mean_iva: r1000(m * 1.04), min_iva: r1000(m * 0.72), p25_iva: r1000(m * 0.9), median_iva: r1000(m), p75_iva: r1000(m * 1.14), max_iva: r1000(m * 1.6),
      broad_warning: false, match_attrs: Object.keys(ficha), match_level: 1, relaxed: false, relaxed_attrs: [], match_description: 'datos de ejemplo', currency: 'CLP' };
  }
  function cmProducts() {
    const m = basePrice() / 1.19;
    const ram = num(ficha.total_ram_gb) || 16, sto = num(ficha.total_almacenamiento_gb) || 512;
    const tipo = ficha.tipo_equipo || 'Laptop';
    return BRANDS.map((b, i) => {
      const f = [0.95, 1.0, 1.04, 1.09, 1.15, 1.22][i];
      const proc = i === 3 ? 'Intel Core i7-1355U' : (i % 2 ? 'AMD Ryzen 5 7530U' : 'Intel Core i5-1335U');
      const min = r1000(m * f), max = r1000(m * f * 1.06);
      return { id_producto: 900100 + i, url: null, nombre: `${tipo === 'Laptop' ? 'NOTEBOOK' : 'COMPUTADOR'} ${b.toUpperCase()} MODELO EJEMPLO ${i + 1} ${proc.toUpperCase()} ${ram}GB ${sto}GB`,
        marca: b, modelo: `Modelo Ejemplo ${i + 1}`, tipo_equipo: tipo, procesador_principal: proc, linea_procesador: proc.replace(/-.*/, '').replace(/ \d{4}\w*$/, ''),
        generacion_procesador: null, puntaje_passmark_cpu: String(14000 + i * 900), total_ram_gb: `${ram} GB`, tecnologia_ram: 'DDR5', total_almacenamiento_gb: `${sto} GB`,
        tecnologia_disco_principal: 'NVMe SSD', tipo_configuracion_discos: 'solo SSD', tiene_gpu_dedicada: false, gpu_dedicada_nombre: 'No especificado',
        sistema_operativo: 'Microsoft Windows 11 Pro', wifi_generacion: 'Wi-Fi 6', peso_equipo: `${(1.3 + i * 0.1).toFixed(1)} KG`, monitor_si_no: null,
        precio_min_usd: Math.round(min / 950), precio_max_usd: Math.round(max / 950), precio_min_clp: min, precio_max_clp: max };
    });
  }
  function cmData() {
    const p = cmProducts(); const mins = p.map(x => x.precio_min_clp).sort((a, b) => a - b);
    return { count: p.length, min: mins[0], max: Math.max(...p.map(x => x.precio_max_clp)), median: mins[Math.floor(mins.length / 2)],
      currency: 'CLP', fx_rate: 950, fx_date: new Date().toISOString().slice(0, 10), fx_fallback: false, fx_source: 'Datos de ejemplo',
      processor_match: 'gama', processor_relaxed: false, broad_warning: false, match_description: 'datos de ejemplo', unverified_attrs: [], products: p };
  }
  const dateAgo = (d) => new Date(Date.now() - d * 86400000).toISOString().slice(0, 10);
  function offers(page, size) {
    const m = basePrice(); const total = 48;
    const all = Array.from({ length: total }, (_, i) => {
      const f = 0.8 + ((i * 37) % 41) / 100;
      const iva = r1000(m * f);
      return { codigo_requerimiento: `DEMO-${1200 + i * 7}-COT26`, precio_unitario: r1000(iva / 1.19), precio_unitario_iva: iva,
        descripcion: `Notebook ${listTxt(ficha.linea_procesador) || 'Intel Core i5'}, ${num(ficha.total_ram_gb) || 16} GB RAM, SSD ${num(ficha.total_almacenamiento_gb) || 512} GB, Windows 11 Pro, garantía 12 meses. (dato de ejemplo)`,
        fecha_modificacion: dateAgo(3 + i * 7), id_oferta_aquiles: 700000 + i, codigo_oc: null, razon_social: PROVS[i % PROVS.length],
        marca: BRANDS[i % BRANDS.length], procesador_principal: listTxt(ficha.linea_procesador) || 'Intel Core i5', total_ram_gb: `${num(ficha.total_ram_gb) || 16} GB`,
        total_almacenamiento_gb: `${num(ficha.total_almacenamiento_gb) || 512} GB`, tecnologia_disco_principal: 'NVMe SSD', sistema_operativo: 'Microsoft Windows 11 Pro',
        tipo_equipo: ficha.tipo_equipo || 'Laptop', linea_procesador: listTxt(ficha.linea_procesador) || 'Intel Core i5', ca_available: false, ca_url: null };
    });
    return { offers: all.slice((page - 1) * size, page * size), total, page, page_size: size };
  }
  function market(items) {
    return { items: items.map(it => {
      const m = basePrice();
      const serie = Array.from({ length: 40 }, (_, i) => ({ f: dateAgo(360 - i * 9), p: r1000(m * (0.85 + ((i * 29) % 37) / 100) * (1 + i * 0.002)),
        v: PROVS[i % PROVS.length], d: 'Notebook según especificación (dato de ejemplo)', c: `DEMO-${900 + i}-COT26`, u: null }));
      return { id: it.id, n_total: 48, n_muestra: 40, n_atipicos: 2, fecha_min: dateAgo(360), fecha_max: dateAgo(3), serie,
        proveedores: PROVS.map((n, i) => ({ name: n, count: 12 - i * 2 })), proveedores_total: 9,
        histograma: { lo: r1000(m * 0.72), hi: r1000(m * 1.6), counts: [1, 4, 9, 12, 8, 6, 3, 2, 1, 1] } };
    }) };
  }

  /* ── 3. fetch simulado ────────────────────────────────────────── */
  const _fetch = window.fetch.bind(window);
  const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
  const sse = (events, gap = 120) => new Response(new ReadableStream({
    async start(c) {
      const enc = new TextEncoder();
      for (const ev of events) { await sleepRaw(gap); c.enqueue(enc.encode(`data: ${JSON.stringify(ev)}\n\n`)); }
      c.close();
    },
  }), { headers: { 'Content-Type': 'text/event-stream' } });
  const sleepRaw = (ms) => new Promise(r => setTimeout(r, ms));
  const upd = (attribute, value, source = 'user') => ({ attribute, value, source, normalized: true, score: 1 });

  window.fetch = async function (input, opts = {}) {
    const url = new URL(typeof input === 'string' ? input : input.url, location.origin);
    const p = url.pathname;
    if (!p.startsWith('/api/')) return _fetch(input, opts);
    if (p === '/api/usage' || /\/schema$/.test(p) || /\/(pdf|docx)$/.test(p)) return _fetch(input, opts);
    const body = (() => { try { return JSON.parse(opts.body || '{}'); } catch (e) { return {}; } })();

    if (/\/analizar\//.test(p)) {
      Object.assign(ficha, { tipo_equipo: 'Laptop', linea_procesador: ['Intel Core i5'], total_ram_gb: { min: 8, max: null }, total_almacenamiento_gb: 512, sistema_operativo: ['Microsoft Windows 11 Pro'] });
      return sse([
        { type: 'ficha_update', updates: [upd('tipo_equipo', 'Laptop', 'ai'), upd('linea_procesador', ['Intel Core i5'], 'ai'), upd('total_ram_gb', { min: 8, max: null }, 'ai'), upd('total_almacenamiento_gb', 512, 'ai'), upd('sistema_operativo', ['Microsoft Windows 11 Pro'], 'ai')] },
        { type: 'cantidad_update', cantidad: 20 },
        { type: 'message', text: 'Detecté 20 notebooks con procesador Intel Core i5, 8 GB de RAM o más, 512 GB de almacenamiento y Windows 11 Pro. Revisa cada dato y ajústalo si hace falta.' },
        { type: 'price_update', data: priceData() },
        { type: 'cm_price_update', data: cmData() },
      ], 320);
    }
    if (/\/manual_update\//.test(p)) {
      if (body.value == null) delete ficha[body.attribute]; else ficha[body.attribute] = body.value;
      return sse([{ type: 'ficha_update', updates: [upd(body.attribute, body.value)] }, { type: 'price_update', data: priceData() }, { type: 'cm_price_update', data: cmData() }], 40);
    }
    if (/\/facets\//.test(p)) {
      const attr = url.searchParams.get('attr');
      return json({ attribute: attr, values: FACETS[attr] || [] });
    }
    if (/\/price\//.test(p)) return json({ price_data: priceData(), cm_price_data: cmData() });
    if (/\/offers\//.test(p)) return json(offers(Number(url.searchParams.get('page') || 1), Number(url.searchParams.get('page_size') || 5)));
    if (/\/market$/.test(p)) return json(market(body.items || []));
    if (/\/describe$/.test(p)) {
      await sleepRaw(700);
      const n = (body.items || []).length;
      return json({ nombres: Array(n).fill('Notebook administrativo Intel Core i5 / Ryzen 5'),
        descripciones: Array(n).fill('Notebook para uso administrativo con procesador Intel Core i5 o AMD Ryzen 5 (o superior), entre 16 y 32 GB de memoria RAM, 512 GB de almacenamiento SSD y sistema operativo Windows 11 Pro, preferentemente de marca Lenovo o HP.') });
    }
    if (/\/sessions$/.test(p)) {
      const sid = (typeof SESSION_ID !== 'undefined') ? SESSION_ID : 'demo';
      const n = (typeof cart !== 'undefined') ? cart.length : 0;
      return json({ sessions: Object.keys(ficha).length ? [{ session_id: sid, title: 'Ejemplo · Notebooks área administrativa', updated_at: new Date().toISOString(), n_compras: n }] : [] });
    }
    if (/\/track\//.test(p)) return new Response(null, { status: 204 });
    if (/\/reset\//.test(p)) { Object.keys(ficha).forEach(k => delete ficha[k]); return json({ ok: true }); }
    return json({ ok: true }); // cart, rename, delete, resume...: no se guarda nada
  };

  /* ── 4. Recorrido guiado ──────────────────────────────────────── */
  let paused = false, skip = false, stopped = false, resumeWaiters = [];
  const sleep = async (ms) => {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      if (stopped) throw new Error('stop');
      if (skip) return;
      await sleepRaw(Math.min(80, end - Date.now()));
      while (paused && !stopped) await new Promise(r => resumeWaiters.push(r));
    }
  };
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  async function waitFor(sel, timeout = 12000, pred) {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      const el = typeof sel === 'function' ? sel() : $(sel);
      if (el && (!pred || pred(el))) return el;
      if (stopped) throw new Error('stop');
      await sleepRaw(60);
    }
    throw new Error('No apareció: ' + sel);
  }
  let focused = null;
  function focusEl(el) {
    if (focused) focused.classList.remove('demo-focus');
    focused = el || null;
    if (!el) return;
    el.classList.add('demo-focus');
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  // Ritmo pensado para que se alcance a ver cada acción: se señala el
  // elemento, se espera, se hace la acción y se deja un momento para ver el
  // resultado antes de seguir (ver press/typeInto/slideTo).
  async function press(sel, { root, pause = 1300, after = 1100 } = {}) {
    const el = typeof sel === 'string' ? await waitFor(() => $(sel, root || document), 12000, e => !e.disabled) : sel;
    focusEl(el);
    await sleep(pause);
    el.click();
    await sleep(after);
    return el;
  }
  async function typeInto(sel, text, speed = 45) {
    const el = typeof sel === 'string' ? await waitFor(sel) : sel;
    focusEl(el); el.focus();
    await sleep(700);
    const setter = Object.getOwnPropertyDescriptor(el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, 'value').set;
    for (let i = 1; i <= text.length; i++) {
      setter.call(el, text.slice(0, i));
      el.dispatchEvent(new Event('input', { bubbles: true }));
      await sleep(speed);
    }
    await sleep(900);
    return el;
  }
  async function slideTo(el, targetIdx) {
    focusEl(el);
    await sleep(900);
    let v = Number(el.value);
    while (v !== targetIdx) {
      v += v < targetIdx ? 1 : -1;
      el.value = String(v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      await sleep(550);
    }
    await sleep(900);
  }
  const stepsOf = (el, attr) => JSON.parse(el.dataset[attr]);
  // Línea "Ahora: ..." del panel -- narra la acción que está ocurriendo.
  const doing = (txt) => { const d = $('#demo-doing'); if (d) { d.textContent = txt ? `Ahora: ${txt}` : ''; d.classList.toggle('hidden', !txt); } };

  const STEPS = [
    { t: 'Bienvenido a la demostración', d: 'Vas a ver cómo se especifica una compra completa de computadores. Todo usa datos de ejemplo: nada se guarda ni se envía a la IA. Mientras dura el recorrido la página queda bloqueada; puedes pausarlo cuando quieras.', dwell: 6500,
      run: async () => { focusEl($('.d-steps')); doing('las cuatro etapas del formulario, arriba'); } },
    { t: 'Paso 1 · Describe lo que necesitas', d: 'Escribe tu requerimiento con tus palabras: tipo de equipo, uso, cantidad y lo que sepas de procesador, memoria o almacenamiento.',
      run: async () => {
        doing('escribiendo la descripción');
        await typeInto('#wiz-texto-input', DEMO_TEXT, 38);
        doing('enviando la descripción a analizar');
        await press('#wiz-analizar-btn');
      } },
    { t: 'La IA arma la ficha', d: 'La IA completa los atributos clave y la cantidad. La ficha queda como una lista: el atributo en curso abierto y el resto en filas de una línea. A la derecha, el documento se va armando solo.', dwell: 4500,
      run: async () => {
        const fa = await waitFor('.fa', 20000); await sleep(800);
        doing('la ficha con lo que detectó la IA'); focusEl(fa); await sleep(3500);
        const doc = $('#wiz-doc-preview'); if (doc) { doing('el documento que se arma a la derecha'); focusEl(doc.closest('.d-doc') || doc); await sleep(3000); }
      } },
    { t: 'Confirmar o cambiar', d: 'Cada dato detectado se confirma con un clic, o se cambia con "Elegir otro". También se puede aceptar todo de una vez con "Confirmar todo lo detectado".',
      run: async () => { doing('confirmando el tipo de equipo: Laptop'); await press('#wiz-screen [data-confirm]', { pause: 1800 }); } },
    { t: 'Valores múltiples', d: 'El procesador admite varias líneas a la vez: aquí se acepta Intel Core i5 o AMD Ryzen 5, para abrir la competencia entre proveedores.',
      run: async () => {
        doing('abriendo las opciones de procesador');
        await press('#wiz-screen [data-choose]');
        const chip = await waitFor(() => $$('#wiz-screen [data-multi-chip]').find(b => b.dataset.multiChip === 'AMD Ryzen 5'));
        await sleep(800);
        doing('Intel Core i5 ya está marcado; se agrega AMD Ryzen 5');
        await press(chip, { pause: 1600, after: 1800 });
      } },
    { t: 'Modelo exacto (opcional)', d: 'Si tienes un modelo en mente, búscalo escribiendo y márcalo. Puedes marcar varios.',
      run: async () => {
        doing('buscando un modelo exacto');
        await typeInto('#wiz-screen [data-input="procesador_principal"]', 'i5-13', 220);
        const c = await waitFor('#wiz-screen [data-chips="procesador_principal"] [data-chip]');
        doing(`marcando ${c.dataset.chip}`);
        await press(c, { pause: 1600, after: 1600 });
        doing('confirmando la selección del procesador');
        await press('#wiz-screen [data-confirm-multi]', { pause: 1500 });
      } },
    { t: 'Rangos', d: 'La memoria RAM se puede pedir como rango: "desde 16 hasta 32 GB". Lo mismo aplica al almacenamiento o la pantalla.',
      run: async () => {
        doing('la IA sugirió "8 GB o más"; se cambia a un rango');
        await press('#wiz-screen [data-choose]', { pause: 1800 });
        const min = await waitFor('#wiz-screen [data-range-min]');
        doing('moviendo "Desde" a 16 GB');
        await slideTo(min, stepsOf(min, 'rangeSteps').indexOf(16));
        const max = $('#wiz-screen [data-range-max]');
        doing('moviendo "Hasta" a 32 GB');
        await slideTo(max, stepsOf(max, 'rangeSteps').indexOf(32));
        doing('confirmando el rango');
        await press('#wiz-screen [data-confirm-range]');
      } },
    { t: 'Valor fijo', d: 'O un valor exacto con el deslizador: aquí, 512 GB de almacenamiento.',
      run: async () => {
        doing('abriendo el deslizador de almacenamiento');
        await press('#wiz-screen [data-choose]', { pause: 1600 });
        const s = await waitFor('#wiz-screen [data-slider]');
        const steps = stepsOf(s, 'steps');
        const target = steps.indexOf(512) >= 0 ? steps.indexOf(512) : Math.floor(steps.length / 2);
        doing('eligiendo 512 GB');
        await slideTo(s, Math.max(0, target - 2)); await slideTo(s, target);
        doing('confirmando 512 GB');
        await press('#wiz-screen [data-confirm-slider]');
      } },
    { t: 'Detalles opcionales', d: 'Marca, sistema operativo, disco, pantalla… Son opcionales. Lo que dejes abierto puede llegar con distintos valores en las ofertas.',
      run: async () => {
        doing('abriendo "Marca"');
        await press('#wiz-screen [data-edit-optional="marca"]', { pause: 1800 });
        for (const q of ['Lenovo', 'HP']) {
          doing(`buscando la marca ${q}`);
          await typeInto('#wiz-screen [data-multi-dropdown-input]', q, 200);
          const add = await waitFor(() => $$('#wiz-screen [data-multi-dropdown-add]').find(b => b.dataset.multiDropdownAdd.toLowerCase() === q.toLowerCase()) || $('#wiz-screen [data-multi-dropdown-add]'));
          doing(`agregando ${q}`);
          await press(add, { pause: 1300, after: 1400 });
        }
        doing('confirmando las marcas');
        await press('#wiz-screen [data-multi-dropdown-confirm]');
      } },
    { t: 'Listo para ver precios', d: 'Con la ficha completa, se pasa a los precios de referencia.',
      run: async () => { doing('continuando a precios'); await press('#wiz-screen [data-finish-optional]', { pause: 1800 }); } },
    { t: 'Cantidad y Convenio Marco', d: 'Ajusta la cantidad con − / +. Convenio Marco es la opción recomendada: productos del catálogo vigente, comprables hoy. Toca los que te interesen para marcarlos como revisados.',
      run: async () => {
        doing('subiendo la cantidad de 20 a 22');
        await press('#wiz-screen [data-cantidad-step="1"]', { pause: 1500, after: 800 });
        await press('#wiz-screen [data-cantidad-step="1"]', { pause: 700, after: 1300 });
        doing('abriendo los productos de Convenio Marco');
        await press('#wiz-screen [data-cm-toggle-products]');
        const cards = await waitFor(() => { const c = $$('#wiz-screen [data-cm-card-toggle]'); return c.length >= 2 ? c : null; });
        doing('marcando un producto para comparar');
        await press(cards[0], { pause: 1500, after: 1400 });
        doing('marcando otro producto');
        await press($$('#wiz-screen [data-cm-card-toggle]')[1], { pause: 1400, after: 1400 });
      } },
    { t: 'Detalle de un producto', d: 'Cada producto tiene su ficha completa para revisarla antes de decidir.',
      run: async () => {
        doing('abriendo el detalle de un producto');
        await press('#wiz-screen [data-cm-detail]');
        await waitFor('#wiz-modal-overlay'); await sleep(3500);
        doing('cerrando el detalle');
        await press('#wiz-modal-overlay [data-modal-close]', { pause: 900 });
      } },
    { t: 'Compra Ágil (histórico)', d: 'Compra Ágil muestra lo que pagaron otros organismos por equipos equivalentes: mediana, rango y cada compra anterior. También se pueden marcar para comparar.',
      run: async () => {
        doing('cambiando a Compra Ágil');
        await press('#wiz-screen [data-price-tab="ca"]', { after: 2000 });
        doing('abriendo las compras anteriores');
        await press('#wiz-screen [data-ver-transacciones]');
        const rows = await waitFor(() => { const r = $$('#wiz-screen [data-offer-row-toggle]'); return r.length >= 2 ? r : null; });
        doing('marcando una compra anterior');
        await press(rows[0], { pause: 1500, after: 1400 });
        doing('marcando otra');
        await press($$('#wiz-screen [data-offer-row-toggle]')[2] || $$('#wiz-screen [data-offer-row-toggle]')[1], { pause: 1400, after: 1400 });
      } },
    { t: 'Tabla comparativa', d: 'Los productos revisados (de Convenio Marco y de Compra Ágil) se comparan lado a lado, atributo por atributo.',
      run: async () => {
        doing('abriendo "Mi cotización"');
        await press('#d-top-cart');
        doing('abriendo la tabla comparativa');
        await press('#cart-panel [data-ver-comparacion]');
        await waitFor('#wiz-modal-overlay'); await sleep(3500);
        const f = $('#wiz-modal-overlay [data-comparison-filter="cm"]');
        if (f) { doing('filtrando solo Convenio Marco'); await press(f, { pause: 1200, after: 2200 }); }
        const a = $('#wiz-modal-overlay [data-comparison-filter="all"]');
        if (a) { doing('volviendo a ver todos'); await press(a, { pause: 1000, after: 2000 }); }
        doing('cerrando la comparación');
        await press('#wiz-modal-overlay [data-modal-close]', { pause: 900 });
        await press('#cart-close', { pause: 700, after: 800 });
      } },
    { t: 'Agregar al requerimiento', d: 'La compra se suma a tu cotización. Un requerimiento puede tener varias compras distintas.',
      run: async () => {
        doing('agregando la compra a la cotización');
        await press('#wiz-screen [data-agregar]', { pause: 1800 });
        await waitFor('#wiz-screen [data-added-more]');
      } },
    { t: 'El documento técnico', d: 'El documento queda listo para publicar: sin precios ni información interna, con un nombre y una descripción redactados por la IA.', dwell: 5500,
      run: async () => { const d = $('#wiz-doc-preview'); if (d) { doing('el documento final, a la derecha'); focusEl(d.closest('.d-doc') || d); } } },
    { t: 'Resumen ejecutivo', d: 'Para uso interno: total estimado, Convenio Marco frente a Compra Ágil, evolución de precios, proveedores y los productos que revisaste.', dwell: 3000,
      run: async () => {
        doing('abriendo el resumen ejecutivo');
        await press('#d-top-resumen');
        await waitFor(() => { const p = $('#resumen-panel'); return p && !p.classList.contains('hidden') ? p : null; });
        doing('el resumen general del requerimiento');
        await sleep(4500);
        const tab = $$('#resumen-panel .rs-tab').find(b => b.dataset.rsTab && b.dataset.rsTab !== 'g');
        if (tab) {
          doing('el detalle de la compra frente al mercado');
          await press(tab, { pause: 1300, after: 1800 });
          const mk = $('#rs-market'); if (mk) mk.scrollIntoView({ block: 'start', behavior: 'smooth' });
          await sleep(3500);
        }
      } },
    { t: 'Descargar el informe técnico', d: 'Por último, el informe técnico para subir a ChileCompra, en PDF (listo para publicar) o en Word (editable). En esta demo se descarga un informe real armado con los datos de ejemplo.',
      run: async () => {
        doing('volviendo al asistente');
        await press('#resumen-panel [data-rs-close]', { pause: 1200 });
        doing('abriendo "Descargar informe técnico"');
        await press('#doc-actions [data-pdf-action]', { pause: 1600, after: 1200 });
        await waitFor('#d-report-chooser');
        doing('se puede elegir PDF o Word; aquí, PDF');
        await sleep(2600);
        await press('#d-report-chooser [data-rc-format="pdf"]', { pause: 1400, after: 1500 });
      } },
    { t: '¡Eso es todo!', d: 'Ya viste el flujo completo. Ahora puedes crear tu propio formulario: lo que escribas sí se analiza y se guarda en tus formularios.', dwell: 0, final: true,
      run: async () => { focusEl(null); doing(''); } },
  ];

  /* Panel del recorrido */
  function panelHtml() {
    return `
      <div id="demo-shield" aria-hidden="true"></div>
      <section class="demo-panel" role="region" aria-label="Cómo funciona">
        <div class="demo-panel-top"><span class="demo-chip">Cómo funciona</span><span class="demo-count" id="demo-count"></span></div>
        <p class="demo-note">Modo demostración · datos de ejemplo, nada se guarda</p>
        <h2 id="demo-title"></h2>
        <p id="demo-text"></p>
        <p id="demo-doing" class="demo-doing hidden" aria-live="polite"></p>
        <div class="demo-bar"><i id="demo-bar"></i></div>
        <div class="demo-actions">
          <button type="button" id="demo-pause" class="d-btn d-btn-sec d-btn-sm">Pausar</button>
          <a href="/" class="d-btn d-btn-sec d-btn-sm">Volver al inicio</a>
          <a href="/computadores" class="d-btn d-btn-dark d-btn-sm">Crear mi formulario</a>
        </div>
      </section>`;
  }

  // Bloqueo de la página durante el recorrido: una capa transparente toma
  // los clics y se ignora el teclado fuera del panel. Las acciones del
  // recorrido usan .click() / eventos programáticos, que no pasan por acá.
  // La rueda del mouse sí se deja: se reenvía al panel con scroll que haya
  // debajo, para poder leer.
  let pageLocked = true; // al terminar el recorrido se libera (clics y teclado)
  function lockPage() {
    const shield = $('#demo-shield');
    shield.addEventListener('wheel', (e) => {
      e.preventDefault();
      const under = document.elementsFromPoint(e.clientX, e.clientY).find(el => el !== shield && !shield.contains(el));
      let n = under;
      while (n && n !== document.body) {
        const st = getComputedStyle(n);
        if (/(auto|scroll)/.test(st.overflowY) && n.scrollHeight > n.clientHeight) { n.scrollBy({ top: e.deltaY }); return; }
        n = n.parentElement;
      }
    }, { passive: false });
    ['keydown', 'keypress', 'keyup', 'paste', 'drop'].forEach(type => document.addEventListener(type, (e) => {
      if (pageLocked && e.isTrusted && !(e.target.closest && e.target.closest('.demo-panel'))) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true));
  }

  async function runTour() {
    const host = document.createElement('div');
    host.id = 'demo-root';
    host.innerHTML = panelHtml();
    document.body.appendChild(host);
    document.body.classList.add('is-demo');
    lockPage();
    const pauseBtn = $('#demo-pause');
    pauseBtn.addEventListener('click', () => {
      paused = !paused;
      pauseBtn.textContent = paused ? 'Continuar' : 'Pausar';
      if (!paused) { resumeWaiters.splice(0).forEach(r => r()); }
    });

    for (let i = 0; i < STEPS.length; i++) {
      const s = STEPS[i];
      $('#demo-count').textContent = `${i + 1} de ${STEPS.length}`;
      $('#demo-title').textContent = s.t;
      $('#demo-text').textContent = s.d;
      $('#demo-bar').style.width = `${((i + 1) / STEPS.length) * 100}%`;
      doing('');
      try {
        await s.run();
        await sleep(s.dwell ?? 3500);
      } catch (e) {
        if (stopped) return;
        console.warn('[demo] paso omitido:', s.t, e && e.message);
      }
      if (s.final) {
        pauseBtn.classList.add('hidden');
        // Terminado: se libera la página para que pueda seguir explorando.
        $('#demo-shield')?.remove();
        pageLocked = false;
      }
    }
  }

  window.addEventListener('load', () => {
    // Espera a que se retire la pantalla de carga (si la hubo) y a que el
    // esquema real esté listo antes de empezar a manejar la interfaz.
    const ready = () => !document.getElementById('d-boot') && document.getElementById('wiz-texto-input');
    const t0 = Date.now();
    (function tick() {
      if (ready() || Date.now() - t0 > 30000) { (typeof schemaReady !== 'undefined' ? schemaReady : Promise.resolve()).finally(() => setTimeout(runTour, 500)); return; }
      setTimeout(tick, 120);
    })();
  });
})();
