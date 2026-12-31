(function () {
  const $ = id => document.getElementById(id), filas = f => { $("tabla").innerHTML = f.filter(Boolean).map(([a, b]) => `<tr><td>${a}</td><td class="n">${b}</td></tr>`).join(""); };
  alCambiar($("f"), () => {
    const desp = $("motivo").value === "despido", r = $("ing").value && $("fin").value ? CMX.liquidacion({ mes: num($("sal")), ingreso: $("ing").value, salida: $("fin").value, despido: desp, aguinaldoDias: num($("dias")), vacPendientes: num($("vac")), zona: $("zona").value }) : null;
    $("err").hidden = !!r; $("err").textContent = r ? "" : "Revisa tu sueldo y las fechas: el último día debe ser posterior al ingreso.";
    $("res").textContent = r ? gs(r.total) : "–"; if (!r) return filas([]);
    filas([["Antigüedad", `${r.anios} ${r.anios === 1 ? "año" : "años"} y ${Math.round(r.fraccion * 365)} días`], ["Aguinaldo proporcional", gs(r.aguinaldo)], [`Vacaciones (${r.diasVac.toFixed(1)} días)`, gs(r.vacaciones)], ["Prima vacacional, 25%", gs(r.prima)],
      desp || r.antiguedadPrima ? ["Prima de antigüedad", gs(r.antiguedadPrima)] : 0, desp && ["Tres meses de salario integrado", gs(r.tresMeses)], desp && ["Aparte, solo si procede: 20 días por año", gs(r.veinteDias)], ["Salario diario", gs(r.diario)], desp && ["Salario diario integrado", gs(r.sdi)]]);
  });
})();
