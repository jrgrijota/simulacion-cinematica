// ═══════════════════════════════════════════════════════════════════
//  ESCENA DE CINEMÁTICA: «GRÁFICAS DEL MOVIMIENTO» (plantilla v1.1)
//  Común: js/escena-comun.js, js/arranque-comun.js, js/dibujo-comun.js, js/retos-comun.js.
//  Física: js/movimiento.js (sin cambios). «Copia la gráfica»: js/copia.js.
//  Dibujos del boceto aprobado: js/dibujo.js. ★ Retos: js/retos.js.
//
//  Retícula «escena grande» (la de Caída libre, aprobada por Juanra el
//  1-12-2026): tarjeta de la escena de 880 × 680 a la izquierda (calle de
//  540 arriba y mandos debajo) y columna de 434 a la derecha con el panel de
//  estado y las tres gráficas, siempre visibles y con escalas fijas de 0 a 20 s.
//  Móvil: una columna de 370 (escena → mandos → panel → gráficas).
// ═══════════════════════════════════════════════════════════════════
let CV_W = 1330, CV_H = 680;       // usados por arranque-comun.js
let ESC_MOVIL = null;
let LAY = null;

const S = {
    modo: 'explorar',               // explorar | copia | mano
    tipo: 'mrua',                   // mru | mrua (en «Copia», el nivel)
    movil: 'coche',
    ejemplo: 'semaforo',
    escenario: 'semaforo',          // lo que hay en la acera de enfrente: semaforo | banco | quiosco | calle
    linea: 32,                      // línea de detención del semáforo (m)
    para: true,
    mov: null, prev: null,
    t: 0, estado: 'listo',          // listo | marcha | pausa | fin
    ritmo: 1,
    vista: { vectores: true, marcas: true, pendiente: true, area: false, anterior: true, pausar: true },
    clave: null,                    // momento clave en el que está (se para o da la vuelta)
    sello: null, tSello: -1e9,
    tag: '', tagT0: 0,
    copia: { n: 3, x0: 0, v0: 0, tramos: [{ dur: 20, val: 0 }], comprobando: false, res: null, intentos: {}, pista: false, solucion: {} },
    mano: { seguir: 0, grabando: false, terminado: false, x: 0, xf: 0, dentro: 0, arrastre: false, objetivo: null },
    objetivo: null,                 // movimiento del reto («Copia la gráfica»)
    dirMovil: 1,
    graf: [], arrastre: false,
    zoom: null,                     // gráfica ampliada: 'gx' | 'gv' | 'ga' | null
};

// Ejemplos de Explorar. El de «vuelve» es una persona (v₀ = 3 m/s, a = −0,5 m/s²):
// un coche que «avanza frenando y vuelve» acabaría a más de 30 km/h marcha atrás.
const EJEMPLOS = {
    paseo:    { txt: 'Persona que pasea (1,5 m/s)', tipo: 'mru', x0: 0, v: 1.5, movil: 'persona', esc: 'banco' },
    corre:    { txt: 'Persona que corre (4 m/s)', tipo: 'mru', x0: 0, v: 4, movil: 'persona', esc: 'banco' },
    calle:    { txt: 'Coche por una calle (8,5 m/s ≈ 30 km/h)', tipo: 'mru', x0: -20, v: 8.5, movil: 'coche', esc: 'calle' },
    vuelve:   { txt: 'Persona que vuelve hacia el origen', tipo: 'mru', x0: 60, v: -2, movil: 'persona', esc: 'banco' },
    marcha:   { txt: 'Coche que da marcha atrás (−2 m/s)', tipo: 'mru', x0: 50, v: -2, movil: 'coche', esc: 'calle' },
    arranca:  { txt: 'Coche que arranca despacio', tipo: 'mrua', x0: -20, v: 0, a: 0.5, para: false, movil: 'coche', esc: 'calle' },
    semaforo: { txt: 'Frena en el semáforo', tipo: 'mrua', x0: 0, v: 10, a: -2, para: true, movil: 'coche', esc: 'semaforo' },
    gira:     { txt: 'Frena y vuelve', tipo: 'mrua', x0: 0, v: 3, a: -0.5, para: false, movil: 'persona', esc: 'banco' },
};

// Colores de cada tema para lo que rodea a la escena (texto del panel, curvas en el papel)
const TEMA_PROPIO = {
    pizarra:   { X: '#c99bff', V: '#5ee89a', A: '#ff7d8a', cam: '#ffd84a', mut: '#b5d3ec', linea: '#2d6996', panelBg: '#15395a',
                 gX: '#7a3fd0', gV: '#178a55', gA: '#c43a52', ejePapel: '#6f8aa1', cursor: '#0a7fb0', tagNeutro: '#9fc4e0', tang: '#8a6a00', obj: '#24323f' },
    dia:       { X: '#7c3aed', V: '#0f7a46', A: '#c2364a', cam: '#92400e', mut: '#3f5f7a', linea: '#a9c6de', panelBg: '#f7fbff',
                 gX: '#7a3fd0', gV: '#178a55', gA: '#c43a52', ejePapel: '#6f8aa1', cursor: '#0369a1', tagNeutro: '#9fc4e0', tang: '#8a6a00', obj: '#24323f' },
    marca:     { X: '#7c3aed', V: '#047857', A: '#e11d48', cam: '#6d28d9', mut: '#475569', linea: '#cbd5e1', panelBg: '#ffffff',
                 gX: '#7c3aed', gV: '#047857', gA: '#be123c', ejePapel: '#94a3b8', cursor: '#0369a1', tagNeutro: '#cbd5e1', tang: '#8a6a00', obj: '#1e293b' },
    contraste: { X: '#d9a8ff', V: '#00ff88', A: '#ff7777', cam: '#ffff00', mut: '#dddddd', linea: '#ffff00', panelBg: '#000000',
                 gX: '#d9a8ff', gV: '#00ff88', gA: '#ff7777', ejePapel: '#ffffff', cursor: '#00ffff', tagNeutro: '#ffffff', tang: '#ffff00', obj: '#ffffff' },
};
const VERDE_TAG = '#5ee89a';

// ═════════ RETÍCULA ═════════
function calcularEscena() {
    const movil = esMovil(), cambia = movil !== ESC_MOVIL;
    ESC_MOVIL = movil;
    const antesH = CV_H;
    LAY = movil ? retMovil() : retEscritorio();
    CV_W = LAY.W; CV_H = LAY.H;
    colocarMandos();
    return cambia || antesH !== CV_H;
}
function retEscritorio() {
    return { W: 1330, H: 680, movil: false, esc: { x: 0, y: 0, w: 880, h: 680 }, mundo: { w: 880, h: 540 },
        mandos: { x: 0, y: 540, w: 880, h: 140 }, panel: { x: 896, y: 0, w: 434, h: 250 }, graf: { x: 896, y: 266, w: 434, h: 414 } };
}
let ALTO_MANDOS_M = 0;   // alto medido de los mandos en el móvil (unidades del lienzo)
function retMovil() {
    const HE = 300;
    const base = S.modo === 'copia' ? 330 : S.modo === 'mano' ? 200 : S.tipo === 'mru' ? 190 : 236;
    const hM = Math.max(base, ALTO_MANDOS_M ? ALTO_MANDOS_M + 28 : 0), hP = 232, hG = 560;
    const y1 = HE + 14, y2 = y1 + hM + 16, y3 = y2 + hP + 16;
    return { W: 370, H: y3 + hG + 6, movil: true, esc: { x: 0, y: 0, w: 370, h: HE }, mundo: { w: 370, h: HE },
        mandos: { x: 0, y: y1, w: 370, h: hM }, panel: { x: 0, y: y2, w: 370, h: hP }, graf: { x: 0, y: y3, w: 370, h: hG } };
}
function colocarMandos() {
    if (!LAY) return;
    const m = LAY.movil, M = LAY.mandos, G = LAY.graf;
    if (m) colocarSobreLienzo($('mandos'), { x: M.x + 18, y: M.y + 14, w: M.w - 36 }, CV_W, CV_H);
    else colocarSobreLienzo($('mandos'), { x: 24, y: M.y + 14, w: M.w - 48 }, CV_W, CV_H);
    colocarSobreLienzo($('instante'), m ? { x: G.x + 120, y: G.y + 12, w: G.w - 134 } : { x: G.x + 150, y: G.y + 12, w: G.w - 168 }, CV_W, CV_H);
    colocarZoom();
}
// En el móvil, la tarjeta de los mandos crece si el HTML no cabe
function ajustarAltoMandos() {
    if (!LAY || !LAY.movil) return;
    const u = parseFloat(getComputedStyle($('escena')).getPropertyValue('--u')) || 1;
    const alto = $('mandos').offsetHeight / u;
    if (Math.abs(alto - ALTO_MANDOS_M) > 2) { ALTO_MANDOS_M = alto; rehacerComposicion(); }
}

// ═════════ VISTA DE LA CALLE ═════════
function vista() {
    const m = LAY.movil, W = LAY.mundo.w, H = LAY.mundo.h, k = m ? 0.62 : 1, pad = m ? 18 : 44;
    const PX = (W - 2 * pad) / (PISTA.max - PISTA.min);
    return { W, H, m, k, pad, PX, X: (x) => pad + (x - PISTA.min) * PX,
        yF: H - 240 * k, yR: H - 222 * k, yL: H - 168 * k, yW: H - 120 * k, yRb: H - 110 * k, yT: H - 90 * k, th: 17 * k };
}
// Lo que hay en la acera de enfrente: farolas y árboles siempre; semáforo, banco o quiosco según el ejemplo o el reto
function extrasFondo(V) {
    const X = V.X, y = V.yF + 10 * V.k, m = V.m, l = [];
    if (m) { l.push(() => farola(X(-14), y), () => farola(X(70), y), () => arbol(X(86), y, 40)); }
    else l.push(() => farola(X(-14), y), () => farola(X(58), y), () => farola(X(92), y), () => arbol(X(8), y, 58), () => arbol(X(72), y, 64), () => arbol(X(84), y, 50));
    if (S.escenario === 'semaforo') l.push(() => semaforo(X(S.linea + 1.5), y, 0));
    if (S.escenario === 'banco') l.push(() => banco(X(20), y + 2));
    if (S.escenario === 'quiosco') { l.push(() => kiosco(X(30), y)); if (!m) l.push(() => banco(X(50), y) , () => arbol(X(46), y, 60), () => arbol(X(55), y, 70)); }
    return l;
}

// ═════════ FONDO EN CACHÉ (lo que no se mueve) ═════════
let FONDO = { clave: '', cv: null };
function pintarFondo(V) {
    const { W, H, k, m, X } = V;
    forma(R(0, 0, W, H), { f: 'g:cielo', bb: [0, 0, W, H] });
    nubeCielo(W * 0.47, V.yF * 0.42, 0.85 * k); nubeCielo(W * 0.12, V.yF * 0.28, 0.5 * k); nubeCielo(W * 0.72, V.yF * 0.7, 0.55 * k);
    ciudad(-20, W + 20, V.yF - 150 * k);
    fachadas(W, V.yF, k);
    // acera de enfrente
    forma(R(0, V.yF, W, V.yR - V.yF), { f: 'g:aceraF', bb: [0, V.yF, W, V.yR - V.yF] });
    forma(`M0 ${V.yF}H${W}`, { s: INK, sw: 2 });
    extrasFondo(V).forEach(f => f());
    // calzada
    forma(R(0, V.yR, W, V.yRb - V.yR), { f: 'g:asfalto', bb: [0, V.yR, W, V.yRb - V.yR] });
    forma(`M0 ${V.yR}H${W}`, { s: INK, sw: 2.5 });
    let g = '';
    for (let i = 0; i < 60; i++) { const r = (1 + (i % 3) * 0.5) * k; g += E((i * 131) % W, V.yR + 6 + ((i * 47) % ((V.yRb - V.yR) - 10)), r, r); }
    forma(g, { f: '#6c7a87', op: 0.45 });
    let rayas = '';
    for (let x = -10; x < W; x += 46 * k) rayas += R(x, V.yL - 2 * k, 26 * k, 4 * k, 2 * k);
    forma(rayas, { f: '#e9eef2', op: 0.8 });
    if (S.escenario === 'semaforo') forma(R(X(S.linea), V.yL + 4 * k, 6 * k, V.yRb - V.yL - 6 * k), { f: '#f4f8fb', op: 0.9 });
    // bordillo y acera de este lado, con la cinta métrica (eje x)
    forma(R(0, V.yRb, W, 10 * k), { f: 'g:bordillo', bb: [0, V.yRb, W, 10 * k] });
    forma(`M0 ${V.yRb}H${W}`, { s: INK, sw: 2.5 });
    forma(R(0, V.yRb + 10 * k, W, H), { f: 'g:acera', bb: [0, V.yRb + 10 * k, W, H - V.yRb] });
    forma(`M0 ${V.yRb + 10 * k}H${W}`, { s: INK, sw: 1.6 });
    let j = '';
    for (let x = 30; x < W; x += 60 * k) j += `M${x} ${V.yRb + 12 * k}V${H}`;
    forma(j, { s: '#958b7c', sw: 1, op: 0.6 });
    cinta(X, PISTA.min, PISTA.max, V.yT, V.th, k, m ? 20 : 0);
    const fsA = 12 * Math.max(k, 0.85);
    T(X(0), H - 8 * k, i18n.t('origen'), { fs: fsA, w: 600, a: 'middle', c: CF.acera, sys: true });
    flecha(W - (m ? 70 : 96) * k, H - 14 * k, W - 18 * k, H - 14 * k, CF.acera, 2.4, 9);
    T(W - (m ? 76 : 102) * k, H - 9.5 * k, i18n.t('sentido +'), { fs: fsA, w: 700, a: 'end', c: CF.acera, sys: true });
}
function dibujarFondo(V) {
    const pd = pixelDensity(), clave = [V.W, V.H, S.escenario, S.linea, pd, i18n.lang || ''].join('|');
    if (FONDO.clave !== clave) {
        const cv = FONDO.cv || document.createElement('canvas');
        cv.width = Math.ceil(V.W * pd); cv.height = Math.ceil(V.H * pd);
        const ctx = cv.getContext('2d');
        ctx.setTransform(pd, 0, 0, pd, 0, 0);
        ctx.clearRect(0, 0, V.W, V.H);
        CTX_FUERA = ctx;
        try { pintarFondo(V); } finally { CTX_FUERA = null; }
        FONDO = { clave, cv };
    }
    drawingContext.drawImage(FONDO.cv, 0, 0, V.W, V.H);
}

