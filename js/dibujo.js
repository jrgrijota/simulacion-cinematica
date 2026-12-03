// ═══════════════════════════════════════════════════════════════════
//  DIBUJOS DE LA ESCENA DE CINEMÁTICA («Gráficas del movimiento»)
//  Cada objeto del boceto aprobado (capturas/escena-cinematica/boceto.html),
//  pasado a p5 con sus mismas coordenadas, contornos, degradados y brillos.
//  Una sola perspectiva: alzado lateral de una calle recta, con la luz desde
//  arriba a la izquierda. Usa las primitivas de js/dibujo-comun.js (forma, R,
//  E, T…). Todo se dibuja sobre cx2(): así vale también para el lienzo
//  auxiliar del fondo (que se guarda en caché) y para los iconos.
// ═══════════════════════════════════════════════════════════════════

const INK = '#071a2b';

// Colores fijos de la escena (x en lila, v en verde, a en rosa)
Object.assign(CF, {
    X: '#c99bff', V: '#5ee89a', A: '#ff7d8a',
    headBg: '#0e2238', headEdge: '#9fb9cc', chip: '#0b2236',
    sello: '#a5281b', selloFondo: '#fff6d6', papelTinta: '#3b2a05', acera: '#3d3428',
});

// Degradados del boceto (en unidades de la caja de cada forma)
Object.assign(GR, {
    cielo:    ['l', [0, 0, 0, 1], [[0, '#2a6b9e'], [0.62, '#5f9fcb'], [1, '#a7d2ec']]],
    vidrio:   ['l', [0, 0, 1, 1], [[0, '#cfeaff'], [0.45, '#7fb8e0'], [1, '#3c7aa8']]],
    bordillo: ['l', [0, 0, 0, 1], [[0, '#d9e0e6'], [1, '#9aa8b4']]],
    asfalto:  ['l', [0, 0, 0, 1], [[0, '#3d4a56'], [1, '#28323c']]],
    cinta:    ['l', [0, 0, 0, 1], [[0, '#ffe066'], [0.5, '#ffd23f'], [1, '#e9b405']]],
    crono:    ['l', [0, 0, 0, 1], [[0, '#fbfdff'], [0.6, '#e3ebf2'], [1, '#c3d0dc']]],
    carro:    ['l', [0, 0, 0, 1], [[0, '#5cc0f5'], [0.55, '#2a86c9'], [1, '#1b5d93']]],
    cristal:  ['l', [0, 0, 1, 1], [[0, '#e6f6ff'], [0.5, '#9ccbea'], [1, '#4f86b0']]],
    llanta:   ['r', [0.4, 0.35, 0.8], [[0, '#ffffff'], [0.5, '#c3ced8'], [1, '#6d7d8b']]],
    acera:    ['l', [0, 0, 0, 1], [[0, '#c9c1b4'], [1, '#a99f90']]],
    aceraF:   ['l', [0, 0, 0, 1], [[0, '#b9b2a6'], [1, '#9b9385']]],
    kiosco:   ['l', [0, 0, 1, 0], [[0, '#3f9a74'], [1, '#2a7356']]],
    farola:   ['l', [0, 0, 1, 0], [[0, '#55697b'], [0.4, '#9fb2c2'], [1, '#3e5162']]],
});

