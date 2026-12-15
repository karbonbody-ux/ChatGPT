/*
 * Пиксельная графика игры «Построй дом»: дом, лупа с разрезом стены и Александр.
 * Каждый пиксель — квадрат 1×1 в SVG, соседние пиксели одного цвета склеены в полосы.
 * Палитра игры описана в DESIGN.md («Игра „Построй дом“»).
 */
(function (root) {
  const P = {
    sky: '#CFE0E3', skyW: '#2B2622', ground: '#7C9A5B', soil: '#6B4E36', snow: '#FFFDF9',
    pile: '#7D8A93', pileHi: '#B5BFC5', wood: '#C99A62', woodDk: '#9C7142', wool: '#E8C95A', woolDk: '#CFAE3E',
    vapour: '#4F8FC9', membrane: '#EDEDED', room: '#F4EFE7', board: '#B98B5E', boardDk: '#8E6640',
    roof: '#164744', roofHi: '#2E6B66', glass: '#9FC4CF', ring: '#33281F', alarm: '#E5412D', frost: '#DDF1FA',
    drop: '#3F7FC1', mold: '#5E7A3A', wind: '#FFFDF9',
    // Александр
    k: '#1E1E1E', b: '#262626', s: '#E2B48C', e: '#33281F', d: '#4A3324', y: '#C8E63A', g: '#B8BEC2', n: '#2A2A2A', w: '#1A1A1A', p: '#7A6045',
  };

  function Canvas(w, h) { this.w = w; this.h = h; this.px = new Array(w * h).fill(null); }
  Canvas.prototype.set = function (x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = c; };
  Canvas.prototype.rect = function (x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c); };
  Canvas.prototype.map = function (x, y, rows) { rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') this.set(x + i, y + j, P[ch]); })); };
  Canvas.prototype.svg = function (cls, label) {
    let out = '';
    for (let y = 0; y < this.h; y++) {
      let x = 0;
      while (x < this.w) {
        const c = this.px[y * this.w + x];
        let run = 1;
        while (x + run < this.w && this.px[y * this.w + x + run] === c) run++;
        if (c) out += `<rect x="${x}" y="${y}" width="${run}" height="1" fill="${c}"/>`;
        x += run;
      }
    }
    const aria = label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"';
    return `<svg class="${cls}" viewBox="0 0 ${this.w} ${this.h}" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"${aria}>${out}</svg>`;
  };

  // Дом: слева фасад (x 6..70), справа лупа с горизонтальным разрезом стены
  const W = 128, H = 80, GROUND = 62;
  const HOUSE = { x: 8, w: 62, wallTop: 30, wallBot: 55 };
  const LENS = { cx: 100, cy: 36, r: 21 };

  // layers — сколько этапов уже пройдено (0..8); harm — индексы этапов с ошибкой (видны только зимой)
  function scene(layers, winter, harm) {
    const c = new Canvas(W, H);
    const has = (i) => layers > i;
    const bad = (i) => winter && harm.includes(i);
    c.rect(0, 0, W, GROUND, winter ? P.skyW : P.sky);
    c.rect(0, GROUND, W, H - GROUND, P.soil);
    c.rect(0, GROUND, W, 2, winter ? P.snow : P.ground);
    if (winter) for (let i = 0; i < 70; i++) c.set((i * 37) % W, (i * 23) % (GROUND - 2), P.snow);

    const { x: hx, w: hw, wallTop, wallBot } = HOUSE;
    // 0 сваи
    if (has(0)) for (let k = 0; k < 4; k++) {
      const px = hx + 4 + k * 18, tilt = bad(0) && k === 3 ? 2 : 0;
      c.rect(px, wallBot + 3 - tilt, 3, GROUND + 8 - wallBot - 3 + tilt, P.pile);
      c.rect(px, wallBot + 3 - tilt, 3, 1, P.pileHi);
    }
    // 1 обвязка
    if (has(1)) { c.rect(hx, wallBot, hw, 3, P.wood); c.rect(hx, wallBot + 2, hw, 1, P.woodDk); }
    // 2 каркас, 3 утеплитель, 5 ветрозащита, 6 обшивка
    if (has(2)) {
      if (has(3)) c.rect(hx, wallTop, hw, wallBot - wallTop, P.wool);
      if (has(3)) for (let y = wallTop + 1; y < wallBot; y += 3) for (let x = hx + 1; x < hx + hw - 2; x += 4) c.set(x + (y % 2), y, P.woolDk);
      for (let x = hx; x < hx + hw; x += 10) c.rect(x, wallTop, 2, wallBot - wallTop, P.wood);
      c.rect(hx + hw - 2, wallTop, 2, wallBot - wallTop, P.wood);
      c.rect(hx, wallTop, hw, 2, P.wood); c.rect(hx, wallBot - 2, hw, 2, P.wood);
      // проём окна
      c.rect(hx + 22, wallTop + 7, 12, 10, has(6) ? P.glass : (winter ? P.skyW : P.sky));
      c.rect(hx + 21, wallTop + 6, 14, 1, P.woodDk); c.rect(hx + 21, wallTop + 17, 14, 1, P.woodDk);
    }
    if (has(5) && !has(6)) for (let y = wallTop; y < wallBot; y++) for (let x = hx; x < hx + hw; x++) if ((x + y) % 2 === 0 && !(x >= hx + 21 && x < hx + 35 && y >= wallTop + 6 && y <= wallTop + 17)) c.set(x, y, P.membrane);
    if (has(6)) {
      for (let y = wallTop; y < wallBot; y++) {
        if (y >= wallTop + 6 && y <= wallTop + 17) { c.rect(hx, y, 21, 1, (y % 4 === 3) ? P.boardDk : P.board); c.rect(hx + 35, y, hw - 35, 1, (y % 4 === 3) ? P.boardDk : P.board); }
        else c.rect(hx, y, hw, 1, (y % 4 === 3) ? P.boardDk : P.board);
      }
      c.rect(hx + 22, wallTop + 7, 12, 10, P.glass); c.rect(hx + 27, wallTop + 7, 2, 10, P.room);
    }
    // 7 кровля
    if (has(7)) for (let j = 0; j < 20; j++) {
      const y = wallTop - 1 - j, x0 = hx - 4 + j * 1.6, x1 = hx + hw + 4 - j * 1.6;
      if (x1 - x0 < 2) break;
      for (let x = Math.round(x0); x < Math.round(x1); x++) c.set(x, y, (x % 5 === 0) ? P.roofHi : P.roof);
      if (winter && j < 3) for (let x = Math.round(x0); x < Math.round(x1); x++) if (j === 2) c.set(x, y - 1, P.snow);
    }

    // лупа: разрез стены, слева комната, справа улица
    if (has(2)) {
      const { cx, cy, r } = LENS;
      c.rect(cx + 12, cy + 16, 3, 3, P.ring); c.rect(cx + 15, cy + 19, 3, 3, P.ring); c.rect(cx + 18, cy + 22, 4, 4, P.ring);
      const bands = [
        [-r, -15, P.room, 0], [-15, -14, P.vapour, 4], [-14, 2, P.wool, 3], [2, 6, P.wool, 3],
        [6, 7, P.membrane, 5], [7, 9, winter ? P.skyW : P.sky, 6], [9, 14, P.board, 6], [14, r + 1, winter ? P.skyW : P.sky, 99],
      ];
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        let col = winter ? P.skyW : P.sky;
        if (d2 > (r - 2) * (r - 2)) col = P.ring;
        else {
          for (const [a, b, colr, need] of bands) if (dx >= a && dx < b) { col = (need === 99 || need === 0 || has(need)) ? colr : (winter ? P.skyW : P.sky); }
          if (dx >= -14 && dx < 2 && Math.abs(dy) <= 2) col = P.wood;                        // стойка в разрезе
          if (dx >= 2 && dx < 6 && Math.abs(dy) <= 1 && has(3)) col = P.woolDk;               // перекрёстный слой поверх стойки
          if (dx >= 9 && dx < 14 && dy % 4 === 0 && has(6)) col = P.boardDk;
          if (dx >= -14 && dx < 6 && has(3) && (dx + dy * 3) % 7 === 0 && col === P.wool) col = P.woolDk;
        }
        c.set(cx + dx, cy + dy, col);
      }
    }

    // зимние последствия ошибок
    if (winter) {
      const mark = (x, y) => { c.rect(x, y, 3, 7, P.alarm); c.rect(x + 1, y + 1, 1, 3, P.snow); c.rect(x + 1, y + 5, 1, 1, P.snow); };
      const { cx, cy } = LENS;
      if (bad(0)) { for (let i = 0; i < 6; i++) c.set(hx + 58 + (i % 2), GROUND - 1 + i, P.ring); mark(hx + 62, wallBot + 2); }
      if (bad(1)) { for (let i = 0; i < 12; i++) c.set(hx + 3 + i * 5, wallBot + 1 + (i % 2), P.mold); mark(hx - 6, wallBot - 2); }
      if (bad(2)) { for (let i = 0; i < 8; i++) c.set(hx + 44 + (i % 3), wallTop + 3 + i * 2, P.ring); mark(hx + 48, wallTop + 2); }
      if (bad(3)) { for (let i = 0; i < 10; i++) c.set(cx - 6 + (i * 3) % 12, cy - 2 + (i % 5), P.frost); mark(cx - 3, cy - 17); }
      if (bad(4)) { for (let i = 0; i < 8; i++) { c.set(cx - 12 + i * 2, cy + 6 + (i % 3), P.drop); c.set(cx - 12 + i * 2, cy + 7 + (i % 3), P.drop); } mark(cx - 15, cy - 14); }
      if (bad(5)) { for (let i = 0; i < 4; i++) c.rect(cx + 14, cy - 8 + i * 5, 5, 1, P.wind); mark(cx + 5, cy - 18); }
      if (bad(6)) { for (let i = 0; i < 14; i++) c.set(hx + 2 + (i * 9) % 58, wallTop + 2 + (i * 5) % 22, P.mold); mark(hx + 2, wallTop + 3); }
      if (bad(7)) { for (let k = 0; k < 6; k++) c.rect(hx - 2 + k * 12, wallTop, 1, 3 + (k % 3), P.frost); mark(hx + 30, wallTop - 16); }
    }
    return c.svg('bg-scene-svg');
  }

  // Александр: шапка-бини, борода, сигнальная куртка с полосами, чёрный низ, перчатки, сумка
  const ALEX = [
    '.....bbbbbb.....',
    '....bbbbbbbb....',
    '....bbbbbbbb....',
    '....bbbbbbbb....',
    '....ssssssss....',
    '....sesssses....',
    '....ssssssss....',
    '....sdddddds....',
    '....dddddddd....',
    '.....dddddd.....',
    '...yyyddddyyy...',
    '..yyyyyyyyyyyy..',
    '.yyyyyyyyyyyyyy.',
    '.gyyyyyyyyyyyyg.',
    '.yggggggggggggy.',
    '.yyyyyyyyyyyyyy.',
    '.nyyyyyyyyyyyyn.',
    '.nyyyyyyyyyyyyn.',
    '.nkkkkkkkkkkkkn.',
    '.wyyyyyyyyyyppw.',
    '.wnnnnnnnnnnppw.',
    '..yyyyyyyyyyyy..',
    '..yyyyy..yyyyy..',
    '..ggggg..ggggg..',
    '..yyyyy..yyyyy..',
    '..yyyyy..yyyyy..',
    '..nnnnn..nnnnn..',
    '..nnnnn..nnnnn..',
    '.kkkkkk..kkkkkk.',
  ];
  // второй кадр: моргает и машет правой рукой
  const ALEX_WAVE = ALEX.map((row, j) => {
    let r = row;
    if (j === 5) r = '....ssssssss....';
    if (j === 6) r = '....skksskks....';
    if (j >= 7 && j <= 9) r = r.slice(0, 15) + 'w';
    if (j >= 10 && j <= 12) r = r.slice(0, 14) + 'yy';
    if (j >= 16 && j <= 17) r = r.slice(0, 14) + 'y.';
    if (j >= 19 && j <= 20) r = r.slice(0, 14) + 'p.';
    return r;
  });

  function alex(frame, label) {
    const c = new Canvas(16, ALEX.length);
    c.map(0, 0, frame ? ALEX_WAVE : ALEX);
    return c.svg('bg-alex-svg', label);
  }

  const api = { scene, alex, PALETTE: P, ALEX, ALEX_WAVE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BuildGamePixels = api;
})(typeof window !== 'undefined' ? window : globalThis);
