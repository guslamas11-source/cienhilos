(function () {
  const $ = id => document.getElementById(id);
  const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Setiembre", "Octubre", "Noviembre", "Diciembre"];
  $("mesesVar").innerHTML = MESES.map((m, i) =>
    `<div class="campo"><label for="m${i}">${m}</label><input id="m${i}" inputmode="numeric" data-gs></div>`).join("");
  function calcular() {
    const variable = $("modo").value === "variable";
    $("fijo").hidden = variable; $("variable").hidden = !variable;
    let r;
    if (variable) r = CPY.aguinaldo(MESES.map((_, i) => num($("m" + i))));
    else r = CPY.aguinaldoSimple(num($("sal")), num($("meses")));
    $("res").textContent = r.total ? gs(r.aguinaldo) : "–";
    $("det").textContent = r.total ? `Total cobrado en el año: ${gs(r.total)} ÷ 12` : "Cargá tu sueldo para ver el resultado.";
  }
  alCambiar($("f"), calcular);
})();
