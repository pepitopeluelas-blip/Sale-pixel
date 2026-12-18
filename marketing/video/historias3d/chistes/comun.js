// Utilidades de página: tiempo de una palabra y cierre "sígueme"
const Wt = (li, sub, end) => { const w = TL[li].w.find(x => x[0].toLowerCase().includes(sub)); if (!w) throw 'palabra ' + sub; return end ? w[2] : w[1]; };
function setA(id, a, b) { const el = document.getElementById(id); el.dataset.a = a; if (b !== undefined) el.dataset.b = b; }
function runAll(SCN, last, extra) { motorRun(SCN, last); const s0 = window.seek; window.seek = t => { s0(t); overlays(t); extra && extra(t);
  const f = document.getElementById('fol'); if (f) { const on = t > END + 1.6; f.textContent = on ? 'Siguiendo ✓' : 'Seguir'; f.style.background = on ? '#3a3b3c' : '#1877f2'; } }; window.seek(0); }
