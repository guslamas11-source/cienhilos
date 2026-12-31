(function () {
  const $ = id => document.getElementById(id);
  const DIA = [7, 9, 11, 13, 15, 17, 19, 21, 23, 25];  // calendario perpetuo DNIT (RG 01/2007 y 38/2020)
  const MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "setiembre", "octubre", "noviembre", "diciembre"];
  const DS = ["dom.", "lun.", "mar.", "mié.", "jue.", "vie.", "sáb."];
  alCambiar($("f"), () => {
    const dia = DIA[Number($("dig").value)];
    $("res").textContent = `Día ${dia}`;
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    let y = hoy.getFullYear(), m = hoy.getMonth();
    const filas = [];
    while (filas.length < 12) {
      const f = new Date(y, m, dia);
      let corrido = false;
      while (f.getDay() === 0 || f.getDay() === 6) { f.setDate(f.getDate() + 1); corrido = true; }
      if (f >= hoy) {
        const pm = (m + 11) % 12, py = m === 0 ? y - 1 : y;
        let que = `IVA y registro de comprobantes de ${MES[pm]} ${py}`;
        if (m === 2) que += ` · IRP ${y - 1}`;
        filas.push(`<tr><td>${DS[f.getDay()]} ${f.getDate()} de ${MES[f.getMonth()]} ${f.getFullYear()}${corrido ? " *" : ""}</td><td>${que}</td></tr>`);
      }
      m++; if (m === 12) { m = 0; y++; }
    }
    $("tabla").innerHTML = filas.join("") + `<tr><td colspan="2" class="aviso">* Corrido al lunes por caer en fin de semana. Si cae feriado, pasa al siguiente día hábil.</td></tr>`;
  });
})();
