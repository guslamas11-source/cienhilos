/* Portada: el sueldo como un tejido de 100 hilos. Lo propio de cada país está en window.PORTADA (portada-pais.js). */
(function () {
  const $ = id => document.getElementById(id), PAISP = window.PORTADA, GASTOS = ["viv", "com", "tra", "cuo", "otr"], ORDEN = ["ips", ...GASTOS, "que"];
  const COLOR = { ips: "#9fb8ae", viv: "#ff7fae", com: "#ffb02e", tra: "#35d0ba", cuo: "#ff6b4a", otr: "#8fb8ff", que: "#ffffff" };
  const NOMBRE = { ips: PAISP.descuento, viv: "Vivienda", com: "Comida", tra: "Transporte", cuo: $("cuo").labels[0].textContent, otr: "Lo demás", que: "Me queda" };
  // reparto en 100 hilos enteros que siempre suman 100 (restos mayores)
  function hilos(v) {
    const t = ORDEN.reduce((a, k) => a + v[k], 0); if (!t) return null;
    const e = ORDEN.map(k => ({ k, x: v[k] / t * 100 })); e.forEach(o => { o.n = Math.floor(o.x); });
    let f = 100 - e.reduce((a, o) => a + o.n, 0);
    [...e].sort((a, b) => (b.x - b.n) - (a.x - a.n)).slice(0, f).forEach(o => o.n++);
    return Object.fromEntries(e.map(o => [o.k, o.n]));
  }
  const dibujo = h => TEJIDOS[PAISP.tejido](h, ORDEN, COLOR);
  let H = null, previo = "";
  function ver() {
    const s = num($("sal")), r = PAISP.neto(s), v = { ips: r.desc }; let g = 0;
    GASTOS.forEach(k => { v[k] = num($(k)); g += v[k]; });
    const queda = r.neto - g; v.que = Math.max(0, queda); H = s || g ? hilos(v) : null;
    $("et").textContent = queda < 0 ? "Te faltan" : "Te queda"; $("res").textContent = Math.round(Math.abs(queda)).toLocaleString(document.documentElement.lang); $("f").classList.toggle("falta", queda < 0);
    $("ips").textContent = gs(r.desc); $("que").textContent = queda < 0 ? T("Gastás de más", "Gastas de más") : gs(queda);
    ORDEN.forEach(k => { $("p-" + k).textContent = H ? H[k] + PAISP.p : ""; });
    const x = H ? dibujo(H) : ""; if (x !== previo) { previo = x; $("tejido").innerHTML = `<title id="desc">${H ? ORDEN.map(k => NOMBRE[k] + " " + H[k] + PAISP.p).join(", ") : "Reparto de tu sueldo"}</title>` + x; }
  }
  alCambiar($("f"), ver);

  // imagen para compartir: solo porcentajes
  async function imagen() {
    if (!H) return; const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const x = c.getContext("2d");
    await document.fonts.ready; x.fillStyle = "#07382d"; x.fillRect(0, 0, 1080, 1350);
    const i = new Image(); i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="780" height="780" viewBox="-300 -300 600 600">${dibujo(H)}</svg>`); await i.decode();
    x.drawImage(i, 150, 170, 780, 780); x.fillStyle = "#fff"; x.textAlign = "center"; const F = (n, t) => { x.font = `${n} ${t}px Gabarito, "Segoe UI", sans-serif`; };
    F(700, 68); x.fillText("Así se reparte mi sueldo", 540, 120); F(700, 92); x.fillText(H.que + PAISP.p, 540, 580); F(500, 34); x.fillText($("f").classList.contains("falta") ? "gasto de más" : "me queda", 540, 632);
    x.textAlign = "left"; ORDEN.filter(k => k !== "que" && H[k]).forEach((k, n) => { const X = 130 + (n % 2) * 450, Y = 1030 + Math.floor(n / 2) * 72; x.fillStyle = COLOR[k]; x.beginPath(); x.arc(X, Y - 12, 14, 0, 7); x.fill(); x.fillStyle = "#fff"; F(500, 36); x.fillText(`${NOMBRE[k]} ${H[k]}${PAISP.p}`, X + 34, Y); });
    x.textAlign = "center"; x.fillStyle = "#ffb02e"; F(700, 38); x.fillText("Cien Hilos", 540, 1300);
    const b = await new Promise(ok => c.toBlob(ok, "image/png")), a = new File([b], PAISP.archivo, { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [a] })) { try { await navigator.share({ files: [a], text: "¿A dónde se va tu sueldo? " + document.querySelector("link[rel=canonical]").href }); return; } catch (e) { if (e.name === "AbortError") return; } }
    const u = document.createElement("a"); u.href = URL.createObjectURL(b); u.download = a.name; u.click();
  }
  const excel = () => { const f = { 6: PAISP.neto(num($("sal"))).neto, 13: num($("viv")), 14: num($("com")), 15: 0, 16: num($("tra")), 17: 0, 18: 0, 20: num($("cuo")), 22: 0, 24: num($("otr")) }, h = {};
    for (const [r, v] of Object.entries(f)) { h["B" + r] = v; h["C" + r] = v; } return DOCS.excel("finanzas-personales", { 1: h }, "Mis finanzas del año"); };
  $("acc").append(DOCS.boton(PAISP.boton, imagen), DOCS.boton("Seguir en Excel", excel));

  // buscador: sin tildes, por palabras
  const llano = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), items = [...document.querySelectorAll(".grupos li")].map(e => [e, llano(e.dataset.k)]);
  $("q").addEventListener("input", () => {
    const p = llano($("q").value).split(/\s+/).filter(x => x.length > 1 && !["de", "el", "la", "mi", "un", "que", "por", "cuanto", "es", "en"].includes(x)); let n = 0;
    items.forEach(([e, k]) => { const ok = p.every(x => k.includes(x)); e.hidden = !ok; n += ok; });
    document.querySelectorAll(".grupo").forEach(g => { g.hidden = !g.querySelector("li:not([hidden])"); }); $("nada").hidden = n > 0;
  });
  $("q").addEventListener("keydown", e => { if (e.key === "Enter") { const a = document.querySelector(".grupos li:not([hidden]) a"); if (a && $("q").value.trim()) location.href = a.href; } });
})();
