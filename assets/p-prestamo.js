(function () {
  const $ = id => document.getElementById(id);
  alCambiar($("f"), () => {
    const tasa = (Number(String($("tasa").value).replace(",", ".")) || 0) / 100;
    const r = CPY.prestamo(num($("cap")), tasa, num($("meses")) || 1);
    const f = nf;
    $("res").textContent = num($("cap")) ? f(r.cuota) : "–";
    $("tTot").textContent = f(r.totalPagado); $("tInt").textContent = f(r.totalIntereses);
    $("tabla").innerHTML = r.tabla.map(t => `<tr><td>${t.n}</td><td class="n">${f(t.cuota)}</td><td class="n">${f(t.interes)}</td><td class="n">${f(t.capital)}</td><td class="n">${f(t.saldo)}</td></tr>`).join("");
  });
})();
