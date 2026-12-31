(function () {
  const $ = id => document.getElementById(id), v = id => $(id).value.trim();
  const h = new Date(); $("fec").value = `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, "0")}-${String(h.getDate()).padStart(2, "0")}`;
  const usd = () => v("mon") === "USD", monto = () => usd() ? num($("monto")) : Math.round(num($("monto")));
  const plata = x => usd() ? "US$ " + x.toLocaleString("es-PY", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : gs(x);
  function letras(x) {
    const e = Math.floor(x + 1e-9), c = Math.round((x - e) * 100), l = CPY.enLetras(e), de = /mill(ón|ones)$/.test(l) ? "de " : "";
    if (!usd()) return `guaraníes ${l}`;
    return `${l.replace(/veintiuno$/, "veintiún").replace(/uno$/, "un")} ${de}${e === 1 ? "dólar estadounidense" : "dólares estadounidenses"}${c ? ` con ${String(c).padStart(2, "0")}/100` : ""}`;
  }
  const MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "setiembre", "octubre", "noviembre", "diciembre"];
  const quien = (n, d) => v(n) + (v(d) ? `, con cédula o RUC ${v(d)},` : "");
  function modelo() {
    const x = monto(), falta = !v("de") ? "Poné quién paga." : !v("a") ? "Poné quién recibe el dinero." : !x || x >= 1e12 ? "Poné un monto válido." : !v("con") ? "Poné el concepto del pago." : !v("fec") ? "Poné la fecha del pago." : "";
    $("err").hidden = !falta; $("err").textContent = falta; if (falta) return null;
    const [y, m, d] = v("fec").split("-").map(Number);
    return { titulo: "Recibo de dinero", derecha: [plata(x)], bloques: [
      { t: "par", x: `${v("lug") ? v("lug") + ", " : ""}${d} de ${MES[m - 1]} de ${y}` },
      { t: "par", x: `Yo, ${quien("a", "ad")} recibí de ${quien("de", "ded")} la suma de ${letras(x)} (${plata(x)}).`.replace(/\s+/g, " ").replace(/^(Yo, [^,]+) recibí/, "$1, recibí") },
      { t: "datos", f: [["Concepto", v("con")], ["Forma de pago", v("forma")]] },
      { t: "firma", n: [`Firma de quien recibe: ${v("a")}`, "Aclaración y cédula"] }], pie: "Este recibo no reemplaza una factura ni otro comprobante timbrado." };
  }
  const hacer = fn => async () => { const m = modelo(); if (m) await fn(m, ("Recibo " + v("de") + " " + v("fec")).replace(/[\\/:*?"<>|]/g, "")); };
  $("acc").append(DOCS.boton("Bajar PDF", hacer(DOCS.pdf)), DOCS.boton("Bajar Word", hacer(DOCS.word)));
  alCambiar($("f"), () => { const x = monto(); $("err").hidden = true; $("res").textContent = x ? plata(x) : "–"; $("det").textContent = x && x < 1e12 ? letras(x) : ""; });
})();