// ── Utilidades ─────────────────────────────────────────────────────
const fx = (n, d = 2) => i18n.num(n, d);
// Número con el signo menos tipográfico («−2,0»); −0 se escribe 0
const n1 = (v, d = 1) => (v < -0.5 * Math.pow(10, -d) ? '−' : '') + i18n.num(Math.abs(v), d);
function grupo(o, fn) {
    const c = cx2(); c.save();
    if (o.x || o.y) c.translate(o.x || 0, o.y || 0);
    if (o.rot) c.rotate(o.rot * Math.PI / 180);
    if (o.sx || o.sy) c.scale(o.sx || 1, o.sy || 1);
    else if (o.s && o.s !== 1) c.scale(o.s, o.s);
    if (o.op != null) c.globalAlpha *= o.op;
    fn(); c.restore();
}
function TL(x, y, s, o) {
    const ctx = cx2(), ls = o.ls || 0;
    if (ls && 'letterSpacing' in ctx) { ctx.letterSpacing = ls + 'px'; T(x, y, s, o); ctx.letterSpacing = '0px'; }
    else T(x, y, s, o);
}
// caber y partir miden texto: se memorizan (se vacía al cargar fuentes o cambiar de móvil a escritorio)
const _MEDIDAS_TXT = new Map();
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => _MEDIDAS_TXT.clear());
function _medida(tipo, s, w, o, calc) {
    const k = tipo + '|' + s + '|' + Math.round(w * 4) + '|' + (o.fs || 16) + '|' + (o.w || 500) + '|' + (o.sys ? 1 : 0) + '|' + (typeof LAY !== 'undefined' && LAY && LAY.movil ? 1 : 0) + '|' + (THEME.fun ? 1 : 0);
    let r = _MEDIDAS_TXT.get(k);
    if (r === undefined) { if (_MEDIDAS_TXT.size > 600) _MEDIDAS_TXT.clear(); r = calc(); _MEDIDAS_TXT.set(k, r); }
    return r;
}
function caber(s, w, o) {
    return _medida('c', s, w, o, () => { let fs = o.fs; while (fs > 9 && anchoT(s, Object.assign({}, o, { fs })) > w) fs -= 0.5; return fs; });
}
function partir(txt, w, o) {
    return _medida('p', txt, w, o, () => {
        const pal = pegarUnidades(txt).split(/[ \t\n]+/), out = []; let l = '';
        for (const p of pal) { const pr = l ? l + ' ' + p : p; if (l && anchoT(pr, o) > w) { out.push(l); l = p; } else l = pr; }
        if (l) out.push(l);
        return out;
    });
}

