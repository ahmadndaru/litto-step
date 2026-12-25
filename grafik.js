// Grafik fungsi: g = { j: 'eks', a, k, c } untuk k × a^x + c, atau { j: 'log', a, p, c } untuk ^a log (x − p) + c
const Grafik = (() => {
  const U = 20, R = 8, W = 2 * R * U, X = x => (x + R) * U, Y = y => (R - y) * U; let nomor = 0;
  const angka = v => { const r = Math.round(v * 100) / 100; return String(r === 0 ? 0 : r).replace('-', '−').replace('.', ','); };
  const basis = a => a < 1 ? `{1/${Math.round(1 / a)}}` : `${a}`, ekor = c => c ? ` ${c < 0 ? '−' : '+'} ${Math.abs(c)}` : '';
  const f = (g, x) => g.j === 'eks' ? g.k * g.a ** x + g.c : x > g.p ? Math.log(x - g.p) / Math.log(g.a) + g.c : NaN;
  const pangkat = g => g.a < 1 ? `(${basis(g.a)})^{x}` : `${g.a}^{x}`;
  const rumus = g => g.j === 'eks' ? `${g.k === 1 ? '' : g.k === -1 ? '−' : `${angka(g.k)} × `}${pangkat(g)}${ekor(g.c)}` : `^{${basis(g.a)}}log ${g.p ? `(x ${g.p < 0 ? '+' : '−'} ${Math.abs(g.p)})` : 'x'}${ekor(g.c)}`;
  const balik = g => { if (g.j === 'log') return `${pangkat({ a: g.a }).replace('x', `x${ekor(-g.c)}`)}${ekor(g.p)}`; const isi = `x${ekor(-g.c)}`; return `^{${basis(g.a)}}log ${g.k === 1 ? g.c ? `(${isi})` : 'x' : `{${isi}/${angka(g.k)}}`}`; };
  // titik potong dengan sumbu
  const potong = g => g.j === 'eks' ? { y: g.k + g.c, x: -g.c / g.k > 0 ? Math.log(-g.c / g.k) / Math.log(g.a) : null } : { y: g.p < 0 ? f(g, 0) : null, x: g.p + g.a ** -g.c };
  function sifat(g) {
    const t = potong(g), naik = g.j === 'eks' ? (g.a > 1) === (g.k > 0) : g.a > 1, ada = v => v !== null && Number.isFinite(v);
    return [['Arah', naik ? 'Selalu naik' : 'Selalu turun'], ['Asimtot', g.j === 'eks' ? `y = ${angka(g.c)}` : `x = ${angka(g.p)}`], ['Daerah asal', g.j === 'eks' ? 'semua bilangan real' : `x > ${angka(g.p)}`], ['Daerah hasil', g.j === 'eks' ? `y ${g.k > 0 ? '>' : '<'} ${angka(g.c)}` : 'semua bilangan real'], ['Potong sumbu Y', ada(t.y) ? `(0; ${angka(t.y)})` : 'tidak ada'], ['Potong sumbu X', ada(t.x) ? `(${angka(t.x)}; 0)` : 'tidak ada']];
  }
  function jalur(g, tukar) {
    let h = '', pena = false; const titik = (x, y) => { const [u, v] = tukar ? [y, x] : [x, y]; if (!Number.isFinite(y) || Math.abs(y) > 40) { pena = false; return; } h += `${pena ? 'L' : 'M'}${X(u).toFixed(1)} ${Y(v).toFixed(1)}`; pena = true; };
    if (g.j === 'log') for (let i = 0; i <= 400; i++) { const y = -9 + i * 18 / 400; titik(g.p + g.a ** (y - g.c), y); }   // ditelusuri lewat y supaya mulus di dekat asimtot
    else for (let i = 0; i <= 400; i++) { const x = -9 + i * 18 / 400; titik(x, f(g, x)); }
    return h;
  }
  function svg(g, { cermin = false, x = null } = {}) {
    const id = 'gk' + ++nomor, grid = [], teks = (x, y, t, s = '') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" ${s}>${t}</text>`;
    for (let i = -R + 1; i < R; i++) if (i) grid.push(`<path class="kisi" d="M${X(i)} 0V${W}M0 ${Y(i)}H${W}"/>`, i % 2 ? '' : teks(X(i), Y(0) + 12, angka(i), 'class="sb" text-anchor="middle"') + teks(X(0) - 5, Y(i) + 3.5, angka(i), 'class="sb" text-anchor="end"'));
    const t = potong(g), pt = []; const taruh = (x, y, s) => { if (Number.isFinite(x) && Number.isFinite(y) && Math.abs(x) < R - .2 && Math.abs(y) < R - .2 && !pt.some(p => p[0] === x && p[1] === y)) pt.push([x, y, s]); };
    if (t.y !== null) taruh(0, t.y, 'y'); if (t.x !== null) taruh(t.x, 0, 'x');
    const tegak = g.j === 'log', as = tegak ? g.p : g.c, asTampil = Math.abs(as) < R, naik = sifat(g)[0][1] === 'Selalu naik';
    // label titik ditaruh di sisi yang tidak dilewati kurva; label asimtot di ujung yang jauh dari kurva
    const label = pt.map(([x, y]) => { const kanan = x < 5, ly = Y(y) + (naik === kanan ? 15 : -8); return teks(X(x) + (kanan ? 8 : -8), ly, `(${angka(x)}; ${angka(y)})`, `class="lb" text-anchor="${kanan ? 'start' : 'end'}"`); }).join('');
    const kiriKosong = g.j === 'eks' && g.a < 1, y0 = f(g, x), adaX = x !== null && Number.isFinite(y0) && Math.abs(y0) <= R;
    const labelAs = !asTampil ? '' : tegak ? teks(X(as) + (as > 3 ? -6 : 6), g.a > 1 ? 14 : W - 8, `x = ${angka(as)}`, `class="as" text-anchor="${as > 3 ? 'end' : 'start'}"`) : teks(kiriKosong ? 6 : W - 6, Y(as) + (g.k > 0 ? 14 : -6), `y = ${angka(as)}`, `class="as" text-anchor="${kiriKosong ? 'start' : 'end'}"`);
    return `<svg class="grafik" viewBox="0 0 ${W} ${W}" role="img" aria-label="Grafik fungsi. ${sifat(g).map(v => v.join(': ')).join('. ')}."><defs><clipPath id="${id}"><rect width="${W}" height="${W}" rx="10"/></clipPath></defs><g clip-path="url(#${id})">${grid.join('')}<path class="sumbu" d="M${X(0)} 0V${W}M0 ${Y(0)}H${W}"/>${cermin ? `<path class="diag" d="M0 ${W}L${W} 0"/>` : ''}${asTampil ? `<path class="garisAs" d="${tegak ? `M${X(as)} 0V${W}` : `M0 ${Y(as)}H${W}`}"/>` : ''}${cermin ? `<path class="kurva dua" d="${jalur(g, 1)}"/>` : ''}<path class="kurva" d="${jalur(g)}"/>${adaX ? `<path class="bidik" d="M${X(x)} ${Y(0)}V${Y(y0)}H${X(0)}"/>` : ''}${pt.map(([x, y]) => `<circle class="titik" cx="${X(x)}" cy="${Y(y)}" r="4.5"/>`).join('')}${adaX ? `<circle class="titik pilih" cx="${X(x)}" cy="${Y(y0)}" r="5.500"/>` : ''}${labelAs}${label}</g></svg>`;
  }
  return { svg, f, rumus, balik, sifat, angka, R };
})();
if (typeof module !== 'undefined') module.exports = Grafik;
