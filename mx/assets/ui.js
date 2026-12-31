/* Utilidades de pantalla: formato en guaraníes y campos que aceptan "3.044.000" o "3044000". */
(function () {
  // formato por país: <html data-pais>
  const P = { py: { loc: "es-PY", pre: "Gs. ", dec: 0, coma: true }, mx: { loc: "es-MX", pre: "$", dec: 2, coma: false } }[document.documentElement.dataset.pais] || {};
  const fmt = new Intl.NumberFormat(P.loc, { maximumFractionDigits: P.dec }), fijo = new Intl.NumberFormat(P.loc, { minimumFractionDigits: P.dec, maximumFractionDigits: P.dec });
  window.PAIS = document.documentElement.dataset.pais;
  window.T = (vos, tu) => PAIS === "py" ? vos : tu;
  window.nf = n => fijo.format(n || 0);
  window.gs = n => (n < 0 ? "−" : "") + P.pre + fijo.format(Math.abs(n || 0));
  window.num = el => { const s = String(el.value || ""); return Number(P.coma ? s.replace(/[^\d,]/g, "").replace(",", ".") : s.replace(/[^\d.]/g, "")) || 0; };
  window.pct = n => (n * 100).toLocaleString(P.loc, { maximumFractionDigits: 2 }) + (P.coma ? " %" : "%");
  // al salir de un campo de dinero, mostrar con puntos de miles
  document.addEventListener("focusout", e => {
    const el = e.target;
    if (el.matches && el.matches("input[data-gs]") && el.value) el.value = fmt.format(window.num(el));
  });
  // compartir el resultado por WhatsApp (solo sale si la persona lo envía)
  document.addEventListener("DOMContentLoaded", () => {
    const caja = document.querySelector("form .resultado"), res = document.getElementById("res");
    if (!caja || !res || caja.closest("form").dataset.documento !== undefined) return;
    const b = document.createElement("a");
    b.className = "compartir"; b.target = "_blank"; b.rel = "noopener"; b.textContent = "Compartir por WhatsApp"; b.href = "https://wa.me/";
    b.addEventListener("click", ev => {
      if (res.textContent.trim() === "–") { ev.preventDefault(); return; }
      const et = caja.querySelector(".etiqueta").textContent.trim(), url = document.querySelector("link[rel=canonical]").href;
      b.href = "https://wa.me/?text=" + encodeURIComponent(`${et.replace(/:$/, "")}: ${res.textContent.trim()}\n${T("Calculá", "Calcula")} el tuyo gratis: ${url}`);
    });
    const ac = document.createElement("div"); ac.className = "acciones"; ac.append(b); caja.append(ac);
  });
  // recalcular en cada cambio
  window.alCambiar = (form, fn) => { form.addEventListener("input", fn); form.addEventListener("change", fn); fn(); };
})();
