(function () {
  const $ = id => document.getElementById(id);
  alCambiar($("f"), () => {
    const r = CPY.irp({ sueldoAnual: num($("sueldo")), conIPS: $("ips").checked, honorarios: num($("hon")), deducciones: num($("ded")) });
    $("estado").textContent = r.obligado ? "Estás obligado a pagar IRP. Impuesto del año:" :
      "Con estos ingresos no llegás a los Gs. 80.000.000: no pagás IRP.";
    $("res").textContent = gs(r.impuesto);
    const filas = [["Ingresos gravados (sin el 9 % de IPS)", gs(r.rentaBruta)], ["Gastos deducibles", "− " + gs(num($("ded")))],
                   ["Renta neta", gs(r.rentaNeta)]];
    if (r.obligado) r.detalle.forEach(d => filas.push([`${pct(d.tasa)} sobre ${gs(d.hasta - d.desde)}`, gs(d.impuesto)]));
    if (r.aporteIPS) filas.splice(1, 0, ["Aporte IPS excluido", gs(r.aporteIPS)]);
    $("tabla").innerHTML = filas.map(([a, b]) => `<tr><td>${a}</td><td class="n">${b}</td></tr>`).join("");
    $("consejo").textContent = r.obligado && r.impuesto > 0
      ? `Para que tu IRP quede en cero te faltarían ${gs(r.faltaParaCero)} más en gastos deducibles con factura a tu nombre. Tasa efectiva sobre tus ingresos: ${pct(r.tasaEfectiva)}.`
      : "";
  });
})();