// ═════════ LO QUE SE MUEVE ═════════
function estadoEn(t) {
    const mv = S.mov;
    if (!mv) return { x: 0, v: 0, a: 0 };
    const e = mv.at(Math.min(t, mv.T));
    return { x: e.x, v: Math.abs(e.v) < 1e-9 ? 0 : e.v, a: e.a };
}
function textoRotulo(m) {
    const esc = i18n.t(S.movil === 'coche' ? 'coche más grande que a escala' : 'persona más grande que a escala');
    if (m) return esc;
    if (S.modo === 'copia') {
        const n = S.copia.n;
        return n ? `${i18n.t('Reto {n}', { n })} · ${i18n.t(RETOS[n - 1].nombre).toLowerCase()} · ${i18n.t('marcas: dónde estabas cada segundo')}`
            : `${i18n.t('Movimiento libre')} · ${i18n.t('marcas: dónde estaba cada segundo')}`;
    }
    if (S.modo === 'mano') return `${i18n.t('Arrastra el móvil por la calle')} · ▼ ${i18n.t('dónde estaba cada segundo')} · ${esc}`;
    return `${i18n.t('La cinta es el eje x')} · ▼ ${i18n.t('dónde estaba cada segundo')} · ${esc}`;
}
function dibujarMundo() {
    const V = vista(), { W, H, k, m, X } = V;
    const clip = m ? R(0, 0, W, H, 22) : `M0 24A24 24 0 0 1 24 0H${W - 24}A24 24 0 0 1 ${W} 24V${H}H0Z`;
    recortar(clip, () => {
        dibujarFondo(V);
        const mv = S.mov, t = S.t;
        if (!mv) return;
        const e = estadoEn(t);
        // marcas ▼ cada segundo en la cinta (ticómetro)
        if (S.vista.marcas) {
            let ultimo = -1e9;
            const fs = 11.5 * Math.max(k, 0.9), n = Math.floor(Math.min(t, mv.T) + 1e-9);
            const xs = [];
            for (let s = 0; s <= n; s++) xs.push(X(mv.at(s).x));
            xs.forEach((xx, s) => {
                marcaCinta(xx, V.yT, k);
                if (Math.abs(xx - ultimo) >= 24 * k) { T(xx, V.yT + V.th + 15 * k, `${s} s`, { fs, w: 700, a: 'middle', c: CF.acera, sys: true }); ultimo = xx; }
            });
            // marcas amontonadas: el móvil ha estado parado varios segundos
            const parada = tramoParado(xs);
            if (parada && !m) chip(parada.x - 70, V.yT + V.th + 38 * k, i18n.t(S.movil === 'persona' ? 'del segundo {a} al {b}, parada' : 'del segundo {a} al {b}, parado', { a: parada.a, b: parada.b }), CF.acera, 12.5, true);
            S._parada = parada;
        }
        // el móvil
        const cx = X(e.x);
        if (Math.abs(e.v) > 0.05) S.dirMovil = Math.sign(e.v);
        if (S.movil === 'persona') {
            const quieta = Math.abs(e.v) < 0.05 && !(S.modo === 'mano' && S.mano.arrastre);
            const fase = Math.floor(Math.abs(e.x) / 0.55) % 2;
            persona(cx, V.yW + 8 * k, 64 * k, S.dirMovil, quieta ? 'quieta' : 'paso', fase);
        } else coche(cx, V.yW, 84 * k);
        // del móvil a la cinta: línea discontinua y su posición
        forma(`M${cx} ${V.yW + (S.movil === 'persona' ? 10 : 2) * k}V${V.yT - 10 * k}`, { s: CF.X, sw: 1.6, dash: [4, 4] });
        const dxChip = S._parada && !m && Math.abs(S._parada.x - cx) < 1 ? 40 : 0;
        chip(Math.max(40, Math.min(W - 40, cx + dxChip)), V.yT + V.th + (dxChip ? 38 : 36) * k, `x = ${n1(e.x)} m`, CF.X, 13.5 * Math.max(k, 0.85));
        // flechas encima del móvil
        const enClave = S.clave && Math.abs(S.clave.t - t) < 1e-3;
        if (S.vista.vectores) {
            const yv = V.yR + 36 * k, KV = m ? 5 : 7, KA = m ? 16 : 40;
            const lim = (d, L) => Math.max(-L, Math.min(L, d));
            if (Math.abs(e.v) > 0.05) vectorH(cx, yv, lim(e.v * KV, m ? 90 : 170), CF.V, 'v');
            else if (e.a && Math.abs(e.a) > 0.01) chip(cx + 70 * k, V.yW - 44 * k, 'v = 0', CF.V, 14);
            if (e.a != null && Math.abs(e.a) > 0.01) vectorH(cx, yv - 22 * k, lim(e.a * KA, m ? 70 : 150), CF.A, 'a');
        }
        if (enClave && S.clave.tipo === 'cambia') anillo(cx, V.yW - (S.movil === 'persona' ? 30 : 18) * k, (S.movil === 'persona' ? 42 : 52) * k);
        // rótulo, cronómetro y velocímetro
        {   // el rótulo no se mete bajo el velocímetro: si no cabe, pierde su última parte
            const fsR = 13.5 * Math.max(k, 0.85), wMax = (m ? W - 90 : W - 260) - 14 * k - 22;
            let tR = textoRotulo(m);
            while (anchoT(tR, { fs: fsR, sys: true }) > wMax && tR.includes(' · ')) tR = tR.slice(0, tR.lastIndexOf(' · '));
            rotuloEsc(14 * k, 14 * k, tR, fsR);
        }
        const cs = m ? 0.6 : 1;
        cronometro(W - cs * 112 - (m ? 10 : 16), m ? 12 : 16, fx(Math.min(t, mv.T), 2) + ' s', cs);
        if (!m && S.modo !== 'copia') velocimetro(W - 112 - 16 - 62, 56, 44, Math.abs(e.v) * 3.6, maxVelocimetro(), i18n.t('rapidez'));
        if (S.modo === 'mano' && S.mano.objetivo && S.mano.grabando) {
            const xo = X(S.mano.objetivo.at(Math.min(t, 20)).x);
            forma(R(xo - FRANJA * V.PX, V.yT - 3, 2 * FRANJA * V.PX, V.th + 6, 4), { s: '#ffffff', sw: 2, dash: [5, 4], op: 0.9 });
        }
        dibujarSello(V);
    });
}
// Si el móvil se queda parado 3 s o más, sus marcas se amontonan: se dice con un rótulo
function tramoParado(xs) {
    for (let i = 0; i < xs.length - 2; i++) {
        let j = i;
        while (j + 1 < xs.length && Math.abs(xs[j + 1] - xs[i]) < 0.5) j++;
        if (j - i >= 2) return { a: i, b: j, x: xs[i] };
        i = j;
    }
    return null;
}
function maxVelocimetro() {
    const mv = S.mov;
    let vm = 0;
    if (mv && mv.m) mv.m.v.forEach(v => { vm = Math.max(vm, Math.abs(v)); });
    const kmh = vm * 3.6;
    return [20, 40, 60, 80, 120].find(x => x >= kmh - 1e-6) || 120;
}
function dibujarSello(V) {
    if (!S.sello) return;
    const dt = millis() - S.tSello, fijo = S.estado === 'pausa' && S.clave && Math.abs(S.clave.t - S.t) < 1e-3 && S.sello.clave;
    if (dt > 4600 && !fijo && !(S.sello.fin && S.estado === 'fin')) return;
    const m = V.m, w = m ? 250 : 316;
    const x = m ? (V.W - w) / 2 : S.sello.x, y = m ? 62 : 150;
    const op = fijo || (S.sello.fin && S.estado === 'fin') ? 1 : dt > 4200 ? (4600 - dt) / 400 : 1;
    grupo({ op }, () => selloEsc(x, y, S.sello.t, S.sello.sub, m, S.tSello));
}

