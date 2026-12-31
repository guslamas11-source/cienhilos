(function () {
  const $ = id => document.getElementById(id), filas = f => { $("tabla").innerHTML = f.filter(Boolean).map(([a, b]) => `<tr><td>${a}</td><td class="n">${b}</td></tr>`).join(""); };
  alCambiar($("f"), () => {
    const s = num($("sal")), r = CMX.aguinaldo(s, num($("dias")), num($("trab"))); $("res").textContent = s ? gs(r.neto) : "–";
    filas([["Salario diario", gs(r.diario)], ["Aguinaldo antes de impuestos", gs(r.total)], ["Parte sin impuesto (30 UMA)", gs(r.exento)], ["Parte que paga ISR", gs(r.gravado)], ["ISR estimado", "− " + gs(r.isr)]]);
  });
})();
