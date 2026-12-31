(function () {
  const $ = id => document.getElementById(id), filas = f => { $("tabla").innerHTML = f.filter(Boolean).map(([a, b]) => `<tr><td>${a}</td><td class="n">${b}</td></tr>`).join(""); };
  $("tarifa").innerHTML = CMX.M.isr.map(([d, c, p]) => `<tr><td>${gs(d)}</td><td class="n">${gs(c)}</td><td class="n">${p.toFixed(2)}%</td></tr>`).join("");
  alCambiar($("f"), () => {
    const s = num($("bruto")), r = CMX.neto(s, $("zona").value);
    $("res").textContent = s ? gs(r.neto) : "–"; $("et").textContent = r.minimo && s ? "Con salario mínimo no hay descuentos. Recibes al mes" : "Recibes al mes";
    filas([["Sueldo bruto", gs(s)], ["ISR según la tabla", gs(r.tarifa)], r.subsidio && ["Subsidio para el empleo", "− " + gs(r.subsidio)], ["ISR que te descuentan", "− " + gs(r.isr)], ["IMSS que te descuentan", "− " + gs(r.imss)], ["Te queda", pct(s ? r.neto / s : 0) + " de tu sueldo"], ["Por quincena, aproximado", gs(r.neto / 2)]]);
  });
})();