// ═════════ PANEL DE ESTADO ═════════
const esPersona = () => S.movil === 'persona';
function estadoPanel() {
    const COLN = THEME.tagNeutro, CAM = THEME.cam;
    const mv = S.mov;
    if (!mv) return { tag: '', col: COLN, tag2: '', msg: '' };
    if (S.modo === 'copia') return estadoCopia();
    if (S.modo === 'mano') return estadoMano();
    const e = estadoEn(S.t), tipo2 = S.tipo === 'mru' ? 'MRU' : 'MRUA';
    const r = (tag, col, tag2, msg) => ({ tag, col, tag2, msg });
    const ev = S.clave && Math.abs(S.clave.t - S.t) < 0.25 ? S.clave : null;
    if (ev && ev.tipo === 'cambia') {
        const a = n1(e.a, 1);
        return r(i18n.t('SE PARA UN INSTANTE'), CAM, i18n.t(S.estado === 'pausa' ? 'pausa en el momento clave' : 'momento clave'),
            i18n.t('v = 0 solo un instante: la aceleración ({a} m/s²) sigue ahí y hace que vuelva hacia atrás.', { a }));
    }
    if (ev && ev.tipo === 'para') {
        return r(i18n.t('SE PARA'), CAM, i18n.t(S.estado === 'pausa' ? 'pausa en el momento clave' : 'momento clave'),
            S.para && S.tipo === 'mrua' ? i18n.t('Llega a v = 0 y se queda parado: desde aquí, a = 0. Así frena un coche de verdad: no da marcha atrás.')
                : i18n.t('Llega a v = 0 y se queda parado: la x‑t se vuelve horizontal.'));
    }
    if (S.estado === 'listo') {
        const msg = S.tipo === 'mru' ? i18n.t('Pulsa ▶ (o la barra espaciadora) y mira las marcas de la cinta: en el MRU quedan igual de separadas.')
            : i18n.t('Pulsa ▶ (o la barra espaciadora). En el MRUA las marcas de la cinta se separan o se juntan: la velocidad cambia lo mismo cada segundo.');
        return r(i18n.t('LISTO'), COLN, tipo2, msg);
    }
    if (S.estado === 'fin') {
        if (mv.fin === 'borde') return r(i18n.t('FIN DE LA CINTA'), COLN, tipo2, i18n.t('Ha llegado al final de la cinta en t = {t} s. Las gráficas acaban ahí.', { t: fx(mv.T, 1) }));
        const s = mv.dist(mv.T), dx = e.x - mv.xIni;
        if (Math.abs(s - Math.abs(dx)) > 0.05) return r(i18n.t('FIN'), COLN, tipo2, i18n.t('Ha recorrido {s} m, pero su desplazamiento es Δx = {dx} m: ha cambiado de sentido. La distancia cuenta todos los metros; Δx solo mira dónde acaba.', { s: fx(s, 1), dx: n1(dx) }));
        return r(i18n.t('FIN'), COLN, tipo2, i18n.t('Recorrido y desplazamiento coinciden ({s} m): no ha cambiado de sentido.', { s: fx(Math.abs(dx), 1) }));
    }
    const v = e.v, a = e.a || 0, rv = fx(Math.abs(v), 1), ra = fx(Math.abs(a), 1);
    if (Math.abs(v) < 0.05 && Math.abs(a) < 0.01) return r(i18n.t('PARADO'), COLN, tipo2, i18n.t('v = 0 y a = 0: la x‑t es una línea horizontal. Estar parado también es un movimiento que se dibuja.'));
    if (Math.abs(a) < 0.01) {
        if (v > 0) return r(i18n.t('AVANZA'), VERDE_TAG, i18n.t('MRU · v constante, a = 0'), i18n.t('Recorre {v} m en cada segundo: las marcas de la cinta quedan igual de separadas y la x‑t es una recta.', { v: rv }));
        return r(i18n.t('VUELVE'), VERDE_TAG, i18n.t('MRU · v negativa y constante'), i18n.t('Va hacia −x a {v} m/s: cada segundo, x baja {v} m. Velocidad negativa no quiere decir que frene: solo dice el sentido.', { v: rv }));
    }
    if (Math.abs(v) < 0.05) return r(i18n.t('ARRANCA'), VERDE_TAG, i18n.t('MRUA · parte del reposo'), i18n.t('Sale del reposo: cada segundo gana {a} m/s de rapidez. Las marcas de la cinta se van separando.', { a: ra }));
    if (v * a > 0) {
        const msg = v > 0 ? i18n.t('Cada segundo gana {a} m/s de rapidez: las marcas de la cinta se van separando.', { a: ra })
            : i18n.t('Va hacia −x cada vez más deprisa: v y a son negativas. Aceleración negativa no siempre es frenar.');
        return r(i18n.t('ACELERA'), A_TAG(), i18n.t('MRUA · v y a en el mismo sentido'), msg);
    }
    const msg = v > 0 ? i18n.t('Cada segundo pierde {a} m/s de rapidez: las marcas de la cinta se van juntando.', { a: ra })
        : i18n.t('Va hacia −x y cada vez más despacio: v es negativa y a, positiva. Frena aunque su aceleración sea positiva.');
    return r(i18n.t('FRENA'), THEME.A, i18n.t('MRUA · v y a en sentidos contrarios'), msg);
}
const A_TAG = () => THEME.cam;
function estadoCopia() {
    const c = S.copia, n = c.n, COLN = THEME.tagNeutro, CAM = THEME.cam;
    const r = (tag, col, tag2, msg) => ({ tag, col, tag2, msg });
    if (!n) return r(i18n.t('LIBRE'), COLN, i18n.t(S.tipo === 'mru' ? 'MRU por tramos' : 'MRUA por tramos'),
        i18n.t('Construye un movimiento por tramos y míralo en las gráficas. Sirve para preparar ejemplos de clase.'));
    const reto = RETOS[n - 1], nivel = i18n.t(reto.tipo === 'mru' ? 'MRU por tramos' : 'MRUA por tramos');
    const tag2 = i18n.t('reto {n} de 10 · {nivel}', { n, nivel });
    const intentos = c.intentos[n] || 0;
    if (c.res && S.estado === 'fin') {
        if (c.res.ok) {
            const extra = c.solucion[n] ? i18n.t('Esta vez con la solución: prueba otro reto sin ella.') : intentos <= 1 ? i18n.t('¡A la primera!') : i18n.t('Conseguido en {n} intentos.', { n: intentos });
            return r(i18n.t('¡CLAVADA!'), CAM, tag2, `${c.res.msg} ${extra}`);
        }
        return r(i18n.t('TODAVÍA NO'), THEME.A, tag2, c.res.msg);
    }
    if (c.comprobando && S.estado !== 'listo') return r(i18n.t('COMPROBANDO'), COLN, tag2, i18n.t('Mira cómo se mueve y cómo se dibuja tu gráfica encima de la del reto.'));
    if (c.pista) return r(i18n.t('PISTA'), CAM, tag2, i18n.t(reto.pista));
    const obj = i18n.t(reto.objetivo === 'x' ? 'Copia la gráfica x‑t.' : 'Copia la gráfica v‑t.');
    return r(i18n.t('RETO {n}', { n }), COLN, tag2, `${i18n.t(reto.historia)}${reto.dato ? ' ' + i18n.t(reto.dato) : ''} ${obj}`);
}
function estadoMano() {
    const h = S.mano, COLN = THEME.tagNeutro, r = (tag, col, tag2, msg) => ({ tag, col, tag2, msg });
    const tag2 = h.objetivo ? i18n.t('sigue la gráfica de puntos') : i18n.t('muévete libre');
    if (h.terminado) {
        const p = Math.round(100 * h.dentro / T_MAX);
        return r(i18n.t('FIN'), COLN, tag2, h.objetivo ? i18n.t('Has estado dentro de la franja el {p} % del tiempo. Pulsa «Grabar» para intentarlo otra vez.', { p }) : i18n.t('Fin de la grabación: 20 s. Pulsa «Grabar» para otra.'));
    }
    if (!h.grabando) return r(i18n.t('MUÉVELO TÚ'), COLN, tag2, h.objetivo ? i18n.t('Arrastra el móvil para que tu punto de la x‑t se quede dentro de la franja. Empieza a grabar en cuanto lo muevas.')
        : i18n.t('Arrastra el móvil por la calle: tienes 20 s. Empieza a grabar en cuanto lo muevas.'));
    const v = estadoEn(S.t).v;
    if (Math.abs(v) < 0.2) return r(i18n.t('GRABANDO'), THEME.A, tag2, i18n.t('Quieto: la x‑t se queda horizontal y v = 0.'));
    if (v > 0) return r(i18n.t('GRABANDO'), THEME.A, tag2, i18n.t('Hacia +x a {v} m/s: la x‑t sube. Cuanto más deprisa, más inclinada.', { v: fx(v, 1) }));
    return r(i18n.t('GRABANDO'), THEME.A, tag2, i18n.t('Hacia −x a {v} m/s: la x‑t baja y v es negativa.', { v: fx(-v, 1) }));
}
function dibujarPanel() {
    const Pn = LAY.panel, m = LAY.movil, x = Pn.x, y = Pn.y, w = Pn.w, px = x + 24, iw = w - 48;
    card(x, y, w, Pn.h, m ? 22 : 24, THEME.panelBg);
    const st = estadoPanel();
    if (st.tag !== S.tag) { S.tag = st.tag; S.tagT0 = millis(); }
    if (st.tag) anunciar({ tag: st.tag + '|' + st.msg.slice(0, 30), txt: st.tag + '. ' + st.msg });
    const fsT = m ? 15 : 16;
    const tw = anchoT(st.tag, { fs: fsT, w: 700 }) + (m ? 30 : 34), th = m ? 32 : 34;
    grupo({ x: px + tw / 2, y: y + (m ? 32 : 36), s: salto(S.tagT0) }, () => {
        if (THEME.fun) forma(R(-tw / 2 + 3, -th / 2 + 3, tw, th, th / 2), { f: INK });
        forma(R(-tw / 2, -th / 2, tw, th, th / 2), { f: st.col, s: INK, sw: 2.5 });
        TL(0, fsT * 0.36, st.tag, { fs: fsT, w: 700, a: 'middle', c: INK, ls: 0.6 });
    });
    if (st.tag2) T(px + tw + (m ? 12 : 14), y + (m ? 38 : 42), st.tag2, { fs: caber(st.tag2, iw - tw - 14, { fs: m ? 13 : 14, w: 600, sys: true }), w: 600, c: THEME.mut, sys: true });
    // mensaje didáctico (hasta 3 líneas)
    let fs = m ? 16.5 : 18, lin;
    do { lin = partir(st.msg, iw, { fs, w: 500 }); if (lin.length > 3) fs -= 0.5; } while (lin.length > 3 && fs > 12);
    const my = m ? 78 : 86, lead = fs * 1.38;
    lin.forEach((t, i) => T(px, y + my + i * lead, t, { fs, w: 500 }));
    const ly = y + my + Math.max(2, lin.length) * lead - (m ? 4 : 8) + (lin.length > 2 ? 0 : 0);
    const lyF = Math.min(ly, y + Pn.h - (m ? 98 : 104));
    forma(`M${px} ${lyF}H${x + w - 24}`, { s: THEME.linea, sw: 1.4 });
    datosPanel(px, lyF, iw, m);
}
function datosPanel(px, ly, w, m) {
    const mv = S.mov;
    if (!mv) return;
    const e = estadoEn(S.t), z = (v) => Math.abs(v) < 0.005 ? 0 : v;
    const tt = Math.min(S.t, mv.T);
    const items = [
        ['t', fx(tt, 2) + ' s', THEME.text],
        ['x', n1(z(e.x)) + ' m', THEME.X],
        ['v', n1(z(e.v)) + ' m/s', THEME.V, fx(Math.abs(e.v) * 3.6, 0) + ' km/h'],
    ];
    if (S.modo === 'copia') items.push([i18n.t('tramos'), String(S.copia.tramos.length), THEME.mut]);
    else if (S.modo === 'mano') items.push(S.mano.objetivo ? [i18n.t('en la franja'), Math.round(100 * S.mano.dentro / T_MAX) + ' %', THEME.mut] : ['a', '—', THEME.A]);
    else items.push(['a', n1(z(e.a || 0)) + ' m/s²', THEME.A]);
    items.push([i18n.t('recorrido'), fx(mv.dist(tt), 1) + ' m', THEME.mut], ['Δx', n1(z(e.x - mv.xIni)) + ' m', THEME.mut]);
    const cw = w / 3;
    items.forEach(([sym, val, col, sub], i) => {
        const cx = px + cw * (i % 3), yy = ly + (m ? 25 : 27) + Math.floor(i / 3) * (m ? 42 : 44);
        T(cx, yy, sym, { fs: m ? 14.5 : 15, w: 700, c: col });
        const fsV = caber(val, cw - 6, { fs: m ? 16 : 16.5, w: 700 });
        T(cx, yy + 20, val, { fs: fsV, w: 700 });
        if (sub && !m) T(cx + anchoT(val, { fs: fsV, w: 700 }) + 8, yy + 20, sub, { fs: 12.5, c: THEME.mut, sys: true });
    });
}

