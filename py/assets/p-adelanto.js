(function () {
  const $ = id => document.getElementById(id), v = id => $(id).value.replace(",", ".");
  alCambiar($("f"), () => {
    const s = num($("sal")), c = num($("cuo")), n = Math.round(num($("n"))), e = num($("ext")), t = (Number(v("tas")) || 0) / 1200, r = CPY.adelanto(s, c, n, e, t);
    const err = !s || !c || !n || !e ? "Completá los cuatro datos." : e > s ? "El pago extra no puede ser mayor que lo que debés." : !r ? "Los datos no cierran: con esa cuota no se termina de pagar la deuda. Revisá el saldo, la cuota, las cuotas que faltan y la tasa." : "";
    $("err").hidden = !err; $("err").textContent = err;
    $("res").textContent = r ? gs(r.plazo.ahorro) : "–";
    $("tabla").innerHTML = !r ? "" : [["Cuotas que te sacás de encima", r.plazo.menos], ["Cuotas que te quedan", r.plazo.cuotas],
      ["Si reducís la cuota, ahorrás en intereses", gs(r.cuota.ahorro)], ["Tu cuota nueva", gs(r.cuota.cuota)], ["Intereses que te faltan pagar sin adelantar", gs(r.intereses)],
      ["Tasa de tu préstamo (anual aproximada)", pct(r.tasaMensual * 12)]].map(([a, b]) => `<tr><td>${a}</td><td class="n">${b}</td></tr>`).join("");
  });
})();