// ── Piezas de interfaz dibujadas ───────────────────────────────────
function card(x, y, w, h, r = 24, fill) {
    if (THEME.fun) forma(R(x + 4, y + 5, w, h, r), { f: INK, op: 0.55 });
    forma(R(x, y, w, h, r), { f: fill || THEME.cardBg, s: THEME.cardEdge, sw: 1.5 });
}
function chispaB(x, y, r) {
    let p = '';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8, rr = i % 2 ? r * 0.42 : r; p += `${i ? 'L' : 'M'}${x + Math.cos(a) * rr} ${y + Math.sin(a) * rr}`; }
    forma(p + 'Z', { f: CF.cam, s: INK, sw: 1.8, lj: 'round' });
}
// Rótulo en píldora oscura (dentro de la escena: colores fijos). claro: sobre la acera
function chip(x, y, lab, col, fs = 14.5, claro) {
    const w = anchoT(lab, { fs, w: 600 }) + 18, h = fs + 9;
    forma(R(x - w / 2, y - h / 2, w, h, h / 2), claro ? { f: '#f2ece2', fo: 0.95, s: col, sw: 1.8 } : { f: CF.chip, fo: 0.92, s: col, sw: 1.8 });
    T(x, y + fs * 0.36, lab, { fs, w: 600, a: 'middle', c: col });
    return w;
}
function flecha(x1, y1, x2, y2, col, w = 2.4, hd = 9, borde) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const p = (t) => [x2 - hd * Math.cos(a + t), y2 - hd * Math.sin(a + t)];
    const ex = x2 - hd * 0.7 * Math.cos(a), ey = y2 - hd * 0.7 * Math.sin(a);
    const tri = P([x2, y2], p(0.45), p(-0.45));
    if (borde) {
        forma(`M${x1} ${y1}L${ex} ${ey}`, { s: INK, sw: w + 3.5, lc: 'round' });
        forma(tri, { f: INK, s: INK, sw: 3.5, lj: 'round' });
    }
    forma(`M${x1} ${y1}L${ex} ${ey}`, { s: col, sw: w, lc: 'round' });
    forma(tri, { f: col, s: col, sw: 1, lj: 'round' });
}
// Vector horizontal con borde de tinta y su letra con halo, en la punta
function vectorH(x, y, dx, col, lab, fs = 15) {
    if (Math.abs(dx) < 5) return;
    flecha(x, y, x + dx, y, col, 3.6, 12, true);
    T(x + dx + (dx > 0 ? 14 : -14), y + 5, lab, { fs, w: 700, a: 'middle', c: col, borde: INK, bw: 4 });
}
// Sello del momento clave (doble borde, girado −5°)
function selloEsc(x, y, t, sub, m, t0) {
    const w = m ? 250 : 316, h = m ? 68 : 82;
    const k = salto(t0);
    grupo({ x: x + w / 2, y: y + h / 2, rot: -5, s: k }, () => {
        grupo({ x: -w / 2, y: -h / 2 }, () => {
            forma(R(3, 4, w, h, 10), { f: INK, op: 0.35 });
            forma(R(0, 0, w, h, 10), { f: CF.selloFondo, s: CF.sello, sw: 3.5 });
            forma(R(5, 5, w - 10, h - 10, 7), { s: CF.sello, sw: 1.2 });
            TL(w / 2, m ? 31 : 38, t, { fs: caber(t, w - 24, { fs: m ? 19 : 23, w: 700 }), w: 700, a: 'middle', c: CF.sello, ls: 1.2 });
            T(w / 2, m ? 53 : 63, sub, { fs: caber(sub, w - 22, { fs: m ? 13 : 15, w: 600 }), w: 600, a: 'middle', c: CF.sello });
        });
    });
}
// Anillo amarillo con dos chispas (momento clave sobre el móvil)
function anillo(x, y, r) {
    forma(E(x, y, r, r), { s: INK, sw: 7 });
    forma(E(x, y, r, r), { s: CF.cam, sw: 3.5 });
    chispaB(x + r * 0.95, y - r * 0.85, 8); chispaB(x - r * 0.95, y + r * 0.6, 6);
}
// Rótulo gris de la escena (qué es cada cosa)
function rotuloEsc(x, y, t, fs = 13.5) {
    const lf = letraLegible(fs), w = anchoT(t, { fs, sys: true }) + 22, h = lf + 12;
    forma(R(x, y, w, h, h / 2), { f: '#0b2236', fo: 0.72 });
    T(x + 11, y + lf + 3.5, t, { fs, c: '#cfe3f3', sys: true });
}
// Cronómetro de pizarra, de frente
function cronometro(x, y, t, sc = 1) {
    grupo({ x, y, s: sc }, () => {
        forma(R(22, -7, 18, 9, 3), { f: '#9aaab8', s: INK, sw: 2.2 });
        forma(R(72, -7, 18, 9, 3), { f: '#ff8a6a', s: INK, sw: 2.2 });
        forma(R(4, 5, 112, 58, 14), { f: INK, op: 0.5 });
        forma(R(0, 0, 112, 58, 14), { f: 'g:crono', bb: [0, 0, 112, 58], s: INK, sw: 3 });
        forma(R(10, 9, 92, 40, 8), { f: CF.headBg, s: CF.headEdge, sw: 2 });
        forma(R(14, 12, 34, 4, 2), { f: '#fff', op: 0.12 });
        T(56, 37, t, { fs: 22, w: 700, a: 'middle', c: '#fff' });
    });
}
// Velocímetro: marca la rapidez (sin signo), en km/h
function velocimetro(cx, cy, r, kmh, max, etq) {
    forma(E(cx + 3, cy + 4, r, r), { f: INK, op: 0.45 });
    forma(E(cx, cy, r, r), { f: 'g:crono', bb: [cx - r, cy - r, 2 * r, 2 * r], s: INK, sw: 3 });
    forma(E(cx, cy, r - 7, r - 7), { f: CF.headBg, s: CF.headEdge, sw: 1.6 });
    const a0 = Math.PI * 0.8, a1 = Math.PI * 2.2, ang = (v) => a0 + (a1 - a0) * v / max;
    let fino = '', grueso = '';
    for (let k = 0; k <= 8; k++) {
        const v = max * k / 8, a = ang(v), big = k % 2 === 0, r2 = r - (big ? 16 : 13);
        const d = `M${cx + Math.cos(a) * (r - 9)} ${cy + Math.sin(a) * (r - 9)}L${cx + Math.cos(a) * r2} ${cy + Math.sin(a) * r2}`;
        if (big) grueso += d; else fino += d;
        if (big && k > 0 && k < 8) T(cx + Math.cos(a) * (r - 24), cy + Math.sin(a) * (r - 24) + 3.5, String(Math.round(v)), { fs: 9.5, w: 600, a: 'middle', c: '#b5d3ec', sys: true });
    }
    forma(grueso, { s: '#dbe9f5', sw: 2 });
    forma(fino, { s: '#dbe9f5', sw: 1.2 });
    const a = ang(Math.min(kmh, max));
    forma(`M${cx} ${cy}L${cx + Math.cos(a) * (r - 12)} ${cy + Math.sin(a) * (r - 12)}`, { s: '#ff7a59', sw: 3, lc: 'round' });
    forma(E(cx, cy, 4, 4), { f: '#dbe9f5', s: INK, sw: 1.5 });
    T(cx, cy + r * 0.62, String(Math.round(kmh)), { fs: 13, w: 700, a: 'middle', c: '#fff', sys: true });
    T(cx, cy + r * 0.62 + 11, 'km/h', { fs: 8.5, w: 600, a: 'middle', c: '#b5d3ec', sys: true });
    T(cx, cy + r + 17, etq, { fs: 12.5, w: 700, a: 'middle', c: '#0b2236', borde: 'rgba(255,255,255,.55)', bw: 3 });
}