// ═════════ GRÁFICAS (siempre visibles, en papel, escalas fijas) ═════════
const BASE_G = {
    gx: { tit: 'Posición x (m)', sub: 'x‑t · la pendiente es la velocidad', ud: 'x (m)', u: 'm', k: 'x', y0: -20, y1: 100, dy: 20, ly: [-20, 0, 100] },
    gv: { tit: 'Velocidad v (m/s)', sub: 'v‑t · el área es el desplazamiento', ud: 'v (m/s)', u: 'm/s', k: 'v', y0: -10, y1: 10, dy: 5, ly: [-10, 0, 10] },
    ga: { tit: 'Aceleración a (m/s²)', sub: 'a‑t', ud: 'a (m/s²)', u: 'm/s²', k: 'a', y0: -3, y1: 3, dy: 1, ly: [-3, 0, 3] },
};
function ejeV(movs) {
    let vm = 0;
    movs.forEach(mv => { if (mv && mv.m) mv.m.v.forEach(v => { vm = Math.max(vm, Math.abs(v)); }); });
    if (vm <= 10.01) return { y0: -10, y1: 10, dy: 5, ly: [-10, 0, 10] };
    const L = Math.ceil(vm / 10) * 10;
    return { y0: -L, y1: L, dy: 10, ly: [-L, 0, L] };
}
function confGraficas() {
    const mv = S.mov, obj = S.modo === 'copia' ? S.objetivo : S.modo === 'mano' ? S.mano.objetivo : null;
    const g = {};
    ['gx', 'gv', 'ga'].forEach(k => { g[k] = Object.assign({}, BASE_G[k], { tit: i18n.t(BASE_G[k].tit), sub: i18n.t(BASE_G[k].sub), series: [], chips: [] }); });
    Object.assign(g.gv, ejeV([mv, obj, S.prev && S.vista.anterior ? S.prev.mov : null]));
    const col = { gx: THEME.gX, gv: THEME.gV, ga: THEME.gA };
    // el movimiento anterior, en gris
    if (S.modo === 'explorar' && S.prev && S.vista.anterior) {
        ['gx', 'gv'].forEach(k => g[k].series.push({ mv: S.prev.mov, k: g[k].k, tipo: 'gris', t1: S.prev.mov.T }));
        const pm = S.prev.mov, tc = Math.min(13, pm.T * 0.65), xe = pm.at(tc).x;
        g.gx.chips.push({ t: tc, v: xe, lab: `${i18n.t('antes')}: ${S.prev.etiqueta}`, col: '#5f7385', dy: xe > 70 ? 14 : -14 });
    }
    // el objetivo: reto de «Copia» o gráfica que seguir en «Muévelo tú»
    if (obj && S.modo === 'copia' && S.copia.n) {
        const k = RETOS[S.copia.n - 1].objetivo === 'x' ? 'gx' : 'gv';
        g[k].series.push({ mv: obj, k: g[k].k, tipo: 'obj', t1: obj.T });
        g[k].sub = i18n.t('- - - el reto · ── la tuya');
    }
    if (obj && S.modo === 'mano') { g.gx.series.push({ mv: obj, k: 'x', tipo: 'franja', t1: obj.T }); g.gx.sub = i18n.t('mantente dentro de la franja'); }
    if (mv) {
        const resto = S.modo === 'copia';      // en «Copia», tu gráfica completa en claro, para compararla
        ['gx', 'gv', 'ga'].forEach(k => g[k].series.push({ mv, k: g[k].k, tipo: 'tuya', c: col[k], t1: S.t, resto }));
    }
    // a‑t sin gráfica: MRU por tramos y «Muévelo tú»
    if (S.modo === 'mano') g.ga.nota = i18n.t('Sin gráfica a‑t: con la mano la velocidad cambia a tirones y la aceleración salta mucho. Aquí solo se miden x y v, como con un sensor de movimiento.');
    if (S.modo === 'copia' && mv && mv.tipo === 'mru' && S.copia.tramos.length > 1) g.ga.nota = i18n.t('Sin gráfica a‑t: en el MRU por tramos la velocidad cambia de golpe. En la realidad ese cambio dura un poco y la aceleración es enorme.');
    // pendiente de la x‑t en el instante
    const e = estadoEn(S.t);
    const enClave = S.clave && Math.abs(S.clave.t - S.t) < 1e-3;
    if (mv && S.vista.pendiente && S.modo === 'explorar' && S.estado !== 'listo' && S.t < mv.T - 1e-6 && !enClave) g.gx.tang = { t: S.t, v: e.x, m: e.v };
    // área bajo la v‑t
    if (mv && (S.vista.area || (S.modo === 'copia' && S.copia.res && S.copia.res.ok && S.estado === 'fin')) && S.modo !== 'mano') g.gv.area = { mv, t1: Math.min(S.t, mv.T) };
    // momento clave
    const ev = S.clave && Math.abs(S.clave.t - S.t) < 1e-3 ? S.clave : null;
    if (ev && ev.tipo === 'cambia' && mv) {
        g.gx.anillo = { t: ev.t, v: e.x }; g.gx.chips.push({ t: ev.t, v: e.x, lab: i18n.t('cima: v = 0'), col: THEME.gX, dx: 14, dy: e.x > 70 ? 14 : -14, fuerte: true });
        g.gv.anillo = { t: ev.t, v: 0 }; g.gv.chips.push({ t: ev.t, v: 0, lab: 'v = 0', col: THEME.gV, dx: 14, dy: -12, fuerte: true });
        g.ga.chips.push({ t: ev.t, v: e.a, lab: `a = ${n1(e.a, 1)} m/s² ≠ 0`, col: THEME.gA, dx: 14, dy: e.a < 0 ? 14 : -14, fuerte: true });
    }
    return g;
}
function papel(x, y, w, h, o, grande) {
    if (THEME.fun) forma(R(x + 4, y + 5, w, h, grande ? 16 : 14), { f: INK, op: 0.55 });
    forma(R(x, y, w, h, grande ? 16 : 14), { f: THEME.paper, s: THEME.fun ? INK : THEME.paperLine, sw: THEME.fun ? 2.5 : 1.5 });
    const fs = grande ? 19 : 13.5;
    T(x + (grande ? 22 : 14), y + (grande ? 30 : 20), o.tit, { fs, w: 700, c: THEME.paperInk });
    const wt = anchoT(o.tit, { fs, w: 700 });
    if (o.sub) {   // si no cabe legible, se queda con lo que va tras « · »
        const wS = w - wt - (grande ? 110 : 70), oS = { fs: grande ? 15 : 12, w: 500, sys: true };
        let sub = o.sub;
        if (anchoT(sub, Object.assign({}, oS, { fs: 11 })) > wS && sub.includes(' · ')) sub = sub.slice(sub.indexOf(' · ') + 3);
        T(x + (grande ? 22 : 14) + wt + 8, y + (grande ? 30 : 20), sub, { fs: caber(sub, wS, oS), w: 500, c: THEME.fun ? '#4d6b85' : THEME.paperInk, sys: true });
    }
}
// Capa fija de cada gráfica (papel, título, rejilla, ejes y números) en un lienzo en caché.
// Solo se copia tras 3 fotogramas con la misma clave (estado, idioma, tema, tamaño, densidad y fuentes).
const CAPAS_GRAF = {};
function capaGraf(id, clave, x, y, w, h, pinta) {
    const c = CAPAS_GRAF[id] || (CAPAS_GRAF[id] = { clave: '', n: 0, cv: null, ok: false });
    if (c.clave !== clave) { c.clave = clave; c.n = 0; c.ok = false; }
    if (!c.ok && ++c.n >= 3 && !CTX_FUERA) {
        const pd = pixelDensity(), mx = 4, my = 4, W = w + 14, H = h + 14;
        const cv = c.cv || document.createElement('canvas');
        cv.width = Math.ceil(W * pd); cv.height = Math.ceil(H * pd);
        const ctx = cv.getContext('2d');
        ctx.setTransform(pd, 0, 0, pd, 0, 0);
        ctx.clearRect(0, 0, W, H);
        ctx.translate(mx - x, my - y);
        CTX_FUERA = ctx;
        try { pinta(); } finally { CTX_FUERA = null; }
        c.cv = cv; c.ok = true; c.W = W; c.H = H; c.mx = mx; c.my = my;
    }
    if (c.ok) drawingContext.drawImage(c.cv, x - c.mx, y - c.my, c.W, c.H);
    else pinta();
}
function grafica(x, y, w, h, o, gr = {}) {
    const G = !!gr.grande;
    const L = x + (G ? 60 : 40), Rr = x + w - (G ? 24 : 12), Tp = y + (G ? 52 : 32), B = y + h - (G ? 34 : 20);
    const t1 = T_MAX, X = (t) => L + t / t1 * (Rr - L), Y = (v) => B - (v - o.y0) / (o.y1 - o.y0) * (B - Tp);
    const dt = 2, fsE = G ? 15 : 11.5;
    const clave = [G ? gr.id || 'G' : 'p', x, y, w, h, o.tit, o.sub, o.nota || '', o.y0, o.y1, o.dy, o.ly.join(','), pixelDensity(), i18n.lang || '',
        THEME.fun ? 1 : 0, THEME.paper, THEME.paperLine, THEME.paperGrid, THEME.ejePapel, THEME.paperInk, LAY.movil ? 1 : 0, document.fonts && document.fonts.status].join('|');
    capaGraf(G ? 'G' + (gr.id || '') : 'g' + (o.k), clave, x, y, w, h, () => {
        papel(x, y, w, h, o, G);
        if (o.nota) {
            const fs = G ? 17 : 13.5, lin = partir(o.nota, w - 32, { fs, sys: true });
            lin.forEach((l, i) => T(x + 16, y + (G ? 62 : 46) + i * fs * 1.4, l, { fs, c: THEME.paperInk, sys: true }));
            return;
        }
        if (G) {   // ampliada: cuadrícula más fina, a medio paso
            let fina = '';
            for (let t = 1; t <= t1; t += 2) fina += `M${X(t)} ${Tp}V${B}`;
            for (let v = o.y0 + o.dy / 2; v <= o.y1; v += o.dy) fina += `M${L} ${Y(v)}H${Rr}`;
            forma(fina, { s: THEME.paperGrid, sw: 1, op: 0.55 });
        }
        let rej = '';
        for (let t = 0; t <= t1 + 1e-9; t += dt) rej += `M${X(t)} ${Tp}V${B}`;
        for (let v = o.y0; v <= o.y1 + 1e-9; v += o.dy) if (Math.abs(v) > 1e-9) rej += `M${L} ${Y(v)}H${Rr}`;
        forma(rej, { s: THEME.paperGrid, sw: 1 });
        forma(`M${L} ${Y(0)}H${Rr}`, { s: THEME.ejePapel, sw: 1.8 });
        for (let t = 0; t < t1; t += G ? 2 : 4) T(X(t), B + (G ? 21 : 14), String(t), { fs: fsE, a: 'middle', c: THEME.paperInk, sys: true });
        T(Rr, B + (G ? 21 : 14), 't (s)', { fs: fsE, w: 700, a: 'end', c: THEME.paperInk, sys: true });
        const lys = G ? (() => { const a = []; for (let v = o.y0; v <= o.y1 + 1e-9; v += o.dy) a.push(v); return a; })() : o.ly;
        // marcas del eje vertical sin pisarse: primero el 0, luego las demás si queda sitio
        const sep = letraLegible(fsE) + 1, puestas = [];
        [...lys].sort((a, b) => (Math.abs(a) > 1e-9) - (Math.abs(b) > 1e-9)).forEach(v => {
            if (puestas.every(u => Math.abs(Y(u) - Y(v)) >= sep)) puestas.push(v);
        });
        puestas.forEach(v => T(L - 5, Y(v) + 4, n1(v, 0), { fs: fsE, a: 'end', c: THEME.paperInk, sys: true }));
    });
    if (o.nota) return;
    recortar(R(L - 6, Tp - 8, Rr - L + 12, B - Tp + 16), () => {
        if (o.area) {   // área bajo la v‑t hasta el instante
            const mv = o.area.mv, M = mv.m, d = new Path2D(); d.moveTo(X(0), Y(0));
            for (let i = 0; i < M.t.length && M.t[i] <= o.area.t1; i++) d.lineTo(X(M.t[i]), Y(M.v[i]));
            const e = mv.at(o.area.t1);
            d.lineTo(X(o.area.t1), Y(e.v)); d.lineTo(X(o.area.t1), Y(0)); d.closePath();
            forma(d, { f: THEME.gV, op: 0.22 });
        }
        o.series.forEach(se => serie(se, X, Y, G));
        if (o.tang) {
            const { t, v, m } = o.tang, d = 3.2;
            const p = new Path2D(); p.moveTo(X(t - d), Y(v - m * d)); p.lineTo(X(t + d), Y(v + m * d));
            forma(p, { s: THEME.fun ? '#ffd84a' : THEME.tang, sw: 6, lc: 'round', op: 0.55 });
            forma(p, { s: THEME.tang, sw: 2, lc: 'round' });
        }
    });
    if (o.tang) {
        const { t, v, m } = o.tang, d = 3.2;
        etiquetaPapel(Math.min(Rr - 60, X(t + d) + 6), Math.max(Tp + 8, Math.min(B - 8, Y(v + m * d) - 2)), i18n.t('pendiente: {v} m/s', { v: n1(m, 1) }), THEME.tang, G ? 15 : 12.5, true);
    }
    if (o.area) {
        const dx = o.area.mv.at(o.area.t1).x - o.area.mv.xIni;
        etiquetaPapel(X(Math.min(14, o.area.t1 * 0.7)), Y(o.y1 * 0.54), i18n.t('área = Δx = {d} m', { d: n1(dx, 0) }), THEME.gV, G ? 15 : 12.5, true);
    }
    // línea del instante (se arrastra)
    const xc = X(Math.min(S.t, t1));
    { const pc = new Path2D(); pc.moveTo(xc, Tp - 6); pc.lineTo(xc, B); forma(pc, { s: THEME.cursor, sw: 2.6 }); }
    if (o.anillo) { forma(E(X(o.anillo.t), Y(o.anillo.v), 11, 11), { s: INK, sw: 6 }); forma(E(X(o.anillo.t), Y(o.anillo.v), 11, 11), { s: CF.cam, sw: 3 }); }
    o.chips.forEach(c => etiquetaPapel(X(c.t) + (c.dx || 0), Y(c.v) + (c.dy || 0), c.lab, c.col, G ? 15 : 12.5, true));
    if (G) lecturaGrafica(o, { L, Rr, Tp, B, X, Y, xc });
    S.graf.push({ L, Rr, Tp: Tp - 10, B: B + 6 });
}
// Una serie: el móvil (sus muestras), su resto en claro, el anterior en gris o el objetivo discontinuo
function serie(se, X, Y, G) {
    const mv = se.mv, M = mv.m, arr = M[se.k];
    if (!arr) return;
    if (se.k === 'a' && mv.analitico === false) return;
    const tFin = Math.min(se.t1, mv.T);
    const trazo = (ta, tb) => {
        const d = new Path2D();   // Path2D directo: se mueve en cada fotograma
        let i = 0;
        while (i < M.t.length && M.t[i] < ta) i++;
        const e0 = mv.at(ta); d.moveTo(X(ta), Y(e0[se.k] ?? 0));
        for (; i < M.t.length && M.t[i] <= tb; i++) d.lineTo(X(M.t[i]), Y(arr[i]));
        const e1 = mv.at(tb); d.lineTo(X(tb), Y(e1[se.k] ?? 0));
        return d;
    };
    if (se.tipo === 'gris') { forma(trazo(0, mv.T), { s: '#8496a6', sw: 2.4, lj: 'round', op: 0.8 }); return; }
    if (se.tipo === 'obj') {
        const d = trazo(0, mv.T);
        forma(d, { s: THEME.paper, sw: 9, lj: 'round', op: 0.7 });
        forma(d, { s: THEME.obj, sw: 2.2, dash: [7, 5], lj: 'round' });
        return;
    }
    if (se.tipo === 'franja') {
        let up = '', dn = [];
        for (let i = 0; i < M.t.length; i++) { up += `${i ? 'L' : 'M'}${X(M.t[i])} ${Y(M.x[i] + FRANJA)}`; dn.push(`L${X(M.t[i])} ${Y(M.x[i] - FRANJA)}`); }
        forma(up + dn.reverse().join('') + 'Z', { f: THEME.gX, op: 0.16 });
        forma(trazo(0, mv.T), { s: THEME.obj, sw: 1.6, dash: [5, 5], op: 0.7 });
        return;
    }
    if (se.resto && tFin < mv.T - 1e-6) forma(trazo(tFin, mv.T), { s: se.c, sw: 2.2, lj: 'round', op: 0.35 });
    if (S.estado === 'listo' && !se.resto && S.modo !== 'mano') return;
    const d = trazo(0, tFin);
    forma(d, { s: INK, sw: 6, lj: 'round', op: 0.25 });
    forma(d, { s: se.c, sw: G ? 4 : 3.4, lj: 'round', lc: 'round' });
    const e = mv.at(tFin), v = e[se.k];
    if (v != null) forma(E(X(tFin), Y(v), G ? 7 : 5, G ? 7 : 5), { f: se.c, s: INK, sw: 2 });
}
function lecturaGrafica(o, g) {
    const fs = 15.5, mv = S.mov;
    const tTxt = 't = ' + fx(Math.min(S.t, T_MAX), 2) + ' s';
    const wt = anchoT(tTxt, { fs, w: 600 }) + 18;
    etiquetaPapel(Math.max(g.L + wt / 2, Math.min(g.Rr - wt / 2, g.xc)), g.Tp + 14, tTxt, THEME.cursor, fs);
    if (!mv) return;
    const e = mv.at(Math.min(S.t, mv.T)), v = e[o.k];
    if (v == null) return;
    const txt = `${o.k} = ${n1(Math.abs(v) < 0.005 ? 0 : v, o.k === 'x' ? 1 : 1)} ${o.u}`;
    const w = anchoT(txt, { fs, w: 600 }) + 18, px = g.X(Math.min(S.t, mv.T)), py = g.Y(v);
    const der = px + 14 + w <= g.Rr;
    etiquetaPapel(der ? px + 14 + w / 2 : px - 14 - w / 2, Math.max(g.Tp + 40, Math.min(g.B - 12, py)), txt, o.k === 'x' ? THEME.gX : o.k === 'v' ? THEME.gV : THEME.gA, fs);
}
// Etiqueta sobre el papel: fondo del papel, borde y texto del color de la serie. izq: x es el borde izquierdo
function etiquetaPapel(x, y, lab, col, fs, izq) {
    const w = anchoT(lab, { fs, w: 700, sys: true }) + 16, h = fs + 8;
    const x0 = izq ? x : x - w / 2;
    forma(R(x0, y - h / 2, w, h, h / 2), { f: THEME.fun ? '#f4f9fd' : THEME.paper, s: col, sw: 1.6 });
    T(x0 + w / 2, y + fs * 0.36, lab, { fs, w: 700, a: 'middle', c: col, sys: true });
}
function huecosGraficas() {
    const G = LAY.graf, m = LAY.movil;
    const px = G.x + (m ? 12 : 18), gw = G.w - (m ? 24 : 36), y0 = G.y + 54, gh = (G.h - 54 - 14 - 16) / 3;
    return { px, gw, y0, gh, pos: (i) => y0 + i * (gh + 8) };
}
function dibujarGraficas() {
    const G = LAY.graf, m = LAY.movil;
    card(G.x, G.y, G.w, G.h, m ? 22 : 24);
    T(G.x + (m ? 18 : 22), G.y + (m ? 32 : 34), i18n.t('Gráficas'), { fs: m ? 17 : 18, w: 700 });
    S.graf = [];
    const g = confGraficas(), H = huecosGraficas();
    if (m && S.zoom) { grafica(H.px, H.y0, H.gw, H.gh * 3 + 16, g[S.zoom], { grande: true }); return; }
    ['gx', 'gv', 'ga'].forEach((k, i) => grafica(H.px, H.pos(i), H.gw, H.gh, g[k]));
    if (S.zoom) {        // escritorio: la ampliada, sobre la calle (los mandos siguen a mano)
        const Z = zonaZoom(), Wm = LAY.mundo.w, Hm = LAY.mundo.h;
        forma(`M0 ${Hm}V24Q0 0 24 0H${Wm - 24}Q${Wm} 0 ${Wm} 24V${Hm}Z`, { f: THEME.panelBg });
        grafica(Z.x, Z.y, Z.w, Z.h, g[S.zoom], { grande: true });
    }
}
function zonaZoom() {
    if (LAY.movil) { const H = huecosGraficas(); return { x: H.px, y: H.y0, w: H.gw, h: H.gh * 3 + 16 }; }
    return { x: 18, y: 18, w: LAY.mundo.w - 36, h: LAY.mundo.h - 36 };
}
function colocarZoom() {
    if (!LAY) return;
    const H = huecosGraficas(), m = LAY.movil;
    ['gx', 'gv', 'ga'].forEach((k, i) => {
        const b = $('zoom-' + k); if (!b) return;
        const yy = m && S.zoom === k ? H.y0 : H.pos(i);
        colocarSobreLienzo(b, { x: H.px + H.gw - 36, y: yy + 5, w: 28 }, CV_W, CV_H);
        b.hidden = !!(m && S.zoom && S.zoom !== k);
        b.setAttribute('aria-pressed', String(S.zoom === k));
        b.textContent = S.zoom === k && m ? '✕' : '⤢';
    });
    const c = $('zoom-cerrar');
    if (c) {
        const Z = zonaZoom();
        colocarSobreLienzo(c, { x: Z.x + Z.w - 40, y: Z.y + 8, w: 32 }, CV_W, CV_H);
        c.hidden = m || !S.zoom;
    }
}
function ampliar(k) {
    S.zoom = S.zoom === k ? null : k;
    colocarZoom();
    anunciar({ tag: 'zoom-' + S.zoom + '-' + Date.now(), txt: S.zoom ? i18n.t('{g}, ampliada. Esc para volver.', { g: i18n.t(BASE_G[k].tit) }) : i18n.t('Gráfica de nuevo en su sitio.') });
}

