(function () {
  const $ = id => document.getElementById(id);
  alCambiar($("f"), () => {
    const r = CPY.iva(num($("monto")), Number($("tasa").value), $("modo").value === "inc");
    $("res").textContent = gs(r.iva);
    $("tBase").textContent = gs(r.base); $("tIva").textContent = gs(r.iva); $("tTot").textContent = gs(r.total);
  });
})();
