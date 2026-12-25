// Pemeriksa terpisah: kunci dihitung ulang HANYA dari teks soal dan teks jawaban, tanpa melihat rumus pembuatnya.
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '../materi');
const BAB = new Function(fs.readdirSync(dir).sort().map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n') + ';return BAB')();
let gagal = 0, total = 0; const g = (...a) => { if (gagal++ < 30) console.log('GAGAL', ...a); };
// Kalkulator kecil untuk bahasa rumus aplikasi
function nilai(t, v = {}) {
  t = t.replace(/\s+/g, ' '); let i = 0; const sp = () => { while (t[i] === ' ') i++; }, ada = c => { sp(); return t.startsWith(c, i); }, ambil = c => { if (!ada(c)) throw Error(`butuh ${c} di "${t}" ke-${i}`); i += c.length; };
  const E = () => { let s = 1; if (ada('−')) { i++; s = -1; } let h = s * K(); for (;;) { if (ada('+')) { i++; h += K(); } else if (ada('−')) { i++; h -= K(); } else return h; } };
  const K = () => { let h = F(); for (;;) { sp(); if (ada('×')) { i++; h *= F(); } else if (ada('÷')) { i++; h /= F(); } else if (i < t.length && /[a-z({√^]/.test(t[i])) h *= F(); else return h; } };
  const F = () => { sp(); if (t[i] === '^') { i++; ambil('{'); const b = E(); ambil('}'); ambil('log'); const isi = F(); return isi > 0 ? Math.log(isi) / Math.log(b) : NaN; } let h = D(); if (ada('^{')) { i += 2; const p = E(); ambil('}'); h = h ** p; } return h; };
  const D = () => { sp(); let m; if (t[i] === '(') { i++; const h = E(); ambil(')'); return h; } if (t[i] === '√') { i++; ambil('{'); const h = E(); ambil('}'); return Math.sqrt(h); } if (t[i] === '{') { i++; const a = E(); ambil('/'); const b = E(); ambil('}'); return a / b; } if ((m = /^(\d{1,3}(?:\.\d{3})+|\d+)(,\d+)?/.exec(t.slice(i)))) { i += m[0].length; return +(m[1].replace(/\./g, '') + (m[2] || '').replace(',', '.')); } if (t[i] in v) return v[t[i++]]; throw Error(`tidak paham "${t}" ke-${i}`); };
  const h = E(); sp(); if (i < t.length) throw Error(`sisa "${t.slice(i)}" di "${t}"`); return h;
}
const sama = (a, b) => Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(a), Math.abs(b)), N = t => (t.match(/\d[\d.]*/g) || []).map(v => +v.replace(/\.$/, '').replace(/\./g, ''));
const OP = { '<': (a, b) => a < b, '>': (a, b) => a > b, '≤': (a, b) => a <= b + 1e-9, '≥': (a, b) => a >= b - 1e-9 };
function benar(s, x) { const p = s.split(/ ([<>≤≥]) /); let ok = true; for (let i = 1; i < p.length; i += 2) { const a = nilai(p[i - 1], { x }), b = nilai(p[i + 1], { x }), rapat = a === b || Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 1e-9 * Math.max(Math.abs(a), Math.abs(b)); if (Number.isNaN(a) || Number.isNaN(b)) return false; const dekat = rapat; ok &&= p[i] === '<' || p[i] === '>' ? !dekat && OP[p[i]](a, b) : dekat || OP[p[i]](a, b); } return ok; }
// titik uji: jaring setengahan, ditambah sekitar setiap angka batas di soal dan jawaban
const jaring = (q, a) => { const h = Array.from({ length: 81 }, (_, i) => -20 + i / 2).concat([500.5, 5000.5]); for (const v of N(a)) h.push(v, v - .25, v + .25, -v, -v - .25, -v + .25); return h; };
function cek(q, a) {
  const b = q.split('\n'), n = N(q), T = r => r.test(q), titik = [{ x: 1.3, a: 1.7, b: .6 }, { x: 2.1, a: .8, b: 2.3 }];
  if (T(/bakteri/)) { const h = T(/Berapa jam/) ? n[2] * 0 + n[0] * 2 ** (nilai(a) / n[1]) : 0; return h ? sama(h, n[2]) : sama(nilai(a), n[0] * 2 ** (n[2] / n[1])); }
  if (T(/radioaktif/)) return sama(nilai(a) * 2 ** (n[2] / n[1]), n[0]);
  if (T(/Tabungan/)) { let h = n[0]; for (let i = 0; i < n[2]; i++) h += h * n[1] / 100; return sama(h, nilai(a)); }
  if (T(/^f\(x\)/)) { const f = b[0].slice(7), F = x => nilai(f, { x }); if (T(/asimtot/)) return sama(F(-60), nilai(a.slice(4))); if (T(/Titik/)) return sama(F(0), nilai(a.slice(4, -1))); return sama(F(+/f\((\d+)\) =/.exec(b[1])[1]), nilai(a)); }
  if (T(/= p dan/)) { const m = b[0].split(' dan ').map(s => nilai(s.split(' = ')[0])); return sama(nilai(b[1].split(' = ')[0]), nilai(a, { p: m[0], q: m[1] })); }
  if (T(/^Syarat/)) return jaring(q, a).every(x => Number.isFinite(nilai(b[1], { x })) === benar(a, x));
  if (T(/[<>≤≥]/)) return jaring(q, a).every(x => benar(b[1], x) === benar(a, x));
  if (T(/^(Cari|Selesaikan)/)) {                      // memenuhi soal, dan tidak ada akar lain di jaring
    const [ki, ka] = b[1].split(' = '), D = x => nilai(ki, { x }) - nilai(ka, { x }), h = a.split(' atau ').map(s => nilai(s.replace('x = ', '')));
    if (!h.every(x => sama(nilai(ki, { x }), nilai(ka, { x })))) return false; if (/Cari/.test(q)) return true;
    let c = 0, x = -12.0137; while (x < 1100) { const y = x + (x < 10 ? .15 : x * .01); if (D(x) * D(y) < 0) c++; x = y; } return c === h.length;
  }
  if (T(/^(Sederhanakan|Tulis|Jabarkan|Rasionalkan)/)) { if (/^Rasionalkan/.test(q) && /\/[^}]*√/.test(a)) return false; return titik.every(v => sama(nilai(b[1], v), nilai(a, v))); }
  return b.length === 1 && sama(nilai(q), nilai(a));
}
const bentuk = t => { try { return nilai(t.replace(/^[xy] = /, ''), { x: 1.37, a: 1.71, b: .63, p: 1.13, q: 2.77 }); } catch { return t; } };
// Boleh dibatasi: node uji-soal.cjs eksponen
for (const b of Object.values(BAB).filter(b => !process.argv[2] || b.id === process.argv[2])) for (let l = 1; l <= 12; l++) {
  const x = b.L[l], unik = new Set(); if (!x.n || !x.dt || !x.inti || x.c.length !== 2 || x.t.length !== 3) g('isi langkah', b.id, l);
  const C = (q, a, ...k) => { total++; let ok = false; try { ok = cek(q, a); } catch (e) { return g('galat', ...k, e.message, q); } if (!ok) g(...k, JSON.stringify(q), '=>', a); };
  x.c.forEach(([q, , a], i) => C(q, a, `contoh ${b.id} ${l}.${i + 1}`));
  for (let s = 1; s <= 1500; s++) {
    const q = b.satu(l, s); unik.add(q.q); C(q.q, q.a[0], b.id, l, s);
    const o = q.pilih.map(v => v[0]), n = o.map(bentuk); if (o.length !== 4 || new Set(o).size !== 4 || o.filter(v => v === q.a[0]).length !== 1 || /NaN|undefined|Infinity/.test(JSON.stringify(q)) || /-/.test(q.q + o)) g('pilihan', b.id, l, s, JSON.stringify(q));
    const ka = bentuk(q.a[0]); if (n.filter(v => typeof v === 'number' && typeof ka === 'number' ? sama(v, ka) : v === ka).length !== 1) g('pilihan kembar nilainya', b.id, l, s, q.q, o);
  }
  if (b.lembar(l, 77, 10).length !== 10) g('lembar kurang', b.id, l);
  const q = b.satu(l, 7); console.log(b.id, l, `unik ${unik.size}/1500 |`, q.q.replace(/\n/g, ' ; '), '=>', q.a[0], '|', q.pilih.map(v => v[0]).join(' ; '), '|', q.pola);
}
console.log(total, 'soal,', gagal, 'gagal'); process.exitCode = gagal ? 1 : 0;