// ═════════ TIEMPO ═════════
function tFinal() { return S.modo === 'mano' ? (S.mano.terminado ? S.mov.T : S.t) : (S.mov ? S.mov.T : 0); }
function avanzar() {
    if (S.modo === 'mano') { avanzarMano(); return; }
    if (S.estado !== 'marcha' || !S.mov) return;
    const mv = S.mov, antes = S.t;
    let nuevo = antes + Math.min(deltaTime || 16.7, 50) / 1000 * S.ritmo;
    const ev = (mv.eventos || []).find(e => e.t > antes + 1e-6 && e.t <= nuevo + 1e-9);
    if (ev) {
        alMomentoClave(ev);
        if (S.vista.pausar) { S.t = ev.t; setEstado('pausa'); return; }
    }
    S.t = nuevo;
    if (S.t >= mv.T) { S.t = mv.T; setEstado('fin'); alTerminar(); }
}
function alMomentoClave(ev) {
    S.clave = ev;
    const e = S.mov.at(ev.t);
    if (ev.tipo === 'cambia' && Math.abs(e.a) > 1e-6) {
        S.sello = { t: i18n.t('¡DA LA VUELTA!'), sub: i18n.t('v = 0, pero a = {a} m/s²', { a: n1(e.a, 1) }), x: 318, clave: true };
        S.tSello = millis();
        anunciar({ tag: 'vuelta-' + Date.now(), txt: i18n.t('Da la vuelta: v = 0 solo un instante, pero la aceleración sigue siendo {a} m/s².', { a: n1(e.a, 1) }) });
        if (S.modo === 'explorar') retoConseguido('vuelta');
    } else if (ev.tipo === 'cambia') {
        anunciar({ tag: 'cambia-' + Date.now(), txt: i18n.t('Cambia de sentido de golpe: la velocidad pasa de un signo al otro.') });
    } else {
        anunciar({ tag: 'para-' + Date.now(), txt: i18n.t('Se para: v = 0.') });
        if (S.modo === 'explorar' && S.escenario === 'semaforo' && S.movil === 'coche' && Math.abs(e.x - S.linea) <= 0.5) {
            retoConseguido('linea');
            S.sello = { t: i18n.t('¡JUSTO EN LA LÍNEA!'), sub: i18n.t('se para en x = {x} m', { x: n1(e.x) }), x: 318, clave: true };
            S.tSello = millis();
        }
    }
}
function setEstado(e) {
    S.estado = e;
    const copia = S.modo === 'copia';
    const txt = e === 'marcha' ? 'Pausa' : e === 'pausa' ? 'Seguir' : e === 'fin' ? 'Repetir' : 'Iniciar';
    document.querySelectorAll('[data-accion="play"]').forEach(b => {
        b.querySelector('.ico-l').textContent = e === 'marcha' ? '❚❚' : '▶';
        b.querySelector('.txt-l').textContent = ' ' + i18n.t(txt);
        b.setAttribute('aria-label', i18n.t(txt));
        b.classList.toggle('active', e === 'marcha');
    });
    if (copia && e === 'listo') S.copia.res = null;
    mostrarInstante();
}
function playPausa() {
    if (S.modo === 'mano') return;
    if (S.estado === 'marcha') { setEstado('pausa'); return; }
    if (S.estado === 'fin') { S.t = 0; S.clave = null; S.sello = null; if (S.modo === 'copia') S.copia.res = null; }
    if (S.estado === 'pausa' && S.clave && Math.abs(S.clave.t - S.t) < 1e-3) S.t += 1e-4;   // salir del momento clave
    setEstado('marcha');
}
function reiniciar() {
    if (S.modo === 'mano') { nuevaGrabacion(); return; }
    S.t = 0; S.clave = null; S.sello = null; S.copia.comprobando = false; S.copia.res = null;
    setEstado('listo');
}
// Ir a un instante (paso a paso, deslizador, arrastrar sobre una gráfica)
function irA(t) {
    if (S.modo === 'mano' && !S.mano.terminado) return;
    const T = S.mov ? S.mov.T : 0;
    if (!(T > 0)) return;
    const antes = S.t;
    S.t = Math.min(Math.max(0, t), T);
    const ev = (S.mov.eventos || []).find(e => Math.abs(e.t - S.t) < 0.051);
    if (ev) { if (Math.abs(antes - ev.t) > 1e-6 && Math.abs(S.t - ev.t) < 0.051 && Math.abs(antes - S.t) <= 0.11) S.t = ev.t; }
    S.clave = ev && Math.abs(ev.t - S.t) < 1e-3 ? ev : null;
    if (S.clave && S.clave.tipo === 'cambia' && Math.abs(S.mov.at(S.t).a) > 1e-6) {
        const a = n1(S.mov.at(S.t).a, 1);
        if (!S.sello || !S.sello.clave) { S.sello = { t: i18n.t('¡DA LA VUELTA!'), sub: i18n.t('v = 0, pero a = {a} m/s²', { a }), x: 318, clave: true }; S.tSello = millis(); }
    }
    if (S.modo === 'mano') { mostrarInstante(); return; }
    if (S.t >= T - 1e-9) setEstado('fin'); else setEstado('pausa');
}
function paso(d) {
    if (S.modo === 'mano') return;
    // de 0,1 en 0,1 s; si cae cerca de un momento clave, se para justo en él
    const mv = S.mov; if (!mv) return;
    const obj = Math.round((S.t + d) * 10) / 10;
    const ev = (mv.eventos || []).find(e => (d > 0 ? e.t > S.t + 1e-6 && e.t < obj - 1e-6 : e.t < S.t - 1e-6 && e.t > obj + 1e-6));
    irA(ev ? ev.t : obj);
    anunciar({ tag: 'paso-' + Date.now(), txt: `t = ${fx(S.t, 2)} s` });
}
function alTerminar() {
    if (S.modo === 'copia' && S.copia.comprobando) valorarCopia();
    if (S.modo === 'explorar') comprobarRetos();
    const mv = S.mov;
    if (mv && mv.fin === 'borde') anunciar({ tag: 'borde-' + Date.now(), txt: i18n.t('Ha llegado al final de la cinta.') });
}

// ═════════ ★ RETOS ═════════
// Un reto solo cuenta si alguien ha tocado la escena (ratón, dedo o teclado reales): un enlace con
// ?ejemplo=…&t=… arranca solo la animación y no debe dar retos por sí mismo.
let HUMANO_TOCO = false;
function retoConseguido(id) { if (HUMANO_TOCO) RETOS_ESCENA.hecho(id); }
function comprobarRetos() {
    const mv = S.mov; if (!mv || !mv.m) return;
    // una velocidad negativa cuya rapidez aumenta (v y a negativas a la vez)
    if (mv.segs && mv.segs.some(s => s.a < 0 && (s.v0 < 0 || s.v0 + s.a * (s.t1 - s.t0) < -0.5) && !s.parado)) {
        const ok = mv.m.v.some((v, i) => v < -0.3 && mv.m.a[i] < -0.01);
        if (ok) retoConseguido('negativa');
    }
}

// ═════════ MOVIMIENTO: LEER LOS MANDOS Y CALCULAR ═════════
function etiquetaMov() {
    if (S.modo === 'explorar' && S.ejemplo) return i18n.t(EJEMPLOS[S.ejemplo].txt).toLowerCase().replace(/ \(.*\)$/, '');
    if (S.modo === 'explorar') return S.tipo === 'mru' ? `v = ${n1(+$('slider-v0').value)} m/s` : `v₀ = ${n1(+$('slider-v0').value)}, a = ${n1(+$('slider-a').value)}`;
    return '';
}
function recalcular(guardarPrevio = true) {
    if (guardarPrevio && S.modo === 'explorar' && S.mov && S.mov.analitico && (S.estado !== 'listo' || S.t > 0)) S.prev = { mov: S.mov, etiqueta: S.etiquetaMov || '' };
    S.clave = null; S.sello = null;
    if (S.modo === 'explorar') {
        const x0 = +$('slider-x0').value, v0 = +$('slider-v0').value, a = +$('slider-a').value;
        S.mov = S.tipo === 'mru' ? crearMovimiento({ tipo: 'mru', x0, tramos: [{ dur: T_MAX, v: v0 }] })
            : crearMovimiento({ tipo: 'mrua', x0, v0, tramos: [{ dur: T_MAX, a }], para: S.para });
        S.objetivo = null;
    } else if (S.modo === 'copia') {
        const c = S.copia, r = c.n ? RETOS[c.n - 1] : null, tipo = r ? r.tipo : S.tipo;
        S.objetivo = r ? movimientoDeReto(r) : null;
        S.mov = crearMovimiento({ tipo, x0: c.x0, v0: tipo === 'mrua' ? c.v0 : 0, tramos: c.tramos.map(t => tipo === 'mru' ? { dur: t.dur, v: t.val } : { dur: t.dur, a: t.val }) });
    }
    S.etiquetaMov = etiquetaMov();
    S.t = 0;
    setEstado('listo');
    actualizarEcuaciones();
}