// ═════════ MÓVILES ═════════
// Coche de perfil, con el morro hacia +x (en marcha atrás va de culo). L: largo en px.
function coche(cx, yW, L, op = 1) {
    const k = L / 80;
    grupo({ x: cx, y: yW, s: k, op }, () => {
        forma(E(0, 1, 42, 4), { f: INK, op: 0.35 });
        forma('M-40 -9C-41 -16 -40 -21 -36 -23L-24 -25L-16 -36C-14 -38 -12 -39 -9 -39H12C15 -39 17 -38 19 -36L28 -25L37 -22C40 -21 41 -18 41 -14V-9C41 -7 40 -6 38 -6H-38C-39 -6 -40 -7 -40 -9Z',
            { f: 'g:carro', bb: [-41, -39, 82, 33], s: INK, sw: 2.6, lj: 'round' });
        forma('M-34 -21L-24 -23', { s: '#bfe6ff', sw: 2, lc: 'round', op: 0.8 });
        forma('M-13 -37H11', { s: '#bfe6ff', sw: 2, lc: 'round', op: 0.7 });
        // ventanillas
        forma('M-20 -26L-13.5 -35H-3V-26Z', { f: 'g:cristal', bb: [-20, -35, 17, 9], s: INK, sw: 1.8, lj: 'round' });
        forma('M1 -26V-35H11C13 -35 14 -34 15.5 -32.5L22 -26Z', { f: 'g:cristal', bb: [1, -35, 21, 9], s: INK, sw: 1.8, lj: 'round' });
        forma('M-11 -33L-8 -28M4 -33L7 -28', { s: '#fff', sw: 1.6, op: 0.7, lc: 'round' });
        // puerta y tirador
        forma('M-1 -25V-8', { s: INK, sw: 1.2, op: 0.55 });
        forma(R(3, -21, 6, 2, 1), { f: '#0f3d63' });
        // faro delantero (+x) y piloto trasero
        forma('M35 -20H40V-15H36Z', { f: '#fff3b0', s: INK, sw: 1.5, lj: 'round' });
        forma(R(-41, -20, 4, 6, 1.5), { f: '#ff5a4f', s: INK, sw: 1.4 });
        forma('M-41 -11H41', { s: '#123f66', sw: 2, op: 0.7 });
        // ruedas
        [-24, 25].forEach(wx => {
            forma(`M${wx - 12} -8A12 12 0 0 1 ${wx + 12} -8`, { f: '#0e2b45', s: INK, sw: 2 });
            forma(E(wx, -8.5, 9, 9), { f: '#26313b', s: INK, sw: 2.4 });
            forma(E(wx, -8.5, 4.6, 4.6), { f: 'g:llanta', bb: [wx - 4.6, -13.1, 9.2, 9.2], s: INK, sw: 1.4 });
            forma(E(wx, -8.5, 1.3, 1.3), { f: INK });
        });
    });
}
// Persona de perfil. dir = 1 mira hacia +x; pose: 'paso' (fase 0 o 1: piernas cruzadas) o 'quieta'
function persona(cx, yW, h, dir = 1, pose = 'paso', fase = 0, op = 1) {
    const k = h / 64;
    grupo({ x: cx, y: yW, sx: k * dir, sy: k, op }, () => {
        forma(E(0, 0.5, 15, 2.6), { f: INK, op: 0.35 });
        let piernas = pose === 'paso' ? ['M0 -27L-7 -14L-11 -2', 'M0 -27L5 -14L9 -2'] : ['M-1 -27L-2 -14L-3 -2', 'M1 -27L3 -14L4 -2'];
        let pies = pose === 'paso' ? [[-11, -2], [9, -2]] : [[-3, -2], [4, -2]];
        if (pose === 'paso' && fase) { piernas = ['M0 -27L-3 -14L-6 -2', 'M0 -27L2 -14L4 -2']; pies = [[-6, -2], [4, -2]]; }
        piernas.forEach((d, i) => {
            forma(d, { s: INK, sw: 7.5, lc: 'round', lj: 'round' });
            forma(d, { s: i ? '#33497a' : '#2a3d66', sw: 4.6, lc: 'round', lj: 'round' });
        });
        pies.forEach(([x, y]) => forma(`M${x - 3} ${y - 1}H${x + 5}C${x + 7} ${y - 1} ${x + 7} ${y + 2} ${x + 5} ${y + 2}H${x - 3}Z`, { f: '#1b2430', s: INK, sw: 1.6, lj: 'round' }));
        // brazo de atrás
        const bA = pose === 'paso' ? (fase ? 'M0 -44L-3 -36L-4 -29' : 'M0 -44L-6 -36L-9 -29') : 'M0 -44L1 -36L1 -29';
        forma(bA, { s: INK, sw: 6.5, lc: 'round', lj: 'round' });
        forma(bA, { s: '#23727e', sw: 3.8, lc: 'round', lj: 'round' });
        // tronco (chaqueta) y mochila
        forma('M-6 -47C-6 -50 -3 -52 0 -52C4 -52 7 -50 7 -46L6 -27H-5Z', { f: '#2f8f9d', s: INK, sw: 2.2, lj: 'round' });
        forma('M-3 -48L-3 -30', { s: '#6cc3cf', sw: 1.6, op: 0.7, lc: 'round' });
        forma('M-6 -48H-11C-12 -48 -13 -47 -13 -45V-33C-13 -32 -12 -31 -11 -31H-6Z', { f: '#e8913a', s: INK, sw: 2, lj: 'round' });
        // brazo de delante
        const bD = pose === 'paso' ? (fase ? 'M1 -44L4 -37L5 -30' : 'M1 -44L7 -37L11 -31') : 'M1 -44L3 -36L4 -29';
        forma(bD, { s: INK, sw: 6.5, lc: 'round', lj: 'round' });
        forma(bD, { s: '#2f8f9d', sw: 3.8, lc: 'round', lj: 'round' });
        // cabeza
        forma(R(-1.5, -55, 4, 4), { f: '#e8b48f' });
        forma(E(1, -59, 6.4, 6.4), { f: '#f1c7a5', s: INK, sw: 2 });
        forma('M-5.5 -59C-6 -65 -1 -67 3 -66C6 -65 8 -63 7.5 -61C4 -62 1 -62 -1 -60C-2 -59 -3 -57 -4 -56Z', { f: '#3a2a22', s: INK, sw: 1.5, lj: 'round' });
        forma(E(4.4, -59.5, 1, 1), { f: INK });
        forma('M7 -58L8.4 -56.5L6.8 -56', { s: INK, sw: 1.1, lj: 'round' });
    });
}

