/* CalculadorasPY — cálculos (funciona en el navegador y en Node para las pruebas).
   Cifras vigentes y su fuente: ver PARAMETROS. Actualizar cada julio (salario mínimo). */
(function (raiz) {
  const PARAMETROS = {
    vigencia: "julio 2026",
    salarioMinimo: 3044000,          // Decreto 6225/2026, desde el 01/07/2026
    jornalMinimo: 117077,
    ipsObrero: 0.09,                 // aporte del trabajador al IPS
    ipsPatronal: 0.165,              // aporte del empleador al IPS
    irpUmbral: 80000000,             // Ley 6380/2019, art. 62
    irpTramos: [[50000000, 0.08], [150000000, 0.09], [Infinity, 0.10]],  // art. 69
    iva: { general: 0.10, reducida: 0.05 }                               // art. 90
  };

  const redondear = x => Math.round(x);
  // en países con centavos, préstamo y ahorro muestran dos decimales
  const cent = typeof document !== "undefined" && document.documentElement.dataset.pais !== "py" ? x => Math.round(x * 100) / 100 : redondear;

  // Aguinaldo: doceava parte de las remuneraciones del año (Código del Trabajo, art. 243)
  function aguinaldo(remuneraciones) {
    const total = remuneraciones.reduce((a, b) => a + (Number(b) || 0), 0);
    return { total, aguinaldo: redondear(total / 12) };
  }
  function aguinaldoSimple(salarioMensual, meses) {
    const m = Math.max(0, Math.min(12, Number(meses) || 0));
    return aguinaldo(Array(Math.floor(m)).fill(salarioMensual).concat(m % 1 ? [salarioMensual * (m % 1)] : []));
  }

  // Salario neto: bruto menos el 9 % de IPS (el aguinaldo no lleva aporte)
  function salarioNeto(bruto) {
    const ips = redondear(bruto * PARAMETROS.ipsObrero);
    const patronal = redondear(bruto * PARAMETROS.ipsPatronal);
    return { bruto, ips, neto: bruto - ips, patronal, costoEmpleador: bruto + patronal };
  }

  // IRP-RSP por tramos sobre la renta neta (Ley 6380, art. 69)
  function irpPorTramos(rentaNeta) {
    let base = 0, impuesto = 0;
    const detalle = [];
    for (const [tope, tasa] of PARAMETROS.irpTramos) {
      if (rentaNeta > base) {
        const porcion = Math.min(rentaNeta, tope) - base;
        detalle.push({ desde: base, hasta: Math.min(rentaNeta, tope), tasa, impuesto: redondear(porcion * tasa) });
        impuesto += porcion * tasa;
      }
      base = tope;
    }
    return { impuesto: redondear(impuesto), detalle };
  }

  // sueldoAnual: lo cobrado en relación de dependencia SIN aguinaldo (el aporte de IPS se resta solo, art. 63)
  // honorarios: lo facturado SIN IVA; deducciones: gastos con factura a tu nombre (art. 64)
  function irp({ sueldoAnual = 0, conIPS = true, honorarios = 0, otros = 0, deducciones = 0 }) {
    const aporteIPS = conIPS ? redondear(sueldoAnual * PARAMETROS.ipsObrero) : 0;
    const rentaBruta = sueldoAnual - aporteIPS + honorarios + otros;
    const obligado = rentaBruta > PARAMETROS.irpUmbral;
    const rentaNeta = Math.max(0, rentaBruta - deducciones);
    const t = irpPorTramos(rentaNeta);
    return { aporteIPS, rentaBruta, obligado, rentaNeta, impuesto: obligado ? t.impuesto : 0, impuestoSiObligado: t.impuesto,
             detalle: t.detalle, faltaParaCero: rentaNeta, tasaEfectiva: rentaBruta > 0 && obligado ? t.impuesto / rentaBruta : 0 };
  }

  // IVA: monto con IVA incluido o sin IVA
  function iva(monto, tasa = 0.10, incluido = true) {
    if (incluido) {
      const imp = redondear(monto * tasa / (1 + tasa));   // 10 %: total/11 · 5 %: total/21
      return { base: monto - imp, iva: imp, total: monto };
    }
    const imp = redondear(monto * tasa);
    return { base: monto, iva: imp, total: monto + imp };
  }

  // Préstamo con cuota fija (sistema francés): cuota = P·i / (1 − (1+i)^−n), con i = tasa anual / 12
  function prestamo(capital, tasaAnual, meses) {
    const i = tasaAnual / 12, n = Math.max(1, Math.round(meses));
    const cuota = i ? capital * i / (1 - Math.pow(1 + i, -n)) : capital / n;
    const tabla = [];
    let saldo = capital;
    for (let k = 1; k <= n; k++) {
      const interes = saldo * i, amort = cuota - interes;
      saldo = Math.max(0, saldo - amort);
      tabla.push({ n: k, cuota: cent(cuota), interes: cent(interes), capital: cent(amort), saldo: cent(saldo) });
    }
    return { cuota: cent(cuota), totalPagado: cent(cuota * n), totalIntereses: cent(cuota * n - capital), tabla };
  }

  // Ahorro: monto inicial + aporte mensual con interés compuesto mensual
  function ahorro(inicial, mensual, tasaAnual, anios) {
    const i = tasaAnual / 12, n = Math.round(anios * 12);
    const f = Math.pow(1 + i, n);
    const total = inicial * f + (i ? mensual * (f - 1) / i : mensual * n);
    const aportado = inicial + mensual * n;
    return { total: cent(total), aportado: cent(aportado), intereses: cent(total - aportado) };
  }

  // Tasa mensual que explica un saldo, una cuota y las cuotas que faltan (bisección). null si los datos no cierran.
  function tasaImplicita(saldo, cuota, n) {
    if (!(saldo > 0 && cuota > 0 && n >= 1) || cuota * n < saldo) return null;
    let a = 0, b = 1;
    for (let k = 0; k < 100; k++) {
      const i = (a + b) / 2, v = i ? cuota * (1 - Math.pow(1 + i, -n)) / i : cuota * n;
      if (v > saldo) a = i; else b = i;
    }
    return (a + b) / 2;
  }
  // Pagar un extra a capital: reducir el plazo (misma cuota) o reducir la cuota (mismo plazo)
  function adelanto(saldo, cuota, n, extra, tasa = 0) {
    // con la tasa conocida la cuenta es exacta (la última cuota puede ser menor); sin ella se deduce de los otros datos
    const i = tasa > 0 ? tasa : tasaImplicita(saldo, cuota, n);
    if (i === null || cuota <= saldo * i || !(extra > 0) || extra > saldo) return null;
    const correr = d => { let s = d, m = 0, pag = 0; while (s > 0.5 && m < 1200) { const p = Math.min(cuota, s * (1 + i)); s = s * (1 + i) - p; pag += p; m++; } return { m, pag }; };
    const antes = correr(saldo), intereses = antes.pag - saldo, { m, pag } = correr(saldo - extra);
    n = antes.m;
    const cuotaB = saldo === extra ? 0 : i > 1e-9 ? (saldo - extra) * i / (1 - Math.pow(1 + i, -n)) : (saldo - extra) / n;
    return { tasaMensual: i, intereses: redondear(intereses),
             plazo: { cuotas: m, menos: n - m, ahorro: redondear(intereses - (pag - (saldo - extra))) },
             cuota: { cuota: redondear(cuotaB), baja: redondear(cuota - cuotaB), ahorro: redondear(intereses - (cuotaB * n - (saldo - extra))) } };
  }
  // Profesional que factura: honorario y gastos mensuales. Gastos con IVA 10 % incluido, todos de la actividad.
  function independiente(honorario, gastos) {
    const debito = redondear(honorario * PARAMETROS.iva.general), g = iva(gastos, PARAMETROS.iva.general, true);
    const r = irp({ honorarios: honorario * 12, deducciones: g.base * 12 });
    const pagoIva = Math.max(0, debito - g.iva), aFavor = Math.max(0, g.iva - debito);
    return { factura: honorario + debito, debito, credito: g.iva, pagoIva, aFavor, irpAnual: r.impuesto, obligado: r.obligado,
             queda: redondear(honorario + debito - gastos - pagoIva - r.impuesto / 12) };
  }
  // Monto en letras (enteros hasta billones)
  function enLetras(n) {
    const U = ["", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece", "catorce", "quince",
      "dieciséis", "diecisiete", "dieciocho", "diecinueve", "veinte", "veintiuno", "veintidós", "veintitrés", "veinticuatro", "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve"];
    const D = ["", "", "", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
    const C = ["", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos", "seiscientos", "setecientos", "ochocientos", "novecientos"];
    const cien = x => x === 100 ? "cien" : [C[Math.floor(x / 100)], (y => y < 30 ? U[y] : D[Math.floor(y / 10)] + (y % 10 ? " y " + U[y % 10] : ""))(x % 100)].filter(Boolean).join(" ");
    const apo = s => s.replace(/veintiuno$/, "veintiún").replace(/uno$/, "un");
    const mil = x => { const m = Math.floor(x / 1000), r = x % 1000; return [m ? (m === 1 ? "mil" : apo(cien(m)) + " mil") : "", r ? cien(r) : ""].filter(Boolean).join(" "); };
    n = Math.floor(Math.abs(n));
    if (!n) return "cero";
    if (n >= 1e12) return "";
    const M = Math.floor(n / 1e6), r = n % 1e6;
    return [M ? (M === 1 ? "un millón" : apo(mil(M)) + " millones") : "", r ? mil(r) : ""].filter(Boolean).join(" ");
  }
  // Presupuesto con precios IVA incluido: ítems {cant, precio, tasa}; dec = decimales de la moneda
  function presupuesto(items, dec = 0) {
    const f = Math.pow(10, dec), R = x => Math.round(x * f) / f, out = { total: 0, exenta: 0, g5: 0, g10: 0, iva5: 0, iva10: 0 };
    for (const it of items) {
      const s = R(it.cant * it.precio); out.total += s;
      if (it.tasa === 10) out.g10 += s; else if (it.tasa === 5) out.g5 += s; else out.exenta += s;
    }
    out.total = R(out.total); out.iva5 = R(out.g5 / 21); out.iva10 = R(out.g10 / 11); out.iva = R(out.iva5 + out.iva10);
    return out;
  }

  const api = { PARAMETROS, tasaImplicita, adelanto, independiente, enLetras, presupuesto, aguinaldo, aguinaldoSimple, salarioNeto, irpPorTramos, irp, iva, prestamo, ahorro };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else raiz.CPY = api;
})(typeof window !== "undefined" ? window : globalThis);
