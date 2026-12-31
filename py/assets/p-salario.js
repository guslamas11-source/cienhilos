(function () {
  const $ = id => document.getElementById(id);
  alCambiar($("f"), () => {
    const r = CPY.salarioNeto(num($("bruto")));
    $("res").textContent = r.bruto ? gs(r.neto) : "–";
    $("tBruto").textContent = gs(r.bruto); $("tIps").textContent = "− " + gs(r.ips); $("tNeto").textContent = gs(r.neto);
    $("tPat").textContent = gs(r.patronal); $("tCosto").textContent = gs(r.costoEmpleador);
  });
})();
