(function () {
  const $ = id => document.getElementById(id);
  alCambiar($("f"), () => {
    const tasa = (Number(String($("tasa").value).replace(",", ".")) || 0) / 100;
    const anios = Number(String($("anios").value).replace(",", ".")) || 0;
    const r = CPY.ahorro(num($("ini")), num($("men")), tasa, anios);
    $("res").textContent = gs(r.total); $("tApo").textContent = gs(r.aportado); $("tInt").textContent = gs(r.intereses);
  });
})();