// ═════════ MOBILIARIO DE LA CALLE ═════════
function semaforo(x, yB, luz) {
    forma(R(x - 2.5, yB - 92, 5, 92), { f: 'g:farola', bb: [x - 2.5, yB - 92, 5, 92], s: INK, sw: 1.8 });
    forma(R(x - 10, yB - 128, 20, 46, 5), { f: '#26313b', s: INK, sw: 2.2 });
    forma(`M${x - 12} ${yB - 128}h24`, { s: INK, sw: 2.5, lc: 'round' });
    [['#ff5a4f', 0], ['#ffc93c', 1], ['#46d27a', 2]].forEach(([c, i]) => {
        const on = luz === i, cy = yB - 120 + i * 14;
        forma(E(x, cy, 5, 5), { f: on ? c : '#3d4852', s: INK, sw: 1.3 });
        if (on) { forma(E(x, cy, 10, 10), { f: c, op: 0.25 }); forma(E(x - 1.5, cy - 1.5, 1.6, 1.6), { f: '#fff', op: 0.8 }); }
    });
}
function farola(x, yB) {
    forma(R(x - 2, yB - 104, 4, 104), { f: 'g:farola', bb: [x - 2, yB - 104, 4, 104], s: INK, sw: 1.6 });
    const brazo = `M${x} ${yB - 102}C${x} ${yB - 112} ${x + 8} ${yB - 114} ${x + 16} ${yB - 112}`;
    forma(brazo, { s: INK, sw: 4 });
    forma(brazo, { s: '#9fb2c2', sw: 2 });
    forma(`M${x + 10} ${yB - 112}h13l-2 6h-9z`, { f: '#3e5162', s: INK, sw: 1.6, lj: 'round' });
    forma(`M${x + 12} ${yB - 106}h9`, { s: '#fff3b0', sw: 2 });
}
function kiosco(x, yB) {
    forma(R(x - 26, yB - 52, 52, 52), { f: 'g:kiosco', bb: [x - 26, yB - 52, 52, 52], s: INK, sw: 2.2 });
    forma(R(x - 18, yB - 40, 36, 18), { f: '#fff6d6', s: INK, sw: 1.6 });
    ['#ff7d8a', '#5cc0f5', '#ffd84a', '#c99bff'].forEach((c, i) => forma(R(x - 15 + i * 8.5, yB - 37, 6, 12), { f: c, op: 0.85 }));
    const toldo = `M${x - 32} ${yB - 52}L${x - 26} ${yB - 66}H${x + 26}L${x + 32} ${yB - 52}Z`;
    forma(toldo, { f: '#fff', s: INK, sw: 2, lj: 'round' });
    let rayas = '';
    for (let i = 0; i < 6; i++) rayas += `M${x - 26 + i * 10.4 + 3} ${yB - 66}L${x - 30 + i * 10.8 + 5} ${yB - 52}h5.4L${x - 26 + i * 10.4 + 8} ${yB - 66}z`;
    forma(rayas, { f: '#e2524a', op: 0.9 });
    forma(toldo, { s: INK, sw: 2, lj: 'round' });
    chip(x, yB - 80, i18n.t('quiosco'), '#eef7ff', 12);
}
function banco(x, yB) {
    forma(`M${x - 18} ${yB}V${yB - 10}M${x + 18} ${yB}V${yB - 10}`, { s: INK, sw: 3 });
    forma(R(x - 22, yB - 13, 44, 5, 2), { f: '#a0683e', s: INK, sw: 1.6 });
    forma(R(x - 22, yB - 24, 44, 5, 2), { f: '#b77a4a', s: INK, sw: 1.6 });
}
function arbol(x, yB, h) {
    forma(R(x - 3, yB - h * 0.42, 6, h * 0.42), { f: '#5a3d28', s: INK, sw: 2 });
    nube([[x, yB - h * 0.62, h * 0.3], [x - h * 0.2, yB - h * 0.5, h * 0.2], [x + h * 0.2, yB - h * 0.52, h * 0.21]], '#2f7a5d', 1.2);
    forma(E(x, yB - h * 0.6, h * 0.27, h * 0.27), { f: '#3a8c6b' });
    forma(E(x - h * 0.08, yB - h * 0.72, h * 0.1, h * 0.1), { f: '#6fbf8f', op: 0.6 });
}
function nubeCielo(x, y, k) {
    grupo({ x, y, s: k, op: 0.75 }, () => {
        forma('M0 0H120C128 0 132 -10 124 -16C126 -30 108 -36 98 -28C94 -44 70 -48 60 -34C52 -42 34 -40 32 -26C18 -28 6 -18 10 -8C2 -8 -4 0 0 0Z', { f: '#f4fbff' });
        forma('M14 -4H112', { s: '#d6e9f6', sw: 3, lc: 'round' });
    });
}
// Ciudad lejana (sin contorno: perspectiva aérea)
function ciudad(x0, x1, yG) {
    const alts = [58, 92, 70, 120, 64, 104, 80, 140, 72, 96, 60, 118, 84];
    let x = x0, i = 0, cuerpos = '', ventanas = '';
    while (x < x1) {
        const w = 46 + ((i * 37) % 30), h = alts[i % alts.length];
        cuerpos += R(x, yG - h, w, h);
        for (let yy = yG - h + 10; yy < yG - 10; yy += 14) for (let xx = x + 7; xx < x + w - 8; xx += 11) ventanas += R(xx, yy, 5, 6);
        x += w + 6; i++;
    }
    forma(cuerpos, { f: '#7fb0d4', op: 0.55 });
    forma(ventanas, { f: '#cfe6f6', op: 0.35 });
}
// Fachadas de la calle de enfrente: tres plantas y bajos con tiendas, apagadas por un velo (van detrás)
function fachadas(W, yB, m) {
    const cols = [['#e7c9a0', '#d2ae80'], ['#c98f6b', '#b17552'], ['#efe3cc', '#d9c8a8'], ['#a9bfcf', '#8ea7ba'], ['#d9a3a0', '#c08683'], ['#e3d08c', '#c9b46c']];
    const tiendas = [['#2f7a5d', '#e9f6ef'], ['#a5281b', '#fff6d6'], ['#2a5d8c', '#eaf4fb'], ['#7a4a2c', '#f6efe4']];
    let x = -30, i = 0;
    while (x < W + 30) {
        const w = (128 + ((i * 53) % 58)) * m, pl = 3, hp = 44 * m, hb = 52 * m, h = hb + pl * hp, [c1, c2] = cols[(i * 5) % cols.length];
        forma(R(x, yB - h, w, h), { f: c1 });
        forma(R(x + w - 10 * m, yB - h, 10 * m, h), { f: c2 });
        forma(R(x - 3 * m, yB - h - 8 * m, w + 6 * m, 9 * m), { f: c2, s: '#5d4a3a', sw: 1 });
        forma(`M${x - 3 * m} ${yB - h - 8 * m}h${w + 6 * m}`, { s: '#fff', sw: 1.2, op: 0.5 });
        forma(`M${x} ${yB - hb}h${w}`, { s: c2, sw: 5 * m });
        const nv = Math.max(2, Math.round(w / (46 * m))), gap = w / nv;
        let marcos = '', vidrios = '', parte = '', brillos = '', barandas = '', barH = '', jardin = '';
        for (let p = 0; p < pl; p++) for (let k = 0; k < nv; k++) {
            const wx = x + gap * k + gap / 2 - 10 * m, wy = yB - hb - hp * (p + 1) + 9 * m, ww = 20 * m, wh = 28 * m;
            marcos += R(wx - 2 * m, wy - 2 * m, ww + 4 * m, wh + 3 * m);
            vidrios += R(wx, wy, ww, wh);
            parte += `M${wx + ww / 2} ${wy}V${wy + wh}`;
            brillos += `M${wx + 3 * m} ${wy + 4 * m}l${4 * m} 0`;
            if ((p + k + i) % 2 === 0) {
                barandas += R(wx - 5 * m, wy + wh - 2 * m, ww + 10 * m, 3 * m);
                for (let b = 0; b <= 5; b++) barH += `M${wx - 5 * m + b * (ww + 10 * m) / 5} ${wy + wh - 2 * m}v${-9 * m}`;
                barH += `M${wx - 5 * m} ${wy + wh - 11 * m}h${ww + 10 * m}`;
            }
            if (k === nv - 1 && p === 1 && i % 3 === 1) jardin += R(wx + 2 * m, wy - 1 * m, ww - 4 * m, 10 * m);
        }
        forma(marcos, { f: '#fbf6ec', op: 0.85 });
        forma(vidrios, { f: 'g:vidrio', bb: [x, yB - h, w, h], op: 0.85 });
        forma(parte, { s: '#fbf6ec', sw: 1.6 * m });
        forma(brillos, { s: '#fff', sw: 1.4, op: 0.6 });
        if (barandas) { forma(barandas, { f: '#4a5866' }); forma(barH, { s: '#4a5866', sw: 1.3 }); }
        if (jardin) forma(jardin, { f: '#6ec3a0', op: 0.7 });
        // bajo: escaparate con toldo y puerta
        const [tc, tl] = tiendas[i % tiendas.length], sx = x + 12 * m, sw = w - 24 * m;
        forma(R(sx, yB - hb + 16 * m, sw * 0.62, hb - 16 * m), { f: 'g:vidrio', bb: [sx, yB - hb, sw, hb], op: 0.75, s: '#3d3a36', sw: 1.2 });
        forma(R(sx + sw * 0.7, yB - hb + 14 * m, sw * 0.26, hb - 14 * m), { f: '#5a3d28', s: '#3d3a36', sw: 1.2 });
        forma(E(sx + sw * 0.74, yB - hb * 0.45, 1.6 * m, 1.6 * m), { f: '#e8c86a' });
        forma(`M${sx - 4 * m} ${yB - hb + 4 * m}h${sw * 0.62 + 8 * m}l${-5 * m} ${14 * m}h${-(sw * 0.62 - 2 * m)}z`, { f: tc, s: '#3d3a36', sw: 1.2, lj: 'round' });
        let rt = '';
        for (let k = 0; k < 6; k++) rt += `M${sx + k * sw * 0.62 / 6 + 4 * m} ${yB - hb + 4 * m}l${-1.5 * m} ${14 * m}`;
        forma(rt, { s: tl, sw: 3 * m, op: 0.7 });
        x += w; i++;
    }
    const alto = (52 + 3 * 44 + 12) * m;
    forma(R(-40, yB - alto, W + 80, alto), { f: '#9cc4e2', op: 0.16 });
}

