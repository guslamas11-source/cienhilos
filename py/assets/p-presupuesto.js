(function () {
  const $ = id => document.getElementById(id); let k = 0;
  const dec = () => $("mon").value === "USD" ? 2 : 0;
  const plata = x => $("mon").value === "USD" ? "US$ " + x.toLocaleString("es-PY", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : gs(x);
  function agregar() {
    const i = ++k, d = document.createElement("fieldset"); d.className = "item"; d.setAttribute("aria-label", "Ítem " + i);
    d.innerHTML = `<div class="campo"><label for="d${i}">Descripción</label><input id="d${i}" data-d></div><div class="campo"><label for="c${i}">Cantidad</label><input id="c${i}" data-c inputmode="decimal" value="1"></div>
      <div class="campo"><label for="p${i}">Precio unitario</label><input id="p${i}" data-p inputmode="decimal"></div><div class="campo"><label for="t${i}">IVA</label><select id="t${i}" data-t><option value="10">10 %</option><option value="5">5 %</option><option value="0">Exento</option></select></div>${i > 1 ? '<button type="button">Quitar este ítem</button>' : ""}`;
    const q = d.querySelector("button"); if (q) q.onclick = () => { d.remove(); ver(); };
    $("items").append(d); if (i > 1) $("d" + i).focus();
  }
  const items = () => [...document.querySelectorAll(".item")].map(d => ({ des: d.querySelector("[data-d]").value.trim(), cant: num(d.querySelector("[data-c]")), precio: num(d.querySelector("[data-p]")), tasa: Number(d.querySelector("[data-t]").value) })).filter(x => x.des || x.precio);
  const totales = r => [r.exenta ? ["Exento", plata(r.exenta)] : 0, r.iva5 ? ["IVA 5 % incluido", plata(r.iva5)] : 0, r.iva10 ? ["IVA 10 % incluido", plata(r.iva10)] : 0].filter(Boolean);
  function ver() {
    const r = CPY.presupuesto(items(), dec());
    $("res").textContent = r.total ? plata(r.total) : "–"; $("err").hidden = true;
    $("tabla").innerHTML = totales(r).map(([a, b]) => `<tr><td>${a}</td><td class="n">${b}</td></tr>`).join("");
  }
  function modelo() {
    const it = items(), r = CPY.presupuesto(it, dec());
    const falta = !$("em").value.trim() ? "Poné tu nombre o tu empresa." : !$("cl").value.trim() ? "Poné el nombre del cliente." : !r.total || it.some(x => !x.des || !x.cant || !x.precio) ? "Completá la descripción, la cantidad y el precio de cada ítem." : "";
    $("err").hidden = !falta; $("err").textContent = falta; if (falta) return null;
    const b = [{ t: "par", x: $("em").value, negrita: true }]; if ($("emd").value.trim()) b.push({ t: "par", x: $("emd").value });
    b.push({ t: "par", x: "Cliente: " + $("cl").value }, { t: "tabla", cab: ["Descripción", "Cant.", "Precio unitario", "IVA", "Subtotal"], an: [6, 1.4, 3, 1.4, 3], num: [1, 2, 3, 4],
      f: it.map(x => [x.des, x.cant.toLocaleString("es-PY"), plata(x.precio), x.tasa ? x.tasa + " %" : "Exento", plata(CPY.presupuesto([x], dec()).total)]) },
      { t: "datos", f: totales(r) }, { t: "grande", et: "Total con IVA incluido", x: plata(r.total) });
    if ($("nota").value.trim()) b.push({ t: "par", x: "Condiciones", negrita: true }, ...$("nota").value.trim().split(/\n+/).map(x => ({ t: "par", x })));
    const v = num($("val")); if (v) b.push({ t: "par", x: `Este presupuesto vale por ${v} días desde su fecha.` });
    return { titulo: "Presupuesto", derecha: ["N.º " + $("nro").value, DOCS.hoy()], bloques: b, pie: "Este documento no es una factura." };
  }
  const nombre = () => ("Presupuesto " + $("nro").value + " " + $("cl").value).replace(/[\\/:*?"<>|]/g, "").trim();
  const hacer = fn => async () => { const m = modelo(); if (m) await fn(m, nombre()); };
  agregar(); $("mas").onclick = () => { agregar(); ver(); };
  $("acc").append(DOCS.boton("Bajar PDF", hacer(DOCS.pdf)), DOCS.boton("Bajar Word", hacer(DOCS.word)));
  alCambiar($("f"), ver);
})();
