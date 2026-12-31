/* Cien Hilos México: cálculos. Cifras de enero de 2027. Revisar: febrero (UMA y subsidio), enero (salario mínimo e ISR).
   ISR: Anexo 8 RMF 2027 (DOF 29/12/2026). Subsidio: decreto DOF 28/12/2026. Salario mínimo: CONASAMI, DOF 21/12/2026. UMA 2026: INEGI (vigente hasta el 31/01/2027).
   IMSS del trabajador: LSS arts. 25, 106, 107, 147 y 168. LFT arts. 48, 50, 76, 80, 87, 89, 162, 485 y 486. */
(function (raiz) {
  const M = { uma: 117.31, minimo: { general: 348.12, frontera: 462.91 }, subsidio: { tope: 12699.39, monto: 635.50 }, diasMes: 30.4,
    isr: [[.01, 0, 1.92], [844.60, 16.22, 6.40], [7168.52, 420.95, 10.88], [12598.03, 1011.68, 16], [14644.65, 1339.14, 17.92], [17533.65, 1856.84, 21.36], [35362.84, 5665.16, 23.52], [55736.69, 10457.09, 30], [106410.51, 25659.23, 32], [141880.67, 37009.69, 34], [425642, 133488.54, 35]] };
  const r2 = x => Math.round((x + Number.EPSILON) * 100) / 100;
  const tarifa = b => { if (b < .01) return 0; const t = [...M.isr].reverse().find(f => b >= f[0]) || M.isr[0]; return r2(t[1] + (b - t[0]) * t[2] / 100); };
  // días de vacaciones por años cumplidos (art. 76, desde 2023)
  const vacaciones = a => a < 1 ? 0 : a <= 5 ? 10 + 2 * a : 22 + 2 * Math.floor((a - 6) / 5);
  const factor = (anios, agui = 15) => 1 + (agui + vacaciones(Math.max(1, anios)) * .25) / 365;
  function imss(mes, anios = 1, agui = 15) {
    const sbc = Math.min(mes * factor(anios, agui), 25 * M.uma * M.diasMes), exc = Math.max(0, sbc - 3 * M.uma * M.diasMes);
    return r2(sbc * .02375 + exc * .004);   // gastos médicos .375, dinero .25, invalidez y vida .625, cesantía y vejez 1.125 %
  }
  function neto(mes, zona = "general") {
    const esMin = mes <= M.minimo[zona] * 365 / 12 + 1;   // con salario mínimo no se retiene ISR ni IMSS
    const bruto = tarifa(mes), sub = mes <= M.subsidio.tope ? Math.min(bruto, M.subsidio.monto) : 0;
    const isr = esMin ? 0 : r2(bruto - sub), im = esMin ? 0 : imss(mes);
    return { bruto: mes, tarifa: esMin ? 0 : bruto, subsidio: esMin ? 0 : sub, isr, imss: im, neto: r2(mes - isr - im), minimo: esMin };
  }
  function aguinaldo(mes, dias = 15, trabajados = 365) {
    const total = r2(mes / 30 * dias * Math.min(365, trabajados) / 365), exento = Math.min(total, r2(30 * M.uma)), grav = r2(total - exento);
    const isr = grav ? r2(Math.max(0, tarifa(mes + grav) - tarifa(mes))) : 0;
    return { diario: r2(mes / 30), total, exento, gravado: grav, isr, neto: r2(total - isr) };
  }
  const DIA = 864e5, utc = s => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d); };
  // años cumplidos y fracción del año en curso, contando el último día trabajado
  function antiguedad(ing, sal) {
    const a = utc(ing), b = utc(sal) + DIA; if (b <= a) return null;
    const A = new Date(a), cumple = n => Date.UTC(A.getUTCFullYear() + n, A.getUTCMonth(), A.getUTCDate()); let n = 0; while (cumple(n + 1) <= b) n++;
    return { anios: n, fraccion: (b - cumple(n)) / (cumple(n + 1) - cumple(n)) };
  }
  function liquidacion({ mes, ingreso, salida, despido = true, aguinaldoDias = 15, vacPendientes = 0, zona = "general" }) {
    const an = antiguedad(ingreso, salida); if (!an || !(mes > 0)) return null;
    const d = mes / 30, y = new Date(utc(salida)).getUTCFullYear(), ini = Math.max(Date.UTC(y, 0, 1), utc(ingreso)), diasAnio = (utc(salida) - ini) / DIA + 1, largo = (Date.UTC(y + 1, 0, 1) - Date.UTC(y, 0, 1)) / DIA;
    const agui = r2(d * aguinaldoDias * diasAnio / largo), diasVac = vacaciones(an.anios + 1) * an.fraccion + vacPendientes, vac = r2(d * diasVac), prima = r2(vac * .25);
    const T = an.anios + an.fraccion, sdi = d * factor(an.anios + 1, aguinaldoDias), pa = despido || an.anios >= 15 ? r2(Math.min(d, 2 * M.minimo[zona]) * 12 * T) : 0;
    const tres = despido ? r2(sdi * 90) : 0, veinte = despido ? r2(sdi * 20 * T) : 0;
    return { ...an, diario: r2(d), sdi: r2(sdi), aguinaldo: agui, diasVac, vacaciones: vac, prima, antiguedadPrima: pa, tresMeses: tres, veinteDias: veinte, finiquito: r2(agui + vac + prima), total: r2(agui + vac + prima + pa + tres) };
  }
  const api = { M, tarifa, vacaciones, factor, imss, neto, aguinaldo, antiguedad, liquidacion };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else raiz.CMX = api;
})(typeof window !== "undefined" ? window : globalThis);