// ═════════ «COPIA LA GRÁFICA» ═════════
function elegirReto(n) {
    const c = S.copia;
    c.n = n; c.res = null; c.comprobando = false; c.pista = false;
    $('select-reto').value = String(n);
    const r = n ? RETOS[n - 1] : null;
    if (r) {
        S.tipo = r.tipo;
        S.movil = r.movil || S.movil;
        S.escenario = r.fondo || 'calle';
        if (r.linea) S.linea = r.linea;
        c.x0 = 0; c.v0 = 0;
    } else S.escenario = 'calle';
    c.tramos = [{ dur: 20, val: 0 }];
    $('num-x0').value = c.x0; $('num-v0').value = c.v0;
    actualizarUI();
    pintarTramos();
    recalcular(false);
    S.prev = null;
}
function poblarSelectReto() {
    const sel = $('select-reto'), hechos = retosSuperados(), actual = sel.value || String(S.copia.n);
    sel.innerHTML = '';
    const opt = (v, txt) => { const o = document.createElement('option'); o.value = v; o.textContent = txt; return o; };
    sel.appendChild(opt(0, i18n.t('Libre: construye tu movimiento')));
    [[i18n.t('MRU · 2.º ESO'), 0, 5], [i18n.t('MRUA · 4.º ESO'), 5, 10]].forEach(([nombre, a, b]) => {
        const g = document.createElement('optgroup'); g.label = nombre;
        for (let i = a; i < b; i++) g.appendChild(opt(i + 1, `${hechos.includes(i + 1) ? '✓ ' : ''}${i18n.t('Reto {n} de 10', { n: i + 1 })} · ${i18n.t(RETOS[i].nombre)}`));
        sel.appendChild(g);
    });
    sel.value = actual;
}
function pintarTramos() {
    const c = S.copia, ol = $('tramos'), r = c.n ? RETOS[c.n - 1] : null, tipo = r ? r.tipo : S.tipo;
    const uv = tipo === 'mru' ? 'm/s' : 'm/s²', nom = tipo === 'mru' ? 'v' : 'a';
    ol.innerHTML = '';
    c.tramos.forEach((t, i) => {
        const li = document.createElement('li');
        li.className = 'tramo';
        li.innerHTML = `<span class="tramo-n" aria-hidden="true">${i + 1}</span>` +
            `<label class="tramo-campo"><span class="sr-only">${i18n.t('Tramo {n}: duración', { n: i + 1 })}</span><input type="number" class="num-input t-dur" min="0.5" max="20" step="0.5" inputmode="decimal" value="${t.dur}"><span class="u">s</span></label>` +
            `<span class="tramo-sep" aria-hidden="true">·</span>` +
            `<label class="tramo-campo mag-${nom === 'v' ? 'v' : 'a'}"><span class="sr-only">${i18n.t(nom === 'v' ? 'Tramo {n}: velocidad' : 'Tramo {n}: aceleración', { n: i + 1 })}</span><input type="number" class="num-input t-val" min="${nom === 'v' ? -10 : -3}" max="${nom === 'v' ? 10 : 3}" step="0.5" inputmode="decimal" value="${t.val}"><span class="u">${uv}</span></label>` +
            (c.tramos.length > 1 && i === c.tramos.length - 1 ? `<button type="button" class="tramo-quitar" aria-label="${i18n.t('Quitar el tramo {n}', { n: i + 1 })}" title="${i18n.t('Quitar')}">✕</button>` : '');
        const leer = (sel, k, lo, hi) => li.querySelector(sel).addEventListener('input', (e) => {
            const v = parseFloat(String(e.target.value).replace(',', '.'));
            if (!isFinite(v)) return;
            c.tramos[i][k] = Math.max(lo, Math.min(hi, v));
            c.res = null; c.comprobando = false;
            recalcular(false);
        });
        leer('.t-dur', 'dur', 0.5, 20);
        leer('.t-val', 'val', nom === 'v' ? -10 : -3, nom === 'v' ? 10 : 3);
        const q = li.querySelector('.tramo-quitar');
        if (q) q.addEventListener('click', () => { c.tramos.splice(i, 1); pintarTramos(); recalcular(false); });
        ol.appendChild(li);
    });
    $('btn-add-tramo').hidden = c.tramos.length >= 4;
    document.body.classList.toggle('nivel-mrua', tipo === 'mrua');
    const total = c.tramos.reduce((a, t) => a + t.dur, 0);
    $('tramos').setAttribute('aria-description', i18n.t('Duración total: {t} s', { t: fx(total, 1) }));
    actualizarPista();
    if (LAY && LAY.movil) setTimeout(ajustarAltoMandos, 0);
}
function actualizarPista() {
    const c = S.copia, n = c.n, b = $('btn-pista');
    b.hidden = !n;
    b.textContent = n && (c.intentos[n] || 0) >= 3 && !(c.res && c.res.ok) ? i18n.t('Solución') : i18n.t('Pista');
    b.setAttribute('aria-pressed', String(!!c.pista));
}
function comprobarCopia() {
    const c = S.copia;
    if (!c.n) { S.t = 0; S.clave = null; setEstado('marcha'); return; }
    c.comprobando = true; c.res = null; c.pista = false;
    S.t = 0; S.clave = null; S.sello = null;
    setEstado('marcha');
}
function valorarCopia() {
    const c = S.copia, n = c.n, r = RETOS[n - 1];
    c.intentos[n] = (c.intentos[n] || 0) + 1;
    c.res = compararReto(S.mov, r, S.objetivo);
    c.comprobando = false;
    if (c.res.ok) {
        if (!c.solucion[n]) marcarSuperado(n);
        S.sello = { t: i18n.t('¡CLAVADA!'), sub: i18n.t('tu gráfica tapa la del reto'), x: 250, fin: true };
        S.tSello = millis();
        poblarSelectReto();
        RETOS_ESCENA.pintar();
        anunciar({ tag: 'copia-' + Date.now(), txt: i18n.t('¡Clavada!') + ' ' + c.res.msg });
    } else anunciar({ tag: 'copia-' + Date.now(), txt: i18n.t('Todavía no.') + ' ' + c.res.msg });
    actualizarPista();
}
function verSolucion() {
    const c = S.copia, r = RETOS[c.n - 1];
    c.solucion[c.n] = true;
    c.x0 = r.x0; c.v0 = r.v0 || 0;
    c.tramos = r.tramos.map(t => ({ dur: t.dur, val: r.tipo === 'mru' ? t.v : t.a }));
    $('num-x0').value = c.x0; $('num-v0').value = c.v0;
    pintarTramos();
    recalcular(false);
}

// ═════════ «MUÉVELO TÚ» ═════════
function nuevaGrabacion() {
    const h = S.mano, s = SEGUIR[h.seguir];
    h.objetivo = s ? crearMovimiento({ tipo: 'mru', x0: s.x0, tramos: s.tramos }) : null;
    const ultimo = S.mov && S.mov.analitico === false && S.mov.T > 0 ? S.mov.at(S.mov.T).x : null;
    h.x = h.xf = h.objetivo ? h.objetivo.xIni : (ultimo !== null ? ultimo : 0);
    S.mov = new MovimientoGrabado(h.x);
    S.t = 0; h.grabando = false; h.terminado = false; h.dentro = 0;
    S.clave = null; S.sello = null;
    $('btn-grabar').querySelector('.txt-g').textContent = i18n.t('Grabar');
    setEstado('listo');
    actualizarEcuaciones();
}
function empezarGrabacion() {
    const h = S.mano;
    if (h.grabando) return;
    if (h.terminado) nuevaGrabacion();
    h.grabando = true; h.xf = h.x;
    S.mov = new MovimientoGrabado(h.x);
    S.t = 0; h.dentro = 0;
    setEstado('marcha');
    anunciar({ tag: 'grabando-' + Date.now(), txt: i18n.t('Grabando: tienes 20 segundos.') });
}
let TECLAS = { izq: false, der: false, rapido: false };
function avanzarMano() {
    const h = S.mano;
    if (!h.grabando) return;
    const dt = Math.min(deltaTime || 16.7, 50) / 1000;
    if (TECLAS.izq || TECLAS.der) { const r = TECLAS.rapido ? 6 : 3; h.x += (TECLAS.der ? r : 0) * dt - (TECLAS.izq ? r : 0) * dt; }
    if (h.arrastre && h.destino != null) { const max = 10 * dt; h.x += Math.max(-max, Math.min(max, h.destino - h.x)); }
    h.x = Math.max(PISTA.min, Math.min(PISTA.max, h.x));
    // el puntero llega a saltos: se suaviza (≈ 0,1 s), como hace un sensor de movimiento
    h.xf += (h.x - h.xf) * (1 - Math.exp(-dt / 0.1));
    const tNew = Math.min(T_MAX, S.t + dt);
    S.mov.agregar(tNew, h.xf);
    if (h.objetivo && Math.abs(h.xf - h.objetivo.at(tNew).x) <= FRANJA) h.dentro += tNew - S.t;
    S.t = tNew;
    if (S.t >= T_MAX - 1e-9) {
        h.grabando = false; h.terminado = true; h.arrastre = false;
        setEstado('fin');
        $('btn-grabar').querySelector('.txt-g').textContent = i18n.t('Grabar de nuevo');
        const p = Math.round(100 * h.dentro / T_MAX);
        if (h.objetivo && p > 80) retoConseguido('mano');
        anunciar({ tag: 'fin-mano-' + Date.now(), txt: h.objetivo ? i18n.t('Fin de la grabación. Has estado dentro de la franja el {p} % del tiempo.', { p }) : i18n.t('Fin de la grabación: 20 s.') });
        actualizarEcuaciones();
    }
}

// ═════════ ECUACIONES Y TABLA ═════════
function actualizarEcuaciones() {
    const mv = S.mov, cont = $('ecuaciones'), nota = $('ecuaciones-nota');
    const n = (v) => (v < 0 ? '−' : '') + i18n.num(+Math.abs(v).toFixed(2));
    const term = (c, txt) => Math.abs(c) < 1e-9 ? '' : (c > 0 ? ' + ' : ' − ') + i18n.num(+Math.abs(c).toFixed(3)) + txt;
    const expr = (c0, ...terms) => {
        let s = Math.abs(c0) < 1e-9 ? '' : n(c0);
        for (const [c, txt] of terms) { const t = term(c, txt); s += s === '' ? (t.startsWith(' − ') ? '−' + t.slice(3) : t.slice(3)) : t; }
        return s || '0';
    };
    const filas = [];
    if (!mv || mv.analitico === false) {
        nota.textContent = i18n.t('En «Muévelo tú» no hay ecuación: el movimiento lo haces tú. La tabla tiene los valores medidos.');
    } else if (mv.segs.length === 1 || (S.modo === 'explorar')) {
        const s = mv.segs[0] || { x0: mv.xIni, v0: 0, a: 0 };
        if (s.a === 0) {
            filas.push([i18n.t('Posición'), `x = ${expr(s.x0, [s.v0, '·t'])}`]);
            filas.push([i18n.t('Velocidad'), `v = ${n(s.v0)} ${i18n.t('(constante)')}`]);
            filas.push([i18n.t('Aceleración'), 'a = 0']);
        } else {
            filas.push([i18n.t('Posición'), `x = ${expr(s.x0, [s.v0, '·t'], [s.a / 2, '·t²'])}`]);
            filas.push([i18n.t('Velocidad'), `v = ${expr(s.v0, [s.a, '·t'])}`]);
            filas.push([i18n.t('Aceleración'), `a = ${n(s.a)} m/s²`]);
        }
        const par = mv.segs.find(z => z.parado);
        nota.textContent = (par ? i18n.t('Valen hasta t = {t} s, cuando se para; después, x = {x} m y v = 0. ', { t: fx(par.t0, 2), x: fx(par.x0, 1) }) : '')
            + i18n.t('Unidades del SI: t en s, x en m, v en m/s y a en m/s². El origen y el sentido + son los de la cinta.');
    } else {
        mv.segs.forEach((s, i) => {
            const tt = s.t0 ? `(t − ${i18n.num(+s.t0.toFixed(2))})` : 't';
            const eq = s.a === 0 ? `x = ${expr(s.x0, [s.v0, '·' + tt])}` : `x = ${expr(s.x0, [s.v0, '·' + tt], [s.a / 2, '·' + tt + '²'])}`;
            filas.push([i18n.t('Tramo {n}: de {a} a {b} s', { n: i + 1, a: i18n.num(+s.t0.toFixed(2)), b: i18n.num(+s.t1.toFixed(2)) }), eq]);
        });
        nota.textContent = i18n.t('Una ecuación por tramo: cada una empieza donde acaba la anterior.');
    }
    cont.innerHTML = filas.map(([a, b]) => `<div class="formula"><span class="formula-name">${a}</span><span class="formula-eq">${b}</span></div>`).join('');
    // tabla cada segundo
    const tb = $('tabla-valores').querySelector('tbody');
    let h = '';
    if (mv) {
        const T = S.modo === 'mano' ? (S.mano.terminado ? mv.T : 0) : mv.T;
        for (let t = 0; t <= T + 1e-9; t += 1) {
            const e = mv.at(t);
            h += `<tr><td>${i18n.num(t)}</td><td>${n1(e.x)}</td><td>${n1(Math.abs(e.v) < 1e-9 ? 0 : e.v)}</td><td class="col-a">${e.a == null ? '—' : n1(e.a)}</td></tr>`;
        }
    }
    tb.innerHTML = h;
}

// ═════════ ENLACE PARA CLASE ═════════
function urlClase() {
    const p = new URLSearchParams(), num = (v) => String(+(+v).toFixed(2));
    p.set('modo', { explorar: 'explorar', copia: 'copia', mano: 'mano' }[S.modo]);
    if (S.modo === 'explorar') {
        if (S.ejemplo) p.set('ejemplo', S.ejemplo);
        p.set('tipo', S.tipo); p.set('x0', num($('slider-x0').value)); p.set('v', num($('slider-v0').value));
        if (S.tipo === 'mrua') { p.set('a', num($('slider-a').value)); p.set('para', S.para ? '1' : '0'); }
    }
    if (S.modo === 'copia') {
        p.set('reto', String(S.copia.n));
        if (!S.copia.n) p.set('tipo', S.tipo);
    }
    if (S.modo === 'mano' && S.mano.seguir) p.set('seguir', String(S.mano.seguir));
    p.set('movil', S.movil);
    if (S.ritmo !== 1) p.set('ritmo', String(S.ritmo));
    if (S.modo !== 'mano' && S.t > 0) { p.set('t', num(S.t)); p.set('pausa', '1'); }
    return 'https://simulaciencia.es/simulaciones/cinematica/?' + p.toString();
}
function notaEnlace() {
    const partes = [];
    if (S.modo === 'copia') partes.push(S.copia.n ? i18n.t('abrirá el reto {n}', { n: S.copia.n }) : i18n.t('abrirá «Copia la gráfica» en libre'));
    else if (S.modo === 'mano') partes.push(i18n.t('abrirá «Muévelo tú»'));
    else partes.push(S.ejemplo ? i18n.t('abrirá el ejemplo «{e}»', { e: i18n.t(EJEMPLOS[S.ejemplo].txt).toLowerCase() }) : i18n.t('abrirá este movimiento'));
    partes.push(i18n.t(S.movil === 'coche' ? 'con el coche' : 'con la persona'));
    if (S.ritmo !== 1) partes.push(i18n.t('a ritmo {r}', { r: { 0.25: '¼', 0.5: '½', 2: '2' }[S.ritmo] }));
    if (S.modo !== 'mano' && S.t > 0) partes.push(i18n.t('en pausa en t = {t} s', { t: fx(S.t, 2) }));
    return i18n.t('Pégalo en el aula virtual o en la ficha: {p}.', { p: partes.join(', ') });
}
function abrirEnlace() {
    const url = urlClase();
    $('enlace-url').value = url;
    $('enlace-nota').textContent = notaEnlace();
    let copiado = false;
    const marcarCopiado = (ok) => { $('enlace-titulo').textContent = ok ? '✓ ' + i18n.t('Enlace copiado: abre la simulación tal como está ahora') : i18n.t('Enlace para clase: abre la simulación tal como está ahora'); };
    try {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(() => { copiado = true; marcarCopiado(true); }, () => marcarCopiado(false));
        else marcarCopiado(false);
    } catch (e) { marcarCopiado(false); }
    marcarCopiado(copiado);
    anunciar({ tag: 'enlace-' + Date.now(), txt: i18n.t('Enlace para clase preparado.') });
}

