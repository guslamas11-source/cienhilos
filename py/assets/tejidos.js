/* Los tejidos: 100 hilos, cada uno es el 1 %. Dibujos propios en SVG, inspirados en el ñandutí (Paraguay) y el sarape (México). */
window.TEJIDOS = (function () {
  const P = (r, i) => { const a = i / 100 * 2 * Math.PI - Math.PI / 2; return [(r * Math.cos(a)).toFixed(1), (r * Math.sin(a)).toFixed(1)]; };
  // un tramo de tejido por color: rayos, vueltas cruzadas, abanicos y puntilla del borde
  function tramo(d, n) {
    let rayos = "", fino = "", borde = "";
    for (let i = d; i < d + n; i++) {
      rayos += `M${P(112, i)}L${P(250, i)}`;
      for (const [a, b] of [[124, 134], [142, 152], [196, 206], [214, 224]]) fino += `M${P(a, i)}Q${P((a + b) / 2, i + .5)} ${P(b, i + 1)}M${P(b, i)}Q${P((a + b) / 2, i + .5)} ${P(a, i + 1)}`;
      for (const r of [118, 158, 190, 232, 250]) fino += `M${P(r, i)}L${P(r, i + 1)}`;
      fino += `M${P(158, i)}Q${P(182, i + .1)} ${P(190, i + .5)}Q${P(182, i + .9)} ${P(158, i + 1)}`;
      borde += `M${P(250, i)}C${P(284, i - .15)} ${P(284, i + 1.15)} ${P(250, i + 1)}`;
    }
    return { rayos, fino, borde };
  }
  function nanduti(h, orden, color) {
    let d = 0, s = "";
    for (const k of orden) if (h[k]) { const t = tramo(d, h[k]); d += h[k];
      s += `<g fill="none" stroke="${color[k]}" stroke-linecap="round"><path d="${t.rayos}" stroke-width="2.8"/><path d="${t.fino}" stroke-width="1.5"/><path d="${t.borde}" stroke-width="2.4"/></g>`; }
    return s;
  }

  // sarape: 100 hilos verticales con un rombo dentado al centro y flecos
  function sarape(h, orden, color) {
    let i = 0, s = '<g fill="none" stroke-linecap="butt">';
    const D = i => Math.abs(i - 49.5) / 50, y = (k, d) => 262 * (k - d);   // alto del rombo k en la columna a distancia d
    for (const c of orden) for (let n = 0; n < (h[c] || 0); n++, i++) {
      const x = (-272 + (i + .5) * 5.44).toFixed(1), d = Math.round(D(i) * 25) / 25; let fina = "", media = "", gruesa = "";
      const hueco = Math.max(0, y(.5, d)), cortes = [.5, .62, .7, .82, .9, 1.02, 1.1, 1.22, 1.3, 1.42, 1.5, 1.62, 1.7, 1.82, 1.9, 2.1];
      const tramo = (a, b) => b > a ? `M${x} ${a.toFixed(1)}V${b.toFixed(1)}M${x} ${(-a).toFixed(1)}V${(-b).toFixed(1)}` : "";
      cortes.slice(0, -1).forEach((k, q) => { const a = Math.max(hueco, Math.min(262, y(k, d))), b = Math.max(hueco, Math.min(262, y(cortes[q + 1], d))), t = tramo(a, b); if (q % 4 === 0) gruesa += t; else if (q % 2) media += t; else fina += t; });
      fina += `M${x} 264L${(+x + (i % 2 ? 1.6 : -1.6)).toFixed(1)} 292M${x} -264L${(+x + (i % 2 ? 1.6 : -1.6)).toFixed(1)} -292`;
      s += `<g stroke="${color[c]}"><path d="${gruesa}" stroke-width="4.6"/><path d="${media}" stroke-width="2.6" stroke-opacity=".75"/><path d="${fina}" stroke-width="1.3"/></g>`;
    }
    return s + "</g>";
  }
  return { nanduti, sarape };
})();
