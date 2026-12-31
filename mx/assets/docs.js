/* PDF y Word armados en el navegador: nada se envía a ningún servidor. Las librerías (jsPDF y docx, licencia MIT) se bajan recién al tocar el botón. */
(function () {
  const AQUI = document.currentScript.src.replace(/[^/]+$/, "");
  const cargar = (archivo, listo) => listo() ? Promise.resolve() : new Promise((ok, mal) => {
    const s = document.createElement("script"); s.src = AQUI + "lib/" + archivo;
    s.onload = ok; s.onerror = () => mal(new Error("No se pudo cargar")); document.head.append(s);
  });
  const limpio = s => String(s ?? "").replace(/[−–—]/g, "-").replace(/[\u00a0\u202f]/g, " ").replace(/[▲▼＝]/g, "").replace(/[“”]/g, '"').trim();
  const bajar = (blob, nombre) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };

  // modelo: { titulo, derecha, bloques: [{t:"par",x,negrita}, {t:"grande",et,x}, {t:"datos",f:[[a,b]]}, {t:"tabla",cab,f,an:[proporciones],num:[columnas a la derecha]}, {t:"firma",n:[...]}], pie }
  async function pdf(m, nombre) {
    await cargar("jspdf.umd.min.js", () => window.jspdf);
    const d = new window.jspdf.jsPDF({ unit: "mm", format: "a4" }), L = 20, A = 170, FIN = 272; let y = 24;
    const fuente = (tam, neg, gris) => { d.setFont("helvetica", neg ? "bold" : "normal"); d.setFontSize(tam); d.setTextColor(gris ? 95 : 25); };
    const lugar = h => { if (y + h > FIN) { d.addPage(); y = 24; } };
    fuente(18, true); const ti = d.splitTextToSize(limpio(m.titulo), m.derecha ? 115 : A); d.text(ti, L, y);
    if (m.derecha) { fuente(10, false, true); d.text(m.derecha.map(limpio), L + A, y - 3, { align: "right" }); }
    y += Math.max(ti.length * 7.5, (m.derecha || []).length * 5) + 2; d.setDrawColor(15, 107, 79); d.setLineWidth(.6); d.line(L, y, L + A, y); y += 9;
    for (const b of m.bloques) {
      if (b.t === "par") { fuente(11, b.negrita); for (const l of d.splitTextToSize(limpio(b.x), A)) { lugar(6); d.text(l, L, y); y += 5.6; } y += 3; }
      if (b.t === "grande") { lugar(20); fuente(10, false, true); d.text(limpio(b.et), L, y); y += 9; fuente(22, true); d.setTextColor(15, 107, 79); const g = d.splitTextToSize(limpio(b.x), A); d.text(g, L, y); y += g.length * 9 + 1; }
      if (b.t === "datos") { for (const [a, v] of b.f) { fuente(10.5); const ia = d.splitTextToSize(limpio(a), 100), iv = d.splitTextToSize(limpio(v), 66), h = Math.max(ia.length, iv.length) * 5 + 2.4; lugar(h);
          d.text(ia, L, y); d.text(iv, L + A, y, { align: "right" }); y += h; d.setDrawColor(222); d.setLineWidth(.2); d.line(L, y - 4.4, L + A, y - 4.4); y += .8; } y += 4; }
      if (b.t === "tabla") {
        const suma = b.an.reduce((p, q) => p + q, 0), an = b.an.map(q => q / suma * A), num = b.num || [];
        const fila = (f, cab) => { fuente(9.5, cab, cab); const cel = f.map((x, k) => d.splitTextToSize(limpio(x), an[k] - 3)), h = Math.max(...cel.map(q => q.length)) * 4.5 + 2.6;
          if (y + h > FIN) { d.addPage(); y = 24; if (!cab) { fila(b.cab, true); fuente(9.5); } }
          let x = L; cel.forEach((q, k) => { num.includes(k) ? d.text(q, x + an[k], y, { align: "right" }) : d.text(q, x, y); x += an[k]; });
          y += h; d.setDrawColor(cab ? 120 : 222); d.setLineWidth(.2); d.line(L, y - 4.2, L + A, y - 4.2); y += .6; };
        fila(b.cab, true); b.f.forEach(f => fila(f)); y += 4;
      }
      if (b.t === "firma") { lugar(38); y += 24; const w = A / b.n.length; b.n.forEach((x, k) => { d.setDrawColor(90); d.line(L + k * w + 4, y, L + (k + 1) * w - 12, y); fuente(9.5, false, true); d.text(d.splitTextToSize(limpio(x), w - 18), L + k * w + 4, y + 5); }); y += 14; }
    }
    const n = d.getNumberOfPages();
    for (let k = 1; k <= n; k++) { d.setPage(k); fuente(8, false, true); d.text(d.splitTextToSize(limpio(m.pie), A - 20), L, 284); d.text(`${k} de ${n}`, L + A, 284, { align: "right" }); }
    bajar(d.output("blob"), nombre + ".pdf");
  }

  async function word(m, nombre) {
    await cargar("docx.js", () => window.docx);
    const D = window.docx, T = (x, o = {}) => new D.TextRun({ text: limpio(x), font: "Calibri", size: 22, ...o });
    const P = (x, o = {}, p = {}) => new D.Paragraph({ children: [T(x, o)], spacing: { after: 120 }, ...p });
    const nada = { style: D.BorderStyle.NONE, size: 0, color: "FFFFFF" }, raya = { style: D.BorderStyle.SINGLE, size: 4, color: "D9DED9" }, W = 9000;
    const tabla = (filas, an, num, cab, bordes = true) => { const s = an.reduce((p, q) => p + q, 0), w = an.map(q => Math.round(q / s * W));
      return new D.Table({ width: { size: W, type: D.WidthType.DXA }, columnWidths: w, rows: filas.map((f, i) => new D.TableRow({ tableHeader: cab && !i, cantSplit: true, children: f.map((x, k) => new D.TableCell({
        width: { size: w[k], type: D.WidthType.DXA }, margins: { top: 60, bottom: 60, left: 60, right: 60 }, borders: { top: nada, left: nada, right: nada, bottom: bordes ? raya : nada },
        children: [P(x, { bold: cab && !i, size: 20 }, { spacing: { after: 0 }, alignment: num.includes(k) ? D.AlignmentType.RIGHT : D.AlignmentType.LEFT })] })) })) }); };
    const h = [new D.Paragraph({ heading: D.HeadingLevel.TITLE, children: [T(m.titulo, { bold: true, size: 36, color: "0F6B4F" })], spacing: { after: 80 } })];
    (m.derecha || []).forEach(x => h.push(P(x, { color: "5B665F", size: 20 }, { spacing: { after: 0 } }))); h.push(P(""));
    for (const b of m.bloques) {
      if (b.t === "par") h.push(P(b.x, { bold: !!b.negrita }));
      if (b.t === "grande") h.push(P(b.et, { color: "5B665F", size: 20 }), P(b.x, { bold: true, size: 40, color: "0F6B4F" }));
      if (b.t === "datos") h.push(tabla(b.f, [3, 2], [1], false), P(""));
      if (b.t === "tabla") h.push(tabla([b.cab, ...b.f], b.an, b.num || [], true), P(""));
      if (b.t === "firma") h.push(P(""), P(""), tabla([b.n.map(() => "______________________"), b.n], b.n.map(() => 1), [], false, false));
    }
    const doc = new D.Document({ creator: "Cien Hilos", title: limpio(m.titulo), sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1300, bottom: 1300, left: 1450, right: 1450 } } },
      footers: { default: new D.Footer({ children: [P(m.pie, { size: 16, color: "5B665F" })] }) }, children: h }] });
    bajar(await D.Packer.toBlob(doc), nombre + ".docx");
  }

  const boton = (texto, fn) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "secundario"; b.textContent = texto;
    b.addEventListener("click", async () => { b.disabled = true; b.textContent = "Preparando…"; try { await fn(); b.textContent = texto; } catch (e) { console.error(e); b.textContent = T("No se pudo. Probá otra vez", "No se pudo. Intenta de nuevo"); } b.disabled = false; });
    return b;
  };
  // celdas: { número de hoja: { "B4": 20000000 } }. Las fórmulas quedan vivas y Excel las recalcula al abrir.
  async function excel(planilla, celdas, nombre) {
    await cargar("jszip.min.js", () => window.JSZip);
    const r = await fetch(AQUI + "planillas/" + planilla + ".xlsx"); if (!r.ok) throw new Error("No se pudo bajar la planilla");
    const z = await window.JSZip.loadAsync(await r.arrayBuffer());
    for (const n of Object.keys(z.files).filter(x => /^xl\/worksheets\/sheet\d+\.xml$/.test(x))) {
      let x = await z.file(n).async("string"); const h = celdas[n.match(/sheet(\d+)/)[1]] || {};
      for (const [ref, v] of Object.entries(h)) {
        const re = new RegExp(`<c r="${ref}"([^>]*?)(?:/>|>.*?</c>)`); if (!re.test(x) || !Number.isFinite(v)) throw new Error("Celda " + ref);
        x = x.replace(re, (_, a) => `<c r="${ref}"${a.replace(/ t="[^"]*"/, "")}><v>${v}</v></c>`);
      }
      z.file(n, x.replace(/(<f[^>]*\/>|<\/f>)<v>[^<]*<\/v>/g, "$1"));   // sin resultados viejos
    }
    const l = await z.file("xl/workbook.xml").async("string");
    z.file("xl/workbook.xml", /<calcPr/.test(l) ? l.replace(/<calcPr[^>]*\/>/, '<calcPr calcId="0" fullCalcOnLoad="1"/>') : l.replace("</workbook>", '<calcPr calcId="0" fullCalcOnLoad="1"/></workbook>'));
    z.remove("xl/calcChain.xml");
    for (const [f, re] of [["[Content_Types].xml", /<Override[^>]*calcChain[^>]*\/>/], ["xl/_rels/workbook.xml.rels", /<Relationship [^>]*calcChain[^>]*\/>/]]) z.file(f, (await z.file(f).async("string")).replace(re, ""));
    bajar(await z.generateAsync({ type: "blob", compression: "DEFLATE", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), nombre + ".xlsx");
  }

  window.DOCS = { excel, pdf, word, boton, hoy: () => new Date().toLocaleDateString(document.documentElement.lang) };

  // En todas las calculadoras: guardar en PDF los datos cargados y el resultado
  document.addEventListener("DOMContentLoaded", () => {
    const f = document.querySelector("form.calc"), res = document.getElementById("res");
    if (!f || !res || f.dataset.documento !== undefined) return;
    const V = id => num(document.getElementById(id)), D = id => Number(String(document.getElementById(id).value).replace(",", ".")) || 0;
    const meses = (col, desde, fn) => Object.fromEntries(Array.from({ length: 12 }, (_, i) => [col + (desde + i), fn(i)]));
    const XL = {
      "p-prestamo.js": ["prestamo", "Mi préstamo", () => ({ 1: { B4: V("cap"), B5: D("tasa") / 100, B6: Math.min(360, Math.max(1, Math.round(V("meses")))) } })],
      "p-aguinaldo.js": ["sueldo-y-aguinaldo", "Mi sueldo y aguinaldo", () => ({ 1: meses("B", 5, i => document.getElementById("modo").value === "variable" ? V("m" + i) : V("sal") * Math.max(0, Math.min(1, D("meses") - i))) })],
      "p-salario.js": ["sueldo-y-aguinaldo", "Mi sueldo y aguinaldo", () => ({ 1: meses("B", 5, () => V("bruto")) })],
      "p-irp.js": ["irp", "Mi IRP", () => ({ 2: { ...meses("B", 5, () => V("sueldo") / 12), ...meses("D", 5, () => V("hon") / 12), ...(document.getElementById("ips").checked ? {} : meses("C", 5, () => 0)) }, 3: { E5: V("ded"), E6: 0, E7: 0 } })]
    };
    const h1 = () => document.querySelector("h1").textContent.trim(), caja = f.querySelector(".resultado");
    (caja.querySelector(".acciones") || caja).append(boton("Guardar en PDF", () => {
      const datos = [...f.querySelectorAll("input,select")].filter(e => e.offsetParent && (e.type === "checkbox" || e.value)).map(e => {
        const et = (e.closest("label") || f.querySelector(`label[for="${e.id}"]`) || {}).textContent || "";
        return [et, e.type === "checkbox" ? (e.checked ? "Sí" : "No") : e.tagName === "SELECT" ? e.selectedOptions[0].text : e.type === "date" ? e.value.split("-").reverse().join("/") : e.value]; });
      const bloques = [{ t: "par", x: "Datos cargados", negrita: true }, { t: "datos", f: datos }, { t: "grande", et: caja.querySelector(".etiqueta").textContent, x: res.textContent }];
      caja.querySelectorAll("table").forEach(tb => {
        const filas = [...tb.tBodies[0].rows].map(r => [...r.cells].map(q => q.textContent)), cab = tb.tHead ? [...tb.tHead.rows[0].cells].map(q => q.textContent) : null;
        if (cab) bloques.push({ t: "tabla", cab, f: filas, an: cab.map((_, k) => k ? 3 : 1), num: cab.map((_, k) => k).slice(1) });
        else { const dos = filas.filter(q => q.length === 2); if (dos.length) bloques.push({ t: "datos", f: dos }); filas.filter(q => q.length === 1).forEach(q => bloques.push({ t: "par", x: q[0] })); }
      });
      const det = document.getElementById("det") || document.getElementById("consejo"); if (det && det.textContent.trim()) bloques.push({ t: "par", x: det.textContent });
      return pdf({ titulo: h1(), derecha: [DOCS.hoy()], bloques, pie: "Resultado orientativo de Cien Hilos." }, h1().replace(/[^\wáéíóúñ ]/gi, "").trim());
    }));
    const sc = [...document.scripts].map(s => s.src.split("/").pop()).find(s => XL[s]);
    if (sc) { const [pl, nom, celdas] = XL[sc]; caja.querySelector(".acciones").append(boton("Excel con mis datos", () => excel(pl, celdas(), nom)));
      const p = document.createElement("p"); p.className = "aviso"; p.textContent = T("Si el Excel se abre vacío, tocá «Habilitar edición»: los resultados se calculan ahí.", "Si el Excel se abre vacío, toca «Habilitar edición»: los resultados se calculan ahí."); caja.append(p); }
  });
})();