// ═════════ BUCLE ═════════
function setup() {
    if (document.fonts) { document.fonts.load('600 16px Fredoka'); document.fonts.load('700 16px Fredoka'); }
    calcularEscena();
    const cv = createCanvas(CV_W, CV_H);
    cv.parent('canvas-container');
    cv.elt.setAttribute('role', 'img');
    cv.elt.setAttribute('tabindex', '0');
    cv.elt.setAttribute('aria-label', i18n.t('Escena: una calle recta con una cinta métrica en la acera (el eje x), un coche o una persona con sus flechas de velocidad y aceleración, un cronómetro y un velocímetro y, a la derecha, el panel de estado y las gráficas x‑t, v‑t y a‑t. Los cambios importantes se leen en voz alta.'));
    frameRate(60);
    iniciarSelectorTema();
    iconosMoviles();
    poblarEjemplos();
    poblarSelectReto();
    iniciarEventos(cv.elt);
    pintarTramos();
    cambiarModo('explorar', true);
    elegirEjemplo('semaforo', true);
    fitCanvas();
    aplicarUrl();
    if (window.ResizeObserver) new ResizeObserver(colocarSello).observe($('escena'));
    window.addEventListener('resize', colocarSello);
    setTimeout(() => { colocarSello(); ajustarAltoMandos(); }, 60);
}
function draw() {
    actualizarTema(TEMA_PROPIO);
    vigilarRendimiento();
    clear();
    avanzar();
    const E1 = LAY.esc, m = LAY.movil;
    card(E1.x, E1.y, E1.w, E1.h, m ? 22 : 24);
    dibujarMundo();
    if (m) card(LAY.mandos.x, LAY.mandos.y, LAY.mandos.w, LAY.mandos.h, 22);
    else forma(`M0 ${LAY.mandos.y}H${LAY.mandos.w}`, { s: THEME.cardEdge, sw: 1.5 });
    dibujarPanel();
    dibujarGraficas();
    if (frameCount % 4 === 0) { mostrarInstante(); escribirFrase(); }
}

