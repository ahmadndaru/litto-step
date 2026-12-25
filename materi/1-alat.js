// Alat bersama pembuat soal. Soal selalu sama untuk pasangan (langkah, seed) yang sama.
// Penulisan rumus: {a/b} pecahan, ^{n} pangkat, _{n} indeks, √{n} akar. Tanda minus selalu "−".
const BAB = {};
const Mat = (() => {
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const rb = v => { const [a, b] = String(Math.round(v * 1e6) / 1e6).replace('-', '−').split('.'); return a.replace(/\B(?=(\d{3})+$)/g, '.') + (b ? ',' + b : ''); };
  const acak = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const kr = v => v < 0 ? `(${rb(v)})` : rb(v);                                   // bilangan negatif diberi kurung
  const fr = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; n /= g; d /= g; return d === 1 ? rb(n) : `${n < 0 ? '−' : ''}{${rb(Math.abs(n))}/${rb(d)}}`; };
  const pol = suku => suku.filter(([c]) => c).map(([c, v], i) => { const k = Math.abs(c), t = v ? (k === 1 ? '' : rb(k)) + v : rb(k); return i ? ` ${c < 0 ? '−' : '+'} ${t}` : (c < 0 ? '−' : '') + t; }).join('') || '0';
  const xp = (n, v = 'x') => n === 0 ? '' : n === 1 ? v : `${v}^{${rb(n)}}`;
  const pl = (...c) => pol(c.map((k, i) => [k, xp(c.length - 1 - i)]));            // pl(2, -3, 5) = 2x² − 3x + 5
  const ak = (k, r) => { if (!k) return '0'; for (let i = 2; i * i <= r; i++) while (r % (i * i) === 0) { r /= i * i; k *= i; } return r === 1 ? rb(k) : `${k === 1 ? '' : k === -1 ? '−' : rb(k)}√{${r}}`; };
  function buat({ id, nama, L, LEVEL, bahan, suruh, neg = [] }) {
    function satu(l, seed) {
      const r = acak(seed * 131 + l * 7919 + id.charCodeAt(0) * 977), I = (a, b) => a + Math.floor(r() * (b - a + 1)), P = a => a[Math.floor(r() * a.length)], A = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = I(0, i);[a[i], a[j]] = [a[j], a[i]]; } return a; };
      const T = (a, b) => { let v; do v = I(a, b); while (!v); return v; };        // seperti I, tetapi bukan nol
      const jenis = l === 12 ? I(1, 11) : l, min = neg.includes(jenis);
      for (let coba = 0; coba < 5000; coba++) {
        const b = bahan[jenis]({ I, P, A, T }); if (!b) continue;
        const f = b.f || rb, tulis = v => typeof v === 'number' ? f(v) : v, a = tulis(b.a), op = new Map([[a, '']]);
        const layak = v => typeof v === 'string' ? v && !/NaN|undefined|Infinity/.test(v) && (min || !/^(−|0$)/.test(v)) : Number.isFinite(v) && (min || v > 0) && Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
        for (const [v, k] of A(b.s || [])) if (op.size < 4 && layak(v) && !op.has(tulis(v))) op.set(tulis(v), k);
        const m = /^(−?)\{?(\d+)(?:\/(\d+)\})?$/.exec(a);
        if (typeof b.a === 'number') { const u = b.u || (Number.isInteger(b.a) ? 1 : .5); for (const g of A([1, -1, 2, -2, 3, -3])) { const v = b.a + g * u; if (op.size < 4 && layak(v) && !op.has(tulis(v))) op.set(tulis(v), 'salah hitung'); } }
        else if (m) for (const g of A([1, -1, 2, 3, 4])) { const n = (m[1] ? -1 : 1) * m[2] + g, v = fr(n, +(m[3] || 1)); if (op.size < 4 && (min || n > 0) && !op.has(v)) op.set(v, 'salah hitung'); }
        if (op.size < 4) continue;
        return { l, seed, q: b.q, a: [a], pola: b.pola, pilih: A([...op]) };
      }
      throw new Error(`tidak ada soal untuk ${id} ${l}`);
    }
    function lembar(l, seed, n) { const h = [], ada = new Set(); for (let i = 0; h.length < n && i < 900; i++) { const q = satu(l, seed * 1000 + i); if (ada.has(q.q)) continue; ada.add(q.q); h.push(q); } return h; }
    return { id, nama, L, LEVEL, N: 12, satu, lembar, suruh: suruh || (() => 'Kerjakan di kertas. Tulis jawaban paling sederhana.') };
  }
  return { buat, gcd, rb, kr, fr, pol, xp, pl, ak };
})();