// ═════════ CINTA MÉTRICA (EJE x) ═════════
// De x0 a x1 en la acera; números cada 10 m (cada «cada» m en el móvil)
function cinta(X, x0, x1, yT, th, m, cada) {
    const xa = X(x0) - 6 * m, xb = X(x1) + 6 * m;
    forma(R(xa + 2, yT + 3, xb - xa, th), { f: INK, op: 0.3 });
    forma(R(xa, yT, xb - xa, th), { f: 'g:cinta', bb: [xa, yT, xb - xa, th], s: INK, sw: 2 });
    forma(`M${xa + 2} ${yT + 2.5}H${xb - 2}`, { s: '#fff6c2', sw: 1.4, op: 0.8 });
    let fino = '', grueso = '';
    for (let x = x0; x <= x1 + 1e-9; x += 1) {
        const xx = X(x), big = x % 10 === 0, mid = x % 5 === 0, L = big ? th * 0.62 : mid ? th * 0.45 : th * 0.28;
        if (m < 1 && !mid) continue;     // en el móvil, solo cada 5 m
        const d = `M${xx} ${yT + th}V${yT + th - L}`;
        if (big) grueso += d; else fino += d;
        if (big && (!cada || x % cada === 0)) T(xx, yT + 10.5 * m + (m < 1 ? 1.5 : 0), n1(x, 0), { fs: 10.5 * Math.max(m, 0.9), w: 700, a: 'middle', c: CF.papelTinta, sys: true });
    }
    forma(grueso, { s: '#3b2a05', sw: 1.6 });
    forma(fino, { s: '#3b2a05', sw: 1 });
    T(xb + (m < 1 ? -2 : 9), yT + 12 * m, 'm', { fs: 11 * Math.max(m, 0.9), w: 700, c: CF.papelTinta, sys: true, a: m < 1 ? 'end' : 'start' });
    // origen: raya blanca con borde
    const o = `M${X(0)} ${yT - 4 * m}V${yT + th + 4 * m}`;
    forma(o, { s: INK, sw: 4.5, lc: 'round' });
    forma(o, { s: '#ffffff', sw: 2, lc: 'round' });
}
// Marca ▼ de «dónde estaba» en un segundo
function marcaCinta(x, yT, m, op = 1) {
    forma(`M${x} ${yT - 1}l${-6 * m} ${-9 * m}h${12 * m}z`, { f: CF.X, s: INK, sw: 1.8, lj: 'round', op });
}