// ═════════ INTERFAZ ═════════
function marcar(sel, activo, attr = 'aria-checked') {
    document.querySelectorAll(sel).forEach(b => { const on = activo(b); b.classList.toggle('active', on); if (b.hasAttribute(attr)) b.setAttribute(attr, String(on)); });
}
let _INST = { txt: '', v: null };
function mostrarInstante() {
    const txt = fx(S.t, 2) + ' s';
    if (txt !== _INST.txt) { _INST.txt = txt; $('val-instante').textContent = txt; }
    const sl = $('slider-instante'), v = Math.round(S.t * 10);
    if (document.activeElement !== sl && v !== _INST.v) { _INST.v = v; sl.value = v; }
}
function actualizarInsignias() {
    const x0 = +$('slider-x0').value, v0 = +$('slider-v0').value, a = +$('slider-a').value;
    $('val-x0').textContent = `${n1(x0, 0)} m`;
    $('val-v0').textContent = `${n1(v0, v0 % 1 ? 1 : 0)} m/s` + (LAY && LAY.movil ? ` · ${fx(Math.abs(v0) * 3.6, 0)} km/h` : '');
    $('val-a').textContent = `${n1(a, 1)} m/s²`;
    document.querySelectorAll('#mandos input[type=range]').forEach(pintarRelleno);
}
function actualizarUI() {
    const b = document.body.classList;
    ['explorar', 'copia', 'mano'].forEach(k => b.toggle('modo-' + k, k === S.modo));
    b.toggle('tipo-mru', S.tipo === 'mru'); b.toggle('tipo-mrua', S.tipo === 'mrua');
    marcar('[data-modo]', x => x.dataset.modo === S.modo, 'aria-selected');
    marcar('[data-tipo]', x => x.dataset.tipo === S.tipo);
    marcar('[data-movil]', x => x.dataset.movil === S.movil);
    marcar('[data-ritmo]', x => +x.dataset.ritmo === S.ritmo);
    $('sw-para').setAttribute('aria-checked', String(S.para));
    document.querySelectorAll('.sel-ejemplo').forEach(s => { s.value = S.ejemplo; });
    actualizarInsignias();
    escribirFrase(true);
}
let FRASE = '';
function escribirFrase(forzar) {
    let f1 = '', f2 = '';
    if (S.modo === 'copia') { f1 = i18n.t('Construye el movimiento por tramos hasta que'); f2 = i18n.t('tu gráfica tape la del reto (línea discontinua).'); }
    else if (S.modo === 'mano') { f1 = i18n.t('Arrastra el móvil por la calle (o usa ← →)'); f2 = i18n.t('y mira cómo se dibujan sus gráficas.'); }
    else {
        const e = estadoEn(S.t), v = e.v, a = e.a || 0, sv = v > 0 ? '+x' : '−x', sa = a > 0 ? '+x' : '−x';
        const ev = S.clave && Math.abs(S.clave.t - S.t) < 0.25 ? S.clave : null;
        if (ev && ev.tipo === 'cambia' && Math.abs(a) > 0.01) f1 = i18n.t('Se para y da la vuelta, pero su aceleración no es 0.');
        else if (Math.abs(v) < 0.05 && Math.abs(a) < 0.01) f1 = i18n.t('Parado: v = 0 y a = 0.');
        else if (Math.abs(v) < 0.05) f1 = i18n.t('Arranca: v = 0, pero a apunta hacia {a}.', { a: sa });
        else if (Math.abs(a) < 0.01) f1 = i18n.t('Velocidad constante hacia {v}: a = 0, sin flecha rosa.', { v: sv });
        else if (v * a > 0) f1 = i18n.t('Acelera: v y a apuntan hacia {v}.', { v: sv });
        else f1 = i18n.t('Frena: v apunta hacia {v} y a, hacia {a}.', { v: sv, a: sa });
        f2 = S.ritmo < 1 ? i18n.t('Cámara lenta (ritmo {r}): ⏭ o la tecla «.» avanzan 0,1 s.', { r: S.ritmo === 0.25 ? '¼' : '½' })
            : i18n.t('Las gráficas no son el camino: siempre va en línea recta.');
    }
    const html = `<span class="solo-ancho"><strong>${f1}</strong><em>${f2}</em></span>`;
    if (html !== FRASE || forzar) { FRASE = html; $('frase').innerHTML = html; }
}
function cambiarModo(m, forzar) {
    if (m === S.modo && !forzar) return;
    S.modo = m;
    S.zoom = null; S.prev = null; S.clave = null; S.sello = null;
    if (m === 'explorar') {
        S.tipo = EJEMPLOS[S.ejemplo] ? EJEMPLOS[S.ejemplo].tipo : S.tipo;
        S.escenario = S.ejemplo ? EJEMPLOS[S.ejemplo].esc : S.escenario === 'quiosco' ? 'calle' : S.escenario;
        S.linea = 32;
        actualizarUI(); recalcular(false);
    } else if (m === 'copia') {
        actualizarUI(); elegirReto(S.copia.n);
    } else {
        S.escenario = 'calle';
        actualizarUI(); nuevaGrabacion();
    }
    ALTO_MANDOS_M = 0;
    rehacerComposicion();
    colocarSello();
    setTimeout(ajustarAltoMandos, 0);
}
function rehacerComposicion() {
    calcularEscena();
    if (typeof resizeCanvas === 'function' && document.querySelector('#canvas-container canvas')) resizeCanvas(CV_W, CV_H);
    fitCanvas();
    actualizarInsignias();
}
function poblarEjemplos() {
    document.querySelectorAll('.sel-ejemplo').forEach(sel => {
        sel.innerHTML = '';
        const o0 = document.createElement('option'); o0.value = ''; o0.textContent = i18n.t('elige uno'); sel.appendChild(o0);
        [['MRU', ['paseo', 'corre', 'calle', 'vuelve', 'marcha']], ['MRUA', ['arranca', 'semaforo', 'gira']]].forEach(([g, ks]) => {
            const og = document.createElement('optgroup'); og.label = g;
            ks.forEach(k => { const o = document.createElement('option'); o.value = k; o.textContent = i18n.t(EJEMPLOS[k].txt); og.appendChild(o); });
            sel.appendChild(og);
        });
    });
}
function elegirEjemplo(k, inicio) {
    const ej = EJEMPLOS[k];
    S.ejemplo = k || '';
    if (!ej) { actualizarUI(); return; }
    S.tipo = ej.tipo; S.movil = ej.movil; S.escenario = ej.esc; S.linea = 32;
    $('slider-x0').value = ej.x0; $('slider-v0').value = ej.v;
    if (ej.tipo === 'mrua') { $('slider-a').value = ej.a; S.para = !!ej.para; }
    actualizarUI();
    recalcular(!inicio);
    if (LAY && LAY.movil) { rehacerComposicion(); setTimeout(ajustarAltoMandos, 0); }
}
// Iconos de los móviles para el carril: los mismos dibujos de la escena
function iconosMoviles() {
    const iconos = {};
    ['coche', 'persona'].forEach(k => {
        const c = document.createElement('canvas'); c.width = 64; c.height = 48;
        const ctx = c.getContext('2d'); ctx.setTransform(2, 0, 0, 2, 0, 0);
        CTX_FUERA = ctx;
        try { if (k === 'coche') coche(16, 17, 28); else persona(16, 22, 20, 1, 'paso'); } finally { CTX_FUERA = null; }
        iconos[k] = c.toDataURL();
    });
    document.querySelectorAll('[data-ico]').forEach(el => { el.style.backgroundImage = `url(${iconos[el.dataset.ico]})`; });
}
function coordsLienzo(e) {
    const cv = document.querySelector('#canvas-container canvas'), r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * CV_W, y: (e.clientY - r.top) / r.height * CV_H };
}
function graficaEn(p) { return S.graf.find(g => p.x >= g.L - 8 && p.x <= g.Rr + 8 && p.y >= g.Tp && p.y <= g.B); }
function moverInstante(p, g) { irA((p.x - g.L) / (g.Rr - g.L) * T_MAX); }
function enCalle(p) {
    const V = vista();
    return !S.zoom && p.x >= 0 && p.x <= V.W && p.y >= V.yR - 60 * V.k && p.y <= V.H;
}
function iniciarEventos(cv) {
    ['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, (e) => { if (e.isTrusted) HUMANO_TOCO = true; }, true));
    document.addEventListener('visibilitychange', () => { if (document.hidden) noLoop(); else loop(); });
    document.querySelectorAll('[data-modo]').forEach(b => b.addEventListener('click', () => cambiarModo(b.dataset.modo)));
    document.querySelectorAll('[data-tipo]').forEach(b => b.addEventListener('click', () => {
        const t = b.dataset.tipo;
        if (S.modo === 'copia') {   // nivel: el primer reto sin hacer de ese nivel
            const hechos = retosSuperados(), ini = t === 'mru' ? 1 : 6;
            const n = [0, 1, 2, 3, 4].map(i => ini + i).find(i => !hechos.includes(i)) || ini;
            S.tipo = t; elegirReto(S.copia.n === 0 ? 0 : n);
            return;
        }
        if (S.tipo === t) return;
        S.tipo = t; S.ejemplo = '';
        actualizarUI(); recalcular();
        if (S.modo === 'mano') nuevaGrabacion();
        rehacerComposicion(); setTimeout(ajustarAltoMandos, 0);
    }));
    document.querySelectorAll('[data-movil]').forEach(b => b.addEventListener('click', () => { S.movil = b.dataset.movil; actualizarUI(); }));
    document.querySelectorAll('[data-ritmo]').forEach(b => b.addEventListener('click', () => { S.ritmo = +b.dataset.ritmo; actualizarUI(); }));
    document.querySelectorAll('[data-accion]').forEach(b => b.addEventListener('click', () => {
        const a = b.dataset.accion;
        if (a === 'play') playPausa(); else if (a === 'atras') paso(-0.1); else paso(0.1);
    }));
    ['slider-x0', 'slider-v0', 'slider-a'].forEach(id => $(id).addEventListener('input', () => { S.ejemplo = ''; actualizarUI(); recalcular(); }));
    $('sw-para').addEventListener('click', () => { S.para = !S.para; S.ejemplo = ''; actualizarUI(); recalcular(); });
    document.querySelectorAll('.sel-ejemplo').forEach(s => s.addEventListener('change', (e) => elegirEjemplo(e.target.value)));
    $('btn-reiniciar').addEventListener('click', reiniciar);
    // ⚙ vista
    [['check-vectores', 'vectores'], ['check-marcas', 'marcas'], ['check-pendiente', 'pendiente'], ['check-area', 'area'], ['check-anterior', 'anterior'], ['check-pausar', 'pausar']].forEach(([id, k]) => {
        $(id).addEventListener('change', (e) => { S.vista[k] = e.target.checked; if (k === 'anterior' && !S.vista.anterior) S.prev = null; });
    });
    $('btn-pantalla').addEventListener('click', () => {
        try {
            if (!document.fullscreenElement && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
            else if (document.fullscreenElement) document.exitFullscreen();
        } catch (err) { /* nada */ }
    });
    // instante
    const sl = $('slider-instante');
    sl.addEventListener('input', () => irA(+sl.value / 10));
    $('btn-menos').addEventListener('click', () => irA(Math.ceil(S.t - 1e-6) - 1));
    $('btn-mas').addEventListener('click', () => irA(Math.floor(S.t + 1e-6) + 1));
    // la línea del instante se arrastra sobre las gráficas; en «Muévelo tú», el móvil sobre la calle
    cv.style.touchAction = 'pan-y';
    cv.addEventListener('pointerdown', (e) => {
        const p = coordsLienzo(e), g = graficaEn(p);
        if (S.modo === 'mano' && enCalle(p) && !S.mano.terminado) {
            const V = vista();
            S.mano.arrastre = true; S.mano.destino = (p.x - V.pad) / V.PX + PISTA.min;
            empezarGrabacion();
            cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
            e.preventDefault();
            return;
        }
        if (!g) return;
        S.arrastre = g; moverInstante(p, g);
        cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
    });
    cv.addEventListener('pointermove', (e) => {
        const p = coordsLienzo(e);
        if (S.mano.arrastre) { const V = vista(); S.mano.destino = (p.x - V.pad) / V.PX + PISTA.min; return; }
        if (S.arrastre) { moverInstante(p, S.arrastre); return; }
        cv.style.cursor = graficaEn(p) ? 'ew-resize' : S.modo === 'mano' && enCalle(p) ? 'grab' : 'default';
    });
    const soltarP = () => { S.arrastre = false; S.mano.arrastre = false; };
    cv.addEventListener('pointerup', soltarP); cv.addEventListener('pointercancel', soltarP);
    // «Copia la gráfica»
    $('select-reto').addEventListener('change', (e) => elegirReto(parseInt(e.target.value, 10) || 0));
    $('btn-pista').addEventListener('click', () => {
        const c = S.copia;
        if ((c.intentos[c.n] || 0) >= 3 && !(c.res && c.res.ok)) { verSolucion(); return; }
        c.pista = !c.pista; c.res = null;
        if (S.estado === 'fin') setEstado('pausa');
        actualizarPista();
    });
    $('btn-add-tramo').addEventListener('click', () => {
        const c = S.copia; if (c.tramos.length >= 4) return;
        const usado = c.tramos.reduce((a, t) => a + t.dur, 0);
        c.tramos.push({ dur: Math.max(1, Math.min(10, 20 - usado)) || 5, val: 0 });
        pintarTramos(); recalcular(false);
        const ins = document.querySelectorAll('#tramos .t-dur'); if (ins.length) ins[ins.length - 1].focus();
    });
    $('btn-comprobar').addEventListener('click', comprobarCopia);
    ['num-x0', 'num-v0'].forEach(id => $(id).addEventListener('input', (e) => {
        const v = parseFloat(String(e.target.value).replace(',', '.'));
        if (!isFinite(v)) return;
        if (id === 'num-x0') S.copia.x0 = Math.max(-20, Math.min(100, v)); else S.copia.v0 = Math.max(-10, Math.min(10, v));
        S.copia.res = null; recalcular(false);
    }));
    // «Muévelo tú»
    $('select-seguir').addEventListener('change', (e) => { S.mano.seguir = parseInt(e.target.value, 10) || 0; nuevaGrabacion(); });
    $('btn-grabar').addEventListener('click', () => { nuevaGrabacion(); cv.focus(); anunciar({ tag: 'listo-' + Date.now(), txt: i18n.t('Listo para grabar: mueve el móvil.') }); });
    // gráficas ampliables
    ['gx', 'gv', 'ga'].forEach(k => $('zoom-' + k).addEventListener('click', () => ampliar(k)));
    $('zoom-cerrar').addEventListener('click', () => { if (S.zoom) ampliar(S.zoom); });
    // paneles
    iniciarPopover('btn-ayuda', 'panel-ayuda');
    iniciarPopover('btn-ecuaciones', 'panel-ecuaciones');
    iniciarPopover('btn-enlace', 'panel-enlace');
    $('btn-enlace').addEventListener('click', () => { if (!$('panel-enlace').hidden) abrirEnlace(); });
    $('btn-copiar-enlace').addEventListener('click', () => { $('enlace-url').select(); try { navigator.clipboard.writeText($('enlace-url').value); } catch (e) { document.execCommand && document.execCommand('copy'); } $('enlace-titulo').textContent = '✓ ' + i18n.t('Enlace copiado: abre la simulación tal como está ahora'); });
    $('btn-ecuaciones').addEventListener('click', actualizarEcuaciones);
    $('btn-copiar').addEventListener('click', () => {
        const filas = [...$('tabla-valores').querySelectorAll('tr')].map(tr => [...tr.children].map(td => td.textContent).join('\t')).join('\n');
        try { navigator.clipboard.writeText(filas); $('btn-copiar').textContent = '✓ ' + i18n.t('Copiada'); } catch (e) { /* nada */ }
        setTimeout(() => { $('btn-copiar').textContent = i18n.t('Copiar tabla'); }, 1800);
    });
    document.querySelectorAll('[data-reenvia]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); $(b.dataset.reenvia).click(); }));
    $('btn-borrar-si').addEventListener('click', () => { try { localStorage.removeItem(CLAVE_RETOS); } catch (e) { /* nada */ } poblarSelectReto(); setTimeout(() => RETOS_ESCENA.pintar(), 0); });
    // teclado: espacio (iniciar o pausar), «,» y «.» (paso a paso), R (reiniciar), Esc (gráfica ampliada), ← → (Muévelo tú)
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && S.zoom && !document.querySelector('.panel-flotante:not([hidden]), .panel-retos:not([hidden])')) { ampliar(S.zoom); return; }
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (S.modo === 'mano' && document.activeElement === cv && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
            e.preventDefault();
            TECLAS[e.key === 'ArrowLeft' ? 'izq' : 'der'] = true; TECLAS.rapido = e.shiftKey;
            if (!S.mano.terminado) empezarGrabacion();
            return;
        }
        if (e.target.closest('input, select, textarea')) return;
        if (e.key === ',' ) { e.preventDefault(); paso(-0.1); return; }
        if (e.key === '.') { e.preventDefault(); paso(0.1); return; }
        if (e.target.closest('button, summary, a')) return;
        if (e.key === ' ') { e.preventDefault(); playPausa(); }
        else if (e.key === 'r' || e.key === 'R') reiniciar();
    });
    document.addEventListener('keyup', (e) => {
        if (e.key === 'ArrowLeft') TECLAS.izq = false;
        if (e.key === 'ArrowRight') TECLAS.der = false;
        TECLAS.rapido = e.shiftKey;
    });
    // en los carriles, las flechas pasan a la opción vecina
    document.querySelectorAll('.carril[role="radiogroup"], .carril[role="tablist"]').forEach(grupo => {
        grupo.addEventListener('keydown', (e) => {
            const pasoK = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
            if (!pasoK) return;
            const bs = [...grupo.querySelectorAll('.carril-btn')].filter(x => x.offsetParent), i = bs.indexOf(document.activeElement);
            if (i < 0) return;
            e.preventDefault(); const b = bs[(i + pasoK + bs.length) % bs.length]; b.focus(); b.click();
        });
    });
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => { fitCanvas(); colocarSello(); }); document.querySelectorAll('.barra-sup, .barra-sus').forEach(n => ro.observe(n)); }
    document.addEventListener('fullscreenchange', () => { $('btn-pantalla').setAttribute('aria-pressed', String(!!document.fullscreenElement)); setTimeout(() => { fitCanvas(); colocarSello(); }, 100); });
    document.querySelectorAll('.theme-opt').forEach(b => b.addEventListener('click', () => { try { localStorage.setItem('sim-cinematica-tema', b.dataset.theme); } catch (e) { /* nada */ } }));
    const t = temaActual(), clave = { pizarra: 'dark', dia: 'light', marca: 'marca', contraste: 'contrast' }[t];
    document.querySelectorAll('.theme-opt').forEach(b => b.classList.toggle('active', b.dataset.theme === clave));
}
// Dirección con ajustes: los parámetros de la versión anterior (fichas del alumnado) y los del «Enlace para clase»
function aplicarUrl() {
    const q = new URLSearchParams(location.search);
    const si = (v) => ['1', 'si', 'sí', 'true'].includes(v);
    const num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : null; };
    let tUrl = null, pausa = false;
    const casilla = (id) => (v) => { const el = $(id); if (el && el.checked !== si(v)) el.click(); };
    const deslizador = (id) => (v) => { const n = num(v); if (n === null) return; const el = $(id); el.value = String(n); el.dispatchEvent(new Event('input', { bubbles: true })); };
    aplicarParametrosUrl({
        tema:      (v) => { const k = { simulaciencia: 'marca', marca: 'marca', claro: 'light', oscuro: 'dark', contraste: 'contrast' }[v]; const b = k && document.querySelector(`.theme-opt[data-theme="${k}"]`); if (b) b.click(); },
        modo:      (v) => { const k = { explorar: 'explorar', retos: 'copia', copia: 'copia', mano: 'mano' }[v]; if (k) cambiarModo(k); },
        ejemplo:   (v) => { const k = v === 'sube' ? 'gira' : v; if (EJEMPLOS[k] && S.modo === 'explorar') elegirEjemplo(k); },
        reto:      (v) => { const n = v === 'libre' ? 0 : parseInt(v, 10); if (n >= 0 && n <= 10) { if (S.modo !== 'copia') cambiarModo('copia'); elegirReto(n); } },
        tipo:      (v) => { const b = document.querySelector(`[data-tipo="${v}"]`); if (b && S.tipo !== v) b.click(); },
        x0:        (v) => { if (S.modo === 'copia') { $('num-x0').value = v.replace(',', '.'); $('num-x0').dispatchEvent(new Event('input')); } else deslizador('slider-x0')(v); },
        v:         (v) => { if (S.modo === 'copia') { $('num-v0').value = v.replace(',', '.'); $('num-v0').dispatchEvent(new Event('input')); } else deslizador('slider-v0')(v); },
        a:         deslizador('slider-a'),
        para:      (v) => { if (S.para !== si(v)) $('sw-para').click(); },
        tramos:    (v) => {
            if (S.modo !== 'copia') return;
            const t = v.split(/[;,]/).map(p => p.split(':').map(n => parseFloat(n))).filter(p => p.length === 2 && p.every(isFinite));
            if (!t.length) return;
            S.copia.tramos = t.slice(0, 4).map(([dur, val]) => ({ dur: Math.max(0.5, Math.min(20, dur)), val }));
            pintarTramos(); recalcular(false);
        },
        seguir:    (v) => { const n = parseInt(v, 10); if (n >= 0 && n <= 3) { $('select-seguir').value = String(n); S.mano.seguir = n; if (S.modo === 'mano') nuevaGrabacion(); } },
        movil:     (v) => { const b = document.querySelector(`[data-movil="${v}"]`); if (b) b.click(); },
        marcas:    casilla('check-marcas'),
        pendiente: casilla('check-pendiente'),
        area:      casilla('check-area'),
        anterior:  casilla('check-anterior'),
        pausar:    casilla('check-pausar'),
        vectores:  casilla('check-vectores'),
        graficas:  () => {},   // ahora las tres siempre a la vista
        velocidad: (v) => { const n = num(v); const b = n && document.querySelector(`[data-ritmo="${n}"]`); if (b) b.click(); },
        ritmo:     (v) => { const n = num(v); const b = n && document.querySelector(`[data-ritmo="${n}"]`); if (b) b.click(); },
        t:         (v) => { tUrl = num(v); },
        pausa:     (v) => { pausa = si(v); },
        retos:     (v) => { if (si(v)) abrirRetos(); },
    });
    if (tUrl !== null && S.mov && S.modo !== 'mano') {
        const ant = S.vista.pausar; irA(tUrl); S.vista.pausar = ant;
        if (!pausa && S.t < S.mov.T) setEstado('marcha');
    }
    if (q.has('modo') || q.has('reto')) { rehacerComposicion(); setTimeout(ajustarAltoMandos, 0); }
}

// ═════════ SELLO simulaciencia.es ═════════
// En escritorio, en vertical en el margen izquierdo junto a la escena si cabe; si no, abajo.
function colocarSello() {
    const a = document.querySelector('.sc-sello'), esc = $('escena');
    if (!a || !esc) return;
    const panel = a.offsetParent || esc.parentElement;
    const re = esc.getBoundingClientRect(), rp = panel.getBoundingClientRect();
    const libre = re.left - rp.left, alto = a.offsetHeight || 22, largo = a.offsetWidth || 130;
    if (!esMovil() && libre >= alto + 16) {
        a.classList.add('sc-vertical');
        const cx = libre - 10 - alto / 2;
        const cy = re.top - rp.top + re.height * 0.4;
        Object.assign(a.style, { left: (cx - largo / 2) + 'px', top: (cy - alto / 2) + 'px', right: 'auto', bottom: 'auto', transform: 'rotate(-90deg)' });
    } else {
        a.classList.remove('sc-vertical');
        ['left', 'top', 'right', 'bottom', 'transform'].forEach(k => { a.style[k] = ''; });
    }
}
