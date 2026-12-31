(function () {
  const $ = id => document.getElementById(id);
  $("hoy").value = new Date().toISOString().slice(0, 10);
  const anios = (a, b) => {  // años cumplidos entre dos fechas
    let n = b.getFullYear() - a.getFullYear();
    if (b.getMonth() < a.getMonth() || (b.getMonth() === a.getMonth() && b.getDate() < a.getDate())) n--;
    return n;
  };
  // días por antigüedad: Código del Trabajo, art. 218 (Ley 496/95)
  const fecha = d => d.toLocaleDateString("es-PY", { day: "numeric", month: "long", year: "numeric" });
  alCambiar($("f"), () => {
    if (!$("ingreso").value) { $("res").textContent = "–"; $("det").textContent = "Cargá tu fecha de ingreso."; return; }
    const ing = new Date($("ingreso").value + "T12:00"), hoy = new Date(($("hoy").value || new Date().toISOString().slice(0, 10)) + "T12:00");
    const n = anios(ing, hoy);
    const masDe = k => { const c = new Date(ing); c.setFullYear(ing.getFullYear() + k); return hoy > c; };  // "más de k años"
    const d = masDe(10) ? 30 : masDe(5) ? 18 : 12;
    if (n < 1) {
      const primero = new Date(ing); primero.setFullYear(ing.getFullYear() + 1);
      $("res").textContent = "Todavía no";
      $("det").textContent = `Cumplís tu primer año el ${fecha(primero)}: desde ahí te corresponden 12 días hábiles corridos.`;
      return;
    }
    $("res").textContent = `${d} días hábiles corridos`;
    const prox = !masDe(5) ? 5 : !masDe(10) ? 10 : null;
    let txt = `Antigüedad: ${n} ${n === 1 ? "año" : "años"} cumplidos.`;
    if (prox) { const c = new Date(ing); c.setFullYear(ing.getFullYear() + prox); c.setDate(c.getDate() + 1);
      txt += ` Pasás a ${prox === 5 ? 18 : 30} días cuando superes los ${prox} años (desde el ${fecha(c)}).`; }
    $("det").textContent = txt;
  });
})();
