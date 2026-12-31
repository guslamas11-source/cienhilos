(function () {
  const $ = id => document.getElementById(id);
  alCambiar($("f"), () => {
    const h = num($("hon")), g = num($("gas")), r = CPY.independiente(h, g);
    $("res").textContent = h ? gs(r.queda) : "–";
    const filas = [["Total de tu factura (con IVA)", gs(r.factura)], ["Gastos de tu actividad", "− " + gs(g)], ["IVA a pagar por mes", "− " + gs(r.pagoIva)]];
    if (r.aFavor) filas.push(["IVA a favor para el mes siguiente", gs(r.aFavor)]);
    filas.push(["IRP estimado por mes", "− " + gs(r.irpAnual / 12)], ["IRP estimado del año", r.obligado ? gs(r.irpAnual) : "No llegás a los Gs. 80.000.000"]);
    $("tabla").innerHTML = filas.map(([a, b]) => `<tr><td>${a}</td><td class="n">${b}</td></tr>`).join("");
  });
})();
