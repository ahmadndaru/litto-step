{
const app = document.getElementById('app'), SOAL = 10, KG = 'mtk-umum';
const $ = s => app.querySelector(s), esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const mm = d => `${Math.floor(d / 60)}:${String(Math.floor(d % 60)).padStart(2, '0')}`, koma = v => String(Math.round(v * 10) / 10).replace('.', ',');
const benih = () => 1 + Math.floor(Math.random() * 8e5), kini = () => Date.now();
const median = a => { a = [...a].sort((x, y) => x - y); const n = a.length; return n ? (n % 2 ? a[n >> 1] : (a[n / 2 - 1] + a[n / 2]) / 2) : 0; };
const baca = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
let bisaSimpan = true, layar = 'peta', data = {}, jam = null, tekanAkhir = 0, saat = kini(), tebak = false, ajakPasang = null;
const tulisKe = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); bisaSimpan = true; } catch { bisaSimpan = false; } };

// ---- Data umum. Semua yang dibaca dari luar dibersihkan. ----
const bersihNama = t => String(t ?? '').replace(/[^\p{L}\p{M} .'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);
const g0 = baca(KG) || {}, G = { nama: bersihNama(g0.nama), tanya: g0.tanya ? 1 : 0, tk: +g0.tk || 0, bab: String(g0.bab || ''), nanti: g0.nanti ? 1 : 0 };
const simpanG = () => tulisKe(KG, G);
const sapa = t => G.nama ? `${esc(G.nama)}, ${t[0].toLowerCase()}${t.slice(1)}` : t;

// ---- Daftar bab dan sub-babnya. Bab baru cukup ditambah di sini, lalu berkasnya di materi/ dan index.html. Huruf pertama id sub-bab harus berbeda-beda (dipakai kode kemajuan). ----
const DAFTAR = [['Bab 1: Eksponen', ['eksponen', 'logaritma']]], SIMBOL = { eksponen: 'a<sup>x</sup>', logaritma: 'log' }, URUT = DAFTAR.flatMap(v => v[1]);
const simbol = id => `<span class="simbol" aria-hidden="true"><span>${SIMBOL[id] || 'x'}</span></span>`;
const babAda = () => URUT.filter(k => BAB[k]);

// ---- Bab yang sedang dibuka ----
let B, L, LEVEL, N, S;
const MAKS_SAL = 60;                          // catatan salah: {l, e} menunjuk soalnya, p pilihan yang keliru
const kosong = () => ({ v: 2, awal: null, akhir: null, st: {}, runs: [], lv: {}, sesi: null, tot: { n: 0, d: 0 }, sal: null, beres: 0 });
const A = (v, a, b, g = 0) => Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : g, larik = v => Array.isArray(v) ? v : [];
const bersihJ = v => larik(v).slice(0, 40).map(j => ({ l: A(j?.l, 1, 12, 1) | 0, e: A(j?.e, 1, 1e6, 1) | 0, p: A(j?.p, -1, 3, -1) | 0, s: A(j?.s, 0, 3600), g: j?.g ? 1 : 0 }));
const bersihSal = v => larik(v).slice(-MAKS_SAL).map(r => ({ l: A(r?.l, 1, 12, 1) | 0, e: A(r?.e, 1, 1e9, 1) | 0, p: A(r?.p, 0, 3) | 0 }));
function bersih(x) {
  const h = kosong(); if (!x || typeof x !== 'object') return h;
  for (const k of ['awal', 'akhir']) { const j = bersihJ(x[k]?.j); if (j.length >= 12) h[k] = { b: A(x[k].b, 1, 1e6, 1) | 0, j, t: A(x[k].t, 0, 9e12) }; }
  for (let l = 1; l <= 12; l++) { const s = x.st?.[l]; if (s && ['tuntas', 'longgar', 'kuasai'].includes(s.s)) h.st[l] = { s: s.s, t: A(s.t, 0, 9e12) }; }
  h.runs = larik(x.runs).slice(-80).map(r => ({ l: A(r?.l, 1, 12, 1) | 0, e: A(r?.e, 1, 1e6, 1) | 0, w: A(r?.w, 0, 36000), n: A(r?.n, 1, 12, 10) | 0, x: A(r?.x, 0, 12) | 0, t: A(r?.t, 0, 9e12) }));
  h.tot = { n: A(x.tot?.n, 0, 1e5) | 0, d: A(x.tot?.d, 0, 1e7) };
  for (let i = 0; i < 4; i++) if (x.lv?.[i]) h.lv[i] = 1;
  if (Array.isArray(x.sal)) h.sal = bersihSal(x.sal); h.beres = A(x.beres, 0, 1e5) | 0;
  const z = x.sesi, jd = A(z?.jd, 0, 9e12);
  if (z?.m === 'tes' && ['awal', 'akhir', 'dulu', 'obat'].includes(z.jn)) {
    const q = larik(z.q).slice(0, 40).map(v => [A(v?.[0], 1, 12, 1) | 0, A(v?.[1], 1, 1e6, 1) | 0]);
    if (q.length) h.sesi = { m: 'tes', jn: z.jn, b: A(z.b, 1, 1e6, 1) | 0, q, j: bersihJ(z.j).slice(0, q.length), lv: A(z.lv, 0, 3) | 0, a: z.a ? 1 : 0, t0: A(z.t0, 0, kini(), kini()), jd, jk: String(z.jk || '').slice(0, 10) };
  }
  if (z?.m === 'lembar') h.sesi = { m: 'lembar', l: A(z.l, 1, 12, 1) | 0, e: A(z.e, 1, 1e6, 1) | 0, t0: A(z.t0, 0, kini(), kini()), w: z.w === null ? null : A(z.w, 0, 36000), x: larik(z.x).map(v => A(v, 0, SOAL - 1) | 0), jd, b: larik(z.b).slice(0, 2).map(v => A(v, 0, SOAL - 1) | 0), bj: Array.isArray(z.bj) ? z.bj.slice(0, 2).map(v => String(v).slice(0, 60)) : null, sb: Object.fromEntries(Object.entries(z.sb && typeof z.sb === 'object' ? z.sb : {}).slice(0, SOAL).map(([i, p]) => [A(i, 0, SOAL - 1) | 0, A(p, 0, 3) | 0])) };
  return h;
}
const kunci = id => 'mtk-bab-' + id, muat = id => bersih(baca(kunci(id))), simpan = () => tulisKe(kunci(B.id), S);
function pilihBab(id) { B = BAB[id] || BAB[URUT[0]]; ({ L, LEVEL, N } = B); S = muat(B.id); if (!S.sal) { S.sal = []; for (const z of [S.awal, S.akhir]) if (z) rekamTes(z.j); } G.bab = B.id; simpanG(); }
const kecil = l => L[l].n.toLowerCase(), target = (l, n = SOAL) => L[l].dt * n;

// ---- Kode kemajuan: pendek, berisi semua bab, dan mencatat waktu tiap langkah ----
const e36 = (v, n) => Math.min(36 ** n - 1, Math.max(0, Math.round(v))).toString(36).padStart(n, '0'), HARI = 864e5, STS = ['', 'tuntas', 'longgar', 'kuasai'];
const cekSandi = t => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36); };
const b64 = t => btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''), dari64 = t => new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
function kode() {
  const tes = z => z ? '1' + e36(z.b, 4) + e36(z.t / HARI, 3) + z.j.slice(0, 12).map(j => e36(j.p < 0 ? 0 : j.p + 1 + (j.g ? 4 : 0), 1) + e36(j.s * 10, 3)).join('') : '0';
  const isi = babAda().map(id => {
    const s = id === B.id ? S : muat(id); if (!s.awal) return '';
    const langkah = Array.from({ length: 12 }, (_, i) => { const l = i + 1, v = s.st[l], r = s.runs.filter(r => r.l === l).sort((a, b) => a.w / a.n - b.w / b.n)[0]; return e36(STS.indexOf(v?.s || ''), 1) + e36(v ? v.t / HARI : 0, 3) + e36(r ? r.w : 0, 3) + e36(r ? r.x : 0, 1); }).join('');
    const r = jumlah(s); return id[0] + tes(s.awal) + tes(s.akhir) + langkah + e36(r.n, 3) + e36(r.d, 5) + e36(Object.keys(s.lv).reduce((t, i) => t + 2 ** i, 0), 1) + (s.sal ? e36(s.beres, 2) + s.sal.slice(-20).map(r => e36(r.l, 1) + e36(r.e, 6) + r.p).join('') : '');
  }).filter(Boolean).join('.') + '~' + b64(G.nama);
  return `MT1-${cekSandi(isi)}-${isi}`;
}
function bukaKode(t) {
  const m = /^MT1-([a-z0-9]+)-([a-z0-9.]+)~([\w-]*)$/i.exec(t.replace(/\s+/g, '')); if (!m || cekSandi(`${m[2]}~${m[3]}`) !== m[1]) return null;
  try {
    const bab = {};
    for (const p of m[2].split('.')) {
      const id = URUT.find(k => k[0] === p[0]); let i = 1; const a = n => { const v = parseInt(p.slice(i, i += n), 36); if (Number.isNaN(v)) throw 0; return v; };
      const tes = () => { if (!a(1)) return null; const b = a(4), t = a(3) * HARI; return { b, t, j: Array.from({ length: 12 }, (_, k) => { const p = a(1), s = a(3) / 10; return { l: k + 1, e: b + k + 1, p: p ? (p - 1) % 4 : -1, g: p > 4, s }; }) }; };
      const x = { awal: tes(), akhir: tes(), st: {}, runs: [], lv: {} };
      for (let l = 1; l <= 12; l++) { const s = STS[a(1)], t = a(3) * HARI, w = a(3), salah = a(1); if (s) x.st[l] = { s, t }; if (w) x.runs.push({ l, e: 1, w, n: SOAL, x: salah, t }); }
      const n = a(3), d = a(5), lv = a(1); for (let k = 0; k < 4; k++) if (lv >> k & 1) x.lv[k] = 1;
      const r = jumlah(bersih(x)); x.tot = { n: Math.max(0, n - r.n), d: Math.max(0, d - r.d) }; if (i < p.length) { x.beres = a(2); x.sal = []; while (i < p.length) x.sal.push({ l: a(1), e: a(6), p: a(1) }); } bab[id] = bersih(x);
    }
    return { bab, nama: bersihNama(m[3] ? dari64(m[3]) : '') };
  } catch { return null; }
}

// ---- Penilaian ----
const soalDari = j => B.satu(j.l, j.e), benar = j => j.p >= 0 && !j.g && soalDari(j).pilih[j.p][0] === soalDari(j).a[0];   // tebakan tidak dihitung bisa
const pokok = j => j.slice(0, N), cepat = j => j.s <= L[j.l].dt * 3;
const layakUlang = j => pokok(j).filter(x => x.l < N && benar(x) && cepat(x)).map(x => x.l);
function tempatkan(j) { const ulang = j.slice(N), lulus = ulang.filter(x => benar(x) && cepat(x)).map(x => x.l); return layakUlang(j).filter(l => ulang.some(x => x.l === l) ? lulus.includes(l) : lulus.length * 2 >= ulang.length); }
const belum = () => Array.from({ length: N }, (_, i) => i + 1).filter(l => !S.st[l]);
function banding() {
  const a = pokok(S.awal.j), b = pokok(S.akhir.j), x = a.map(benar), y = b.map(benar), na = x.filter(Boolean).length, nb = y.filter(Boolean).length;
  const dua = a.map((_, i) => i).filter(i => x[i] && y[i]), sa = median(dua.map(i => a[i].s)), sb = median(dua.map(i => b[i].s)), hemat = dua.length > 2 && sb < sa * .95;
  return { x, y, na, nb, sa, sb, hemat, maju: nb > na || (nb === na && hemat) };
}
const levelDari = l => LEVEL.findIndex(v => v[1].includes(l)), soalLama = v => pokok(S.awal.j).filter(j => LEVEL[v][1].includes(j.l) && !benar(j));
const jumlah = s => ({ n: s.tot.n + s.runs.reduce((t, r) => t + r.n, 0), d: s.tot.d + s.runs.reduce((t, r) => t + r.w, 0) + [s.awal, s.akhir].reduce((t, z) => t + (z ? z.j.reduce((a, j) => a + j.s, 0) : 0), 0) });
const lama = d => d < 60 ? `${Math.round(d)} detik` : d < 3600 ? `${Math.round(d / 60)} menit` : `${Math.floor(d / 3600)} jam${Math.round(d % 3600 / 60) ? ` ${Math.round(d % 3600 / 60)} menit` : ''}`;
function sisaWaktu() { const c = S.runs.map(r => r.w / target(r.l, r.n)), k = c.length ? Math.min(2, Math.max(.6, median(c))) : 1; return belum().reduce((t, l) => t + target(l) * k + 90, 0) + 300; }
const berjalan = z => Math.max(0, ((z.jd || saat) - z.t0) / 1000);
function nilai(t) {
  t = String(t).trim().replace(/−/g, '-'); const tanda = /^[^\d]*-/.test(t) ? -1 : 1, m = /(\d+)\s*\/\s*(\d+)/.exec(t); if (m) return tanda * m[1] / m[2];
  t = t.replace(/[^\d.,]/g, '').replace(/[.,]+$/, ''); if (!t) return NaN; return tanda * (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t) ? t.replace(/\./g, '') : t).replace(',', '.');
}
const diketik = q => /^−?(\d[\d.]*(,\d+)?|\{[\d.]+\/[\d.]+\})$/.test(q.a[0]);
const cocok = (q, t) => diketik(q) ? Math.abs(nilai(t) - nilai(q.a[0].replace(/\./g, ''))) < 1e-6 : t === q.a[0];

// ---- Catatan jenis salah ----
const rekam = (l, e, p) => { S.sal.push({ l, e, p }); if (S.sal.length > MAKS_SAL) S.sal.shift(); };
const rekamTes = j => { for (const x of j) if (x.p >= 0 && !x.g && !benar(x)) rekam(x.l, x.e, x.p); };   // tebakan dan yang dilewati tidak punya sebab yang pasti
const sebab = r => soalDari(r).pilih[r.p]?.[1] || '';
const pilihanDari = (q, t) => q.pilih.findIndex(([v, k]) => k && (diketik(q) ? Math.abs(nilai(t) - nilai(v.replace(/\./g, ''))) < 1e-6 : t === v));
function rekap() {                            // [jenis, catatan-catatannya], terbanyak dulu
  const m = new Map(); for (const r of S.sal) { const k = sebab(r); if (!k) continue; const j = jenisSalah(k); m.set(j, [...(m.get(j) || []), { ...r, k }]); }
  return [...m].sort((a, b) => b[1].length - a[1].length);
}
function soalObat(jk, n = 8) {                // soal baru dari langkah yang pernah keliru, dan punya jebakan sejenis
  const asal = (rekap().find(([j]) => j[0] === jk) || [0, []])[1].map(r => r.l), h = []; if (!asal.length) return h;
  for (let i = 0; h.length < n; i++) { const l = asal[(asal.length - 1 - i % asal.length)]; let e = benih(); for (let c = 0; c < 80 && !B.satu(l, e).pilih.some(([, k]) => k && jenisSalah(k)[0] === jk); c++) e = benih(); h.push([l, e]); }
  return h;
}

// ---- Potongan tampilan ----
function rumus(t) {                          // {a/b} pecahan, ^{n} pangkat, _{n} indeks, √{n} akar; boleh bersarang
  let h = '';
  const isi = i => { let d = 0, j = i, g = -1; for (; j < t.length; j++) { if (t[j] === '{') d++; else if (t[j] === '}') { if (!--d) break; } else if (t[j] === '/' && d === 1 && g < 0) g = j; } return [t.slice(i + 1, j), j + 1, g < 0 ? -1 : g - i - 1]; };
  for (let i = 0; i < t.length;) {
    const c = t[i];
    if ((c === '^' || c === '_') && t[i + 1] === '{') { const [x, j] = isi(i + 1), k = c === '^' ? 'sup' : 'sub'; h += `<${k}>${rumus(x)}</${k}>`; i = j; }
    else if (c === '√' && t[i + 1] === '{') { const [x, j] = isi(i + 1); h += `<span class="akar">√<span>${rumus(x)}</span></span>`; i = j; }
    else if (c === '{') { const [x, j, g] = isi(i); h += g < 0 ? rumus(x) : `<span class="pc"><span>${rumus(x.slice(0, g))}</span><span>${rumus(x.slice(g + 1))}</span></span>`; i = j; }
    else { h += c; i++; }
  }
  return h;
}
const rapi = t => rumus(esc(t));
const baris = t => String(t).split('\n').map(v => `<span>${rapi(v)}</span>`).join('');
const soal = (q, kunci) => `<div class="soalT">${baris(q.q)}${kunci ? `<b>${rapi(q.a[0])}</b>` : ''}</div>`;
const soalTes = q => `<div class="soalT jumbo ${/[a-z]{4,} [a-z]+ [a-z]/i.test(q.q) && q.q.length > 60 ? 'panjang' : ''}">${baris(q.q)}</div>`;
const contoh = ([q, , a]) => `<div class="soalT">${baris(q)}<b>${rapi(a)}</b></div>`;
const tombol = (a, t, kelas = '', x = '') => `<button class="${kelas}" data-a="${a}" ${x}>${t}</button>`, bukaL = (l, t, kelas = '') => tombol('buka', t, kelas, `data-l="${l}"`);
const gbr = (n, kelas = 'ikon') => `<img class="${kelas}" src="gambar/${n}.webp" alt="" ${kelas === 'ikon' ? 'loading="lazy"' : ''}>`;
const strip = (n, besar, kecil = '') => `<div class="strip">${gbr(n)}<div><strong>${besar}</strong>${kecil ? `<p>${kecil}</p>` : ''}</div></div>`;
const lencana = t => `<p class="lencana">${t}</p>`, puji = (k, n = '') => sapa(KATA.puji[k].replace('{n}', n));
const kertas = () => `<div class="hujan" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--d:${(i * 83) % 700}ms;--g:${(i * 53) % 90 - 45}px;--p:${(i * 97) % 360}deg"></i>`).join('')}</div>`;
const setara = m => KATA.durasi.find(d => m <= d[0]) || KATA.durasi[KATA.durasi.length - 1];
function dorong() { const n = belum().length, m = Math.max(5, Math.round(sisaWaktu() / 300) * 5), [, g, t, ekor] = setara(m); return strip(g, t, `Sisa <b>${n} langkah</b>, ±${lama(m * 60)}. ${ekor}`); }
const info = '<span id="info" role="status"></span>';
const peringatan = () => bisaSimpan ? '' : '<p class="pesan">Browser ini tidak mengizinkan penyimpanan. Salin kode kemajuan sebelum menutup halaman.</p>';
const isianKode = () => `<textarea id="kode" aria-label="Kode kemajuan" placeholder="Tempel kode yang diawali MT1-"></textarea><div class="baris">${tombol('pakaiKode', 'Pulihkan')}<span id="infokode" role="status"></span></div>`;
const isianNama = (t, lewat) => `<form class="isian" data-f="nama"><input id="nama-in" maxlength="16" autocomplete="given-name" aria-label="Nama panggilan" placeholder="Nama panggilanmu" value="${esc(G.nama)}"><div class="baris"><button class="u besar">${t}</button>${lewat ? tombol('lewatNama', 'Lewati', 'k') : ''}</div></form>`;
const kartuKode = (judul, t) => `<section class="kartu"><h3>${judul}</h3><p>${t}</p>${tombol('salinKode', 'Salin kode')} ${info}</section>`;
const tulisSimpan = n => n ? `Simpan, ${n} salah` : 'Semua benar, simpan';
const ARTI = { tuntas: 'tuntas', longgar: 'tuntas, kecepatan menyusul', kuasai: 'sudah dikuasai' };
// kata panjang diberi tanda penggal supaya muat di kolom peta
const PENGGAL = 'per-tidak-sama-an per-sa-maan per-tum-buh-an pe-lu-ruh-an ga-bung-an cam-pur-an me-rasio-nal-kan eks-po-nen-sial eks-po-nen lo-ga-rit-ma pe-nye-but ne-ga-tif peng-u-bah me-ngu-bah kua-drat pe-cah-an ber-pang-kat pang-kat se-li-sih ope-ra-si ben-tuk'.split(' ').map(k => [new RegExp(k.replace(/-/g, ''), 'i'), k.split('-').map(v => v.length)]);
const penggal = t => t.split(' ').map(w => { const k = PENGGAL.find(([r]) => r.test(w) && w.length === r.source.length); if (!k) return w; let i = 0; return k[1].map(n => w.slice(i, i += n)).join('\u00AD'); }).join(' ');
const peta = () => { const b = belum()[0]; return `<div class="peta">${L.slice(1).map((x, i) => { const l = i + 1, s = S.st[l]?.s; return `<button class="lk ${s || ''} ${l === b ? 'kini' : ''}" style="--i:${i}" data-a="buka" data-l="${l}" aria-label="Langkah ${l}, ${x.n}, ${ARTI[s] || (l === b ? 'berikutnya' : 'belum')}"><span>${l}</span>${penggal(x.n)}</button>`; }).join('')}</div><div class="ket"><span class="t">Tuntas</span>${Object.values(S.st).some(v => v.s === 'longgar') ? '<span class="l">Tuntas, kecepatan menyusul</span>' : ''}<span class="k">Sudah dikuasai sejak awal</span>${b ? '<span class="n">Berikutnya</span>' : ''}<span>Belum</span></div>`; };
function tampil(h) {                          // tangan menunjuk tombol utama sampai pengguna tiga kali menekannya
  clearInterval(jam); app.innerHTML = h; scrollTo(0, 0); isiTabung();
  if (G.tk >= 3 || layar === 'tes' || layar === 'nama' || (layar === 'lembar' && S.sesi?.w === null)) return;
  $('button.u')?.insertAdjacentHTML('beforeend', `<span class="tangan" aria-hidden="true"><img src="gambar/tangan.webp" alt=""></span>`);
}
const panjang = w => w < 60 ? `${w} detik` : `${Math.floor(w / 60)} menit${w % 60 ? ` ${w % 60} detik` : ''}`;
const bilah = (w, tg) => { const m = Math.max(w, tg) || 1; return `<div class="waktu"><span>Waktumu</span><div><i class="${w <= tg ? 'ok' : ''}" style="width:${w / m * 100}%"></i></div><b>${panjang(w)}</b><span>Target ideal</span><div><i class="tg" style="width:${tg / m * 100}%"></i></div><b>${panjang(tg)}</b></div>`; };
function catatan() {                          // tabung waktu: garis target sama tinggi, cairan di bawah garis berarti lebih cepat
  if (!S.runs.length) return '';
  const GARIS = 62, d = L.slice(1).map((x, i) => { const r = S.runs.filter(r => r.l === i + 1), g = target(i + 1); return { l: i + 1, g, t: r.length ? Math.min(...r.map(r => r.w / r.n)) * SOAL : 0 }; }), ada = d.filter(v => v.t), ok = ada.filter(v => v.t <= v.g).length;
  return `<section class="kartu" id="tabung"><h2>Kecepatanmu</h2>${lencana(ok && ok === ada.length && ok > 1 ? puji('tabungSemua') : ok ? puji('tabung', ok) : puji('tabungNol'))}<div class="tabung" style="--t:${GARIS}%">${d.map(v => `<div class="${v.t ? '' : 'sepi'}" style="--i:${v.l - 1}" title="${esc(L[v.l].n)}"><b>${v.t ? mm(v.t) : S.st[v.l]?.s === 'kuasai' ? 'lewat' : '–'}</b><div class="kaca"><div>${v.t ? `<i class="${v.t <= v.g ? 'ok' : ''}" style="--h:${Math.min(96, Math.max(10, v.t / v.g * GARIS)).toFixed(1)}%"></i>` : ''}</div><img src="gambar/tabung.webp" alt=""></div><span>${v.l}</span><small>${mm(v.g)}</small></div>`).join('')}</div><div class="ket kt"><span class="t">Lebih cepat dari target</span><span class="n">Hampir sampai</span><span class="g">Target ideal</span></div></section>`;
}
function isiTabung() {
  const e = $('.tabung'); if (!e || !window.IntersectionObserver || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  e.classList.add('tunggu'); const o = new IntersectionObserver(v => { if (v.some(x => x.isIntersecting)) { o.disconnect(); e.classList.replace('tunggu', 'jalan'); } }, { threshold: .35 }); o.observe(e);
}
function kartuSalah() {
  const r = rekap(), maks = r[0]?.[1].length; if (!S.awal) return '';
  const beres = S.beres ? `<p>${S.beres} salah sudah kamu bereskan.</p>` : '';
  if (!r.length) return `<section class="kartu"><h2>Jenis salahmu</h2><p>Tidak ada salah yang tersisa di catatan.</p>${beres}</section>`;
  return `<section class="kartu" id="jenis"><h2>Jenis salahmu</h2><p>Latih yang teratas dulu. Jawaban benar di latihan khusus menghapus satu catatan.</p>${beres}<ul class="jenis">${r.map(([j, d], i) => { const c = new Map(); d.forEach(v => c.set(v.k, (c.get(v.k) || 0) + 1)); const sering = [...c].sort((a, b) => b[1] - a[1]).slice(0, 2).map(v => rapi(v[0])).join('; '); return `<li><div><h3>${j[1]}</h3><div class="batang"><i style="width:${d.length / maks * 100}%"></i></div><b>${d.length}×</b></div><p>Contohnya: ${sering}.</p>${i ? '' : `<p><b>${j[2]}</b></p>`}${tombol('obat', 'Latih ini', i ? '' : belum().length ? '' : 'u', `data-j="${j[0]}"`)}</li>`; }).join('')}</ul></section>`;
}
const barisBahas = (j, judul) => { const q = soalDari(j), y = benar(j); return `<details class="bahas ${y ? 'ok' : ''}"><summary><span>${judul}</span><em>${y ? `Benar, ${koma(j.s)} detik` : j.p < 0 ? 'belum dicoba' : j.g ? 'menebak' : 'hampir benar'}</em></summary>${soal(q, 1)}<p>Jawabanmu: <b>${j.p < 0 ? 'dilewati' : rapi(q.pilih[j.p][0])}</b>${j.g ? ' (menebak)' : ''}. Kuncinya: <b>${rapi(q.a[0])}</b>.</p>${!y && j.p >= 0 && q.pilih[j.p][1] ? `<p>Kemungkinan sebabnya: ${rapi(q.pilih[j.p][1])}.</p>` : ''}<p>Pola: ${rapi(q.pola)}</p></details>`; };
// ---- Grafik ----
const BASIS = [1 / 4, 1 / 3, 1 / 2, 2, 3, 4], KALI = [-3, -2, -1, 1, 2, 3];
const CONTOHG = {                              // grafik kecil di halaman langkah: [keterangan, fungsi]
  eksponen: { 9: [['Basis 2: makin ke kanan makin besar, tanda tetap.', { j: 'eks', a: 2, k: 1, c: 0 }], ['Basis {1/2}: makin ke kanan makin kecil, tanda berbalik.', { j: 'eks', a: .5, k: 1, c: 0 }]], 10: [['Asimtotnya turun ke y = −5, mengikuti angka di belakang.', { j: 'eks', a: 2, k: 3, c: -5 }]] },
  logaritma: { 8: [['Kurva tidak pernah menyentuh x = 3. Di kirinya kosong.', { j: 'log', a: 2, p: 3, c: 0 }]], 11: [['Basis 2: selalu naik, arah tanda tetap.', { j: 'log', a: 2, p: 1, c: 0 }], ['Basis {1/2}: selalu turun, arah tanda berbalik.', { j: 'log', a: .5, p: -3, c: 0 }]] }
};
let GR = { j: 'eks', a: 2, k: 1, p: 0, c: 0, cermin: 0, x: 1 };
const grafikLangkah = l => { const d = CONTOHG[B.id]?.[l]; return d ? `<div class="dua">${d.map(([t, f]) => `<figure class="contoh">${Grafik.svg(f)}<figcaption><b>f(x) = ${rapi(Grafik.rumus(f))}</b><p>${rapi(t)}</p></figcaption>${tombol('grafik', 'Geser sendiri', '', `data-g="${esc(JSON.stringify(f))}"`)}</figure>`).join('')}</div>` : ''; };
function isiGrafik() {
  const y = Grafik.f(GR, GR.x), n = Grafik.angka;
  $('#gambarG').innerHTML = Grafik.svg(GR, { cermin: GR.cermin, x: GR.x }); $('#rumusG').innerHTML = `f(x) = ${rapi(Grafik.rumus(GR))}`;
  $('#sifatG').innerHTML = Grafik.sifat(GR).map(([a, b]) => `<tr><td>${a}</td><td><b>${esc(b)}</b></td></tr>`).join('');
  $('#bacaG').innerHTML = Number.isFinite(y) ? `f(${n(GR.x)}) = <b>${n(y)}</b>` : `f(${n(GR.x)}) <b>tidak ada</b>, karena isi log tidak positif`;
  $('#cerminG').innerHTML = GR.cermin ? `<span class="kunciG satu">f(x)</span><span class="kunciG">f<sup>−1</sup>(x) = ${rapi(Grafik.balik(GR))}</span>` : '';
  app.querySelectorAll('[data-s]').forEach(e => { const k = e.dataset.s, o = e.parentElement.querySelector('output'), v = GR[k]; o.innerHTML = rapi(k === 'a' && v < 1 ? `{1/${Math.round(1 / v)}}` : n(v)); });
}
const terpasang = () => matchMedia('(display-mode:standalone)').matches || navigator.standalone === true, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
function kartuPasang() {
  if (terpasang() || G.nanti || !(ajakPasang || (ios && location.protocol === 'https:'))) return '';
  return `<section class="kartu cheat"><img class="logo" src="gambar/ikon-192.png" alt=""><div><h2>Simpan di layar utama</h2><p>Buka seperti aplikasi. Bisa dipakai tanpa internet.</p>${ajakPasang ? '' : '<p>Di Safari, ketuk <b>Bagikan</b>, lalu <b>Tambahkan ke Layar Utama</b>. Salin kode kemajuanmu dulu, lalu tempel di aplikasi barunya.</p>'}<div class="baris rapat">${ajakPasang ? tombol('pasang', 'Pasang') : ''}${tombol('pasangNanti', 'Nanti saja', 'k')}</div></div></section>`;
}
const ringkas = () => { const s = N - belum().length, r = jumlah(S); return `<div class="empat">${[['jam', 'Waktu latihan', lama(r.d)], ['tangga', 'Langkah', `${s} dari 12`], ['piala', 'Kemajuan', `${Math.round(s / N * 100)}%`], ['lembar', 'Soal di kertas', r.n]].map(([g, t, v]) => `<div class="kartu">${gbr(g)}<span>${t}</span><strong>${v}</strong></div>`).join('')}</div>`; };
const menitTes = id => Math.ceil(BAB[id].L.slice(1).reduce((t, x) => t + x.dt, 0) * 2 / 60);
const gambar = () => { (lihat[layar] || lihat.bab)(); }, ke = (l, d = {}) => { layar = l; data = d; judulBab(); gambar(); };

const lihat = {
  tes() {
    const z = S.sesi, i = z.j.length, q = B.satu(...z.q[i]), tiga = z.j.slice(-3), buntu = z.jn === 'awal' && i < N && tiga.length === 3 && tiga.every(j => !benar(j));
    if (z.jd) return lihat.jeda();
    const nm = { awal: i < N ? 'Tes awal' : 'Memastikan hasil', akhir: 'Tes akhir', dulu: 'Soal dari tes awalmu', obat: `Latihan khusus: ${(JENIS.find(v => v[0] === z.jk) || JENIS[4])[1].toLowerCase()}` }[z.jn], sm = ['awal', 'akhir'].includes(z.jn) && KATA.semangatTes[i];
    tampil(`<div class="kartu"><div class="kemaj" role="progressbar" aria-label="Kemajuan tes" aria-valuemin="0" aria-valuemax="${z.q.length}" aria-valuenow="${i}"><div style="width:${i / z.q.length * 100}%"></div></div><div class="atas"><b>${nm}</b><span>${i + 1} / ${z.q.length}</span></div>${sm ? lencana(sapa(sm)) : i ? '' : '<p>Hitung di kertas, lalu ketuk jawabannya.</p>'}${soalTes(q)}<div class="pilih">${q.pilih.map(([v], k) => `<button data-a="jawab" data-k="${k}"><span>${'ABCD'[k]}</span><em>${rapi(v)}</em></button>`).join('')}</div><div class="baris">${tombol('tebak', 'Aku menebak', 'kecilan', `aria-pressed="${tebak}"`)}${tombol('jawab', 'Belum tahu, lewati', 'k', 'data-k="-1"')}${tombol('jeda', 'Jeda', 'k')}${buntu ? tombol('cukup', 'Cukup sampai sini', 'k') : ''}</div><p class="kecil" id="ketTebak">${tebak ? KATA.tebak : ''}</p></div>`);
  },
  jeda() { tampil(`<section class="kartu tengah">${gbr('kopi', 'sedang')}<h1>Waktunya berhenti dulu</h1><p class="sub">Soalnya disembunyikan. Detikmu tidak jalan.</p><div class="baris">${tombol('lanjutJeda', 'Lanjutkan', 'u besar')}</div></section>`); },
  nama() { tampil(`<section class="kartu tengah sempit">${gbr('piala', 'sedang')}<h1>${G.tanya ? 'Ganti nama panggilan' : 'Hasilmu sudah siap'}</h1><p class="sub">${G.tanya ? 'Dipakai untuk menyapamu saja.' : 'Kamu mau dipanggil siapa?'}</p>${isianNama(G.tanya ? 'Simpan' : 'Lihat hasilku', !G.tanya)}<p class="kecil">Namamu hanya disimpan di perangkat ini.</p></section>`); },
  hasilAwal() {
    const k = Object.keys(S.st).length, b = belum()[0], y = pokok(S.awal.j).filter(benar), n = y.length, md = median(y.map(j => j.s)), tb = pokok(S.awal.j).filter(j => j.g).length;
    tampil(`<section class="kartu sorot"><div>${n ? lencana(puji('awal', n)) : ''}<h1>${G.nama ? `${esc(G.nama)}, titik mulaimu di langkah ${b}` : `Titik mulaimu di langkah ${b}`}</h1><p class="sub">${k ? `${k} dari 12 langkah sudah kamu kuasai. Yang biru boleh dilewati.` : 'Mulai dari dasar, naik pelan-pelan.'}${tb ? ` ${tb} tebakan tidak dihitung bisa.` : ''}</p><div class="strips">${n > 2 ? strip('jam', `${koma(md)} detik per soal`, 'Kita bandingkan lagi di tes akhir.') : ''}${dorong()}</div><div class="baris">${bukaL(b, `Mulai langkah ${b}`, 'u besar')}${tombol('peta', 'Lihat peta', 'k')}</div></div></section><section class="kartu">${peta()}</section>`);
  },
  bab() {                                       // halaman depan: semua bab dan sub-bab terbuka
    const data = {}; for (const id of URUT) { const s = id === B.id ? S : muat(id); data[id] = { s, n: Object.keys(s.st).length }; }
    const J = URUT.length * 12, tot = URUT.reduce((t, id) => t + data[id].n, 0), giliran = URUT.find(id => data[id].n < 12 || !data[id].s.akhir);
    const kartu = id => { const { s, n } = data[id]; return `<section class="kartu">${simbol(id)}<h3>${BAB[id].nama}</h3><p>${!s.awal ? `Mulai dengan tes awal, ±${menitTes(id)} menit.` : n === 12 ? s.akhir ? 'Tamat. Boleh diulang kapan saja.' : 'Tinggal tes akhir.' : `${n} dari 12 langkah`}</p><div class="kemaj"><div style="width:${n / 12 * 100}%"></div></div>${tombol('bukaBab', !s.awal ? 'Mulai' : n === 12 && s.akhir ? 'Buka' : 'Lanjut', id === giliran ? 'u' : '', `data-b="${id}"`)}</section>`; };
    tampil(`${peringatan()}<h1>${G.nama ? `Halo, ${esc(G.nama)}` : 'Matematika SMA'}</h1><p class="sub">${tot === J ? 'Semua langkah di semua peta tuntas.' : tot ? `${tot} dari ${J} langkah sudah berwarna.` : 'Siapkan kertas dan pensil. Pilih sub-babnya.'}</p><div class="kemaj besarK"><div style="width:${tot / J * 100}%"></div></div>${DAFTAR.map(([n, ids]) => `<h2 class="judulBab">${n}</h2><div class="bab">${ids.map(kartu).join('')}</div>`).join('')}<section class="kartu cheat">${gbr('cheatsheet', 'sedang')}<div><h2>Cheatsheet</h2><p>Semua trik jadi satu. Bisa dicetak atau disimpan sebagai PDF.</p>${tombol('trik', 'Buka cheatsheet')}</div></section><section class="kartu cheat"><span class="simbol grafikIkon" aria-hidden="true">${Grafik.svg({ j: 'eks', a: 2, k: 1, c: 0 }).replace(/ role=.*?>/, '>')}</span><div><h2>Grafik</h2><p>Geser angkanya, lihat kurva dan asimtotnya ikut bergerak.</p>${tombol('grafik', 'Buka grafik')}</div></section>${kartuPasang()}${kartuKode('Kode kemajuan', 'Untuk cadangan dan pindah perangkat. Satu kode berisi semua sub-bab.').replace('</section>', `<details><summary>Masukkan kode dari perangkat lain</summary>${isianKode()}</details></section>`)}`);
  },
  trik() {
    tampil(`<div class="jarang"><h1>Cheatsheet Matematika SMA</h1><div class="baris taklihat">${tombol('cetak', 'Cetak atau simpan PDF', 'u')}${tombol('bab', 'Semua bab', 'k')}</div></div>${babAda().map(id => `<section class="lembarTrik"><h2>${BAB[id].nama}</h2><div>${BAB[id].L.slice(1).map((x, i) => `<article><h3>${i + 1}. ${x.n}</h3><p><b>${rapi(x.t[0])}.</b> ${rapi(x.t[1])}</p><p class="rumus">${rapi(x.t[2])}</p></article>`).join('')}</div></section>`).join('')}`);
  },
  grafik() {
    const geser = (k, t, min, max, v, langkah = 1) => `<label class="geser"><span>${t}</span><input type="range" data-s="${k}" min="${min}" max="${max}" step="${langkah}" value="${v}"><output></output></label>`, eks = GR.j === 'eks';
    tampil(`${tombol('kembaliG', '← Kembali', 'k')}<h1>Grafik</h1><div class="baris rapat pilihG">${tombol('jenisG', 'Eksponensial', 'kecilan', `data-j="eks" aria-pressed="${eks}"`)}${tombol('jenisG', 'Logaritma', 'kecilan', `data-j="log" aria-pressed="${!eks}"`)}</div><section class="kartu ruangG"><div><div id="gambarG"></div><p id="bacaG" role="status"></p></div><div><p class="rumusG" id="rumusG"></p>${geser('a', 'Basis', 0, 5, BASIS.indexOf(GR.a))}${eks ? geser('k', 'Pengali', 0, 5, KALI.indexOf(GR.k)) : geser('p', 'Geser kanan', -5, 5, GR.p)}${geser('c', 'Geser atas', -5, 5, GR.c)}${geser('x', 'Baca di x', -6, 6, GR.x, .5)}<label class="centang"><input type="checkbox" id="cermin" ${GR.cermin ? 'checked' : ''}><span>Tampilkan inversnya, dicerminkan garis y = x</span></label><p id="cerminG"></p><table><tbody id="sifatG"></tbody></table></div></section>`); isiGrafik();
  },
  hasilObat() {
    const n = data.j.filter(benar).length, sisa = (rekap().find(([j]) => j[0] === data.jk) || [0, []])[1].length, nm = (JENIS.find(v => v[0] === data.jk) || JENIS[4]);
    tampil(`<section class="kartu sorot dengan">${gbr(n * 2 >= data.j.length ? 'rayakan' : 'semangat', 'tokoh')}<div><h1>${n} dari ${data.j.length} benar</h1><p class="sub">${nm[1]}: ${sisa ? `sisa ${sisa} catatan.` : 'catatannya sudah habis!'}</p><p>${nm[2]}</p><div class="baris">${sisa ? tombol('obat', 'Latih lagi', 'u besar', `data-j="${data.jk}"`) : ''}${tombol('peta', 'Ke peta', sisa ? 'k' : 'u')}</div></div></section><section class="kartu"><h2>Bahas satu per satu</h2>${data.j.map((j, i) => barisBahas(j, `${i + 1}. ${L[j.l].n}`)).join('')}</section>`);
  },
  peta() {
    if (!S.awal) return lihat.mulaiBab();
    const b = belum(), s = N - b.length;
    const judul = !b.length ? (S.akhir ? 'Kamu tamat. Serius.' : '12 langkah, habis!') : !S.runs.length ? 'Satu tangga dulu' : b.length <= 3 ? `Tinggal ${b.length} lagi!` : s >= 6 ? 'Sudah separuh jalan!' : `${s} tangga terlewati`;
    const kartu = b.length ? `<p class="antar">Langkah ${b[0]}</p><h2>${L[b[0]].n}</h2><p>${rapi(L[b[0]].inti)}</p>${dorong()}<div class="baris">${bukaL(b[0], 'Lanjut', 'u besar')}</div>`
      : S.akhir ? `<h2>Dulu dan sekarang</h2><p>Lihat seberapa jauh kamu naik.</p><div class="baris">${tombol('lihatAkhir', 'Lihat hasilku', 'u besar')}${tombol('tesAkhir', 'Ulangi tes akhir')}</div>`
      : `<h2>Tes akhir</h2><p>Susunannya sama dengan tes awal. Saatnya lihat bedanya.</p><div class="baris">${tombol('tesAkhir', 'Buktikan sekarang', 'u besar')}</div>`;
    const n = S.runs.reduce((t, r) => t + r.n - r.x, 0);
    tampil(`${peringatan()}${tombol('bab', '← Semua bab', 'k')}<h1>${G.nama ? `${esc(G.nama)}, ${judul[0].toLowerCase() + judul.slice(1)}` : judul}</h1>${n ? lencana(KATA.puji.soal.replace('{n}', n)) : ''}${ringkas()}<section class="kartu kini">${kartu}</section><section class="kartu"><h2>Peta ${esc(B.nama.toLowerCase())}</h2>${peta()}</section>${kartuSalah()}${catatan()}<section class="kartu"><h3>Pengaturan</h3><div class="baris rapat">${tombol('salinKode', 'Salin kode kemajuan')}${tombol('gantiNama', G.nama ? 'Ganti nama panggilan' : 'Isi nama panggilan', 'k')}${info}</div><details><summary>Masukkan kode dari perangkat lain</summary>${isianKode()}</details></section>`);
  },
  mulaiBab() { tampil(`${tombol('bab', '← Semua bab', 'k')}<section class="kartu tengah">${simbol(B.id)}<h1>${esc(B.nama)}</h1><p class="sub">${sapa('Kita cari titik mulaimu dulu.')}</p><p>12 soal, satu dari tiap langkah. Siapkan kertas dan pensil.</p><div class="baris">${tombol('tesAwal', 'Mulai tes awal', 'u besar')}</div></section><section class="kartu"><h2>12 langkah di sini</h2>${peta()}</section>`); },
  langkah() {
    const l = data.l, x = L[l], r = S.runs.filter(r => r.l === l).slice(-4);
    tampil(`<section class="kartu"><p class="antar">Langkah ${l}</p><h1>${x.n}</h1><p class="sub">${rapi(x.inti)}</p><div class="dua">${x.c.map((c, i) => `<div class="contoh"><h3>Contoh ${i + 1}</h3>${contoh(c)}${c[1].map(t => `<p>${rapi(t)}</p>`).join('')}</div>`).join('')}</div><div class="trik"><p class="antar">Trik</p><h3>${rapi(x.t[0])}</h3><p>${rapi(x.t[1])}</p><p class="rumus">${rapi(x.t[2])}</p></div>${grafikLangkah(l)}${r.length ? `<p>Percobaanmu: ${r.map(r => `<b>${mm(r.w)}</b> (${r.n - r.x}/${r.n} benar)`).join(', ')}</p>` : ''}<div class="angka"><div><strong>${SOAL} soal</strong>dikerjakan di kertas</div><div><strong>${mm(target(l))}</strong>target ideal</div></div><p>${B.suruh(l)}</p><div class="baris">${tombol('mulaiLembar', 'Mulai', 'u besar', `data-l="${l}"`)}${tombol('peta', 'Kembali ke peta', 'k')}</div></section>`);
  },
  lembar() {
    const z = S.sesi, q = B.lembar(z.l, z.e, SOAL), tg = target(z.l);
    if (z.w === null) {
      if (z.jd) return lihat.jeda();
      const W = () => Math.min(36000, (kini() - z.t0) / 1000);
      tampil(`<div class="jam"><strong id="jam">${mm(W())}</strong><span>target ${mm(tg)}</span><div>${tombol('jeda', 'Jeda')}${tombol('selesaiLembar', 'Selesai', 'isi')}</div></div><div class="kartu"><h2>Langkah ${z.l}: ${kecil(z.l)}</h2><p>${B.suruh(z.l)}</p><ol class="soal">${q.map((q, i) => `<li><span class="no">${i + 1}</span>${soal(q)}</li>`).join('')}</ol><div class="baris">${tombol('selesaiLembar', 'Selesai, cocokkan', 'u')}${tombol('batal', 'Batalkan', 'k')}</div></div>`);
      jam = setInterval(() => { const e = $('#jam'); if (e) e.textContent = mm(W()); }, 500);
    } else if (!z.bj) {                         // dua jawaban ditulis dulu sebelum kunci dibuka
      tampil(`<section class="kartu tengah sempit"><h1>Sebelum lihat kunci</h1><p class="sub">Tulis dua jawaban dari kertasmu.</p><form class="isian" data-f="bukti">${z.b.map((n, i) => `<div class="satu"><span>Nomor ${n + 1}</span><div>${soal(q[n])}</div>${!diketik(q[n]) ? `<fieldset class="opsi"><legend>Pilih yang sama dengan jawabanmu</legend>${q[n].pilih.map(([v]) => `<label><input type="radio" name="bk${i}" value="${esc(v)}"><span>${rapi(v)}</span></label>`).join('')}</fieldset>` : `<input id="bk${i}" aria-label="Jawaban nomor ${n + 1}" autocomplete="off" placeholder="Contoh: 12, −4, atau 3/8">`}</div>`).join('')}<div class="baris"><button class="u besar">Buka kunci</button></div></form><p class="kecil">Kosongkan kalau memang tidak terjawab. Waktumu sudah berhenti di ${mm(z.w)}.</p></section>`);
    } else tampil(`<div class="kartu"><h2>Cocokkan jawabanmu</h2><p>Ketuk nomor yang <b>salah atau kosong</b>. Kalau jawabanmu ada di pilihan, ketuk juga supaya sebabnya tercatat.</p><ol class="soal">${q.map((q, i) => { const k = z.b.indexOf(i), kunci = k >= 0; return `<li>${kunci ? `<span class="no ${z.x.includes(i) ? 'salah' : 'pas'}" title="Sudah dicek">${i + 1}</span>` : `<button class="no" data-a="salah" data-i="${i}" aria-pressed="${z.x.includes(i)}" aria-label="Nomor ${i + 1} salah">${i + 1}</button>`}<div>${soal(q, 1)}<small>${rapi(q.pola)}</small>${kunci ? `<small><b>${z.x.includes(i) ? z.bj[k] ? `Jawabanmu ${rapi(z.bj[k])}` : 'Kamu kosongkan' : 'Jawabanmu cocok'}</b></small>` : `<div class="sebab" ${z.x.includes(i) ? '' : 'hidden'}><small>Jawabanmu yang mana?</small>${q.pilih.map(([v, k], p) => k ? `<button data-a="sebab" data-i="${i}" data-p="${p}" aria-pressed="${z.sb?.[i] === p}">${rapi(v)}</button>` : '').join('')}</div>`}</div></li>`; }).join('')}</ol><div class="baris">${tombol('simpanLembar', tulisSimpan(z.x.length), 'u')}</div></div>`);
  },
  terlaluCepat() { tampil(`<section class="kartu sorot dengan">${gbr('semangat', 'tokoh')}<div><h1>${sapa('Kok sudah selesai?')}</h1><p class="sub">${panjang(data.w)} untuk ${SOAL} soal. Set ini belum dihitung.</p><p>Kerjakan di kertas sampai habis, baru tekan Selesai.</p><div class="baris">${tombol('mulaiLembar', 'Coba set baru', 'u besar', `data-l="${data.l}"`)}${bukaL(data.l, 'Lihat contoh')}</div></div></section>`); },
  hasilLembar() {
    const { l, w, x, sts } = data, tg = target(l), r = S.runs.filter(r => r.l === l), dulu = r[r.length - 2], lulus = !!sts, b = belum(), v = levelDari(l);
    const gagal = x > 4 ? KATA.berat : x > 1 ? KATA.hampir : KATA.pelan, pertama = lulus && S.runs.length === 1;
    const judul = sts ? `Langkah ${l} tuntas!` : sapa(gagal[0]), sub = sts === 'longgar' ? KATA.longgar : sts ? (pertama ? KATA.pertama : KATA.rayakanUmum[(l + B.id.length) % KATA.rayakanUmum.length]) : gagal[1];
    const hemat = dulu && x <= dulu.x ? Math.round(dulu.w / dulu.n * SOAL - w) : 0;
    const naik = hemat > 2 ? strip('chat', `${sapa(`${panjang(hemat)} lebih cepat`)}`, KATA.pangkas.find(p => hemat <= p[0])[1]) : dulu && x < dulu.x ? strip('lembar', `Salahmu turun, ${dulu.x} jadi ${x}`, 'Arahnya benar. Terus!') : '';
    const pujian = !x ? puji('sempurna') : w <= tg && x < 2 ? puji('cepat') : x <= 6 ? puji('benar', SOAL - x) : puji('berani');
    const longgar = !lulus && x <= 1 && w <= tg * 1.6, lvOk = lulus && !S.lv[v] && LEVEL[v][1].every(l => S.st[l]), dl = lvOk ? soalLama(v) : [];
    const lanjut = dl.length ? tombol('dulu', 'Balas soal yang dulu', 'u besar', `data-v="${v}"`) : b.length ? bukaL(b[0], `Lanjut ke langkah ${b[0]}`, 'u besar') : '';
    const ulang = `${tombol('mulaiLembar', 'Coba set baru', 'u besar', `data-l="${l}"`)}${bukaL(l, 'Lihat contoh')}${longgar ? tombol('longgar', 'Lanjut dulu', 'k', `data-l="${l}"`) : ''}${x > 4 && l > 1 ? tombol('mulaiLembar', `Pemanasan langkah ${l - 1}`, 'k', `data-l="${l - 1}"`) : ''}`;
    tampil(`<section class="kartu sorot dengan">${lvOk ? kertas() : ''}${gbr(lulus ? 'rayakan' : 'semangat', 'tokoh')}<div>${lencana(pujian)}<h1>${judul}</h1><p class="sub">${sub}</p><div class="angka"><div><strong>${SOAL - x}/${SOAL}</strong>jawaban benar</div><div><strong>${koma(w / SOAL)} detik</strong>per soal</div></div><div class="baris">${lulus ? lanjut + tombol('peta', 'Lihat peta', lanjut ? 'k' : 'u') : ulang}</div></div></section>
    <section class="kartu">${bilah(w, tg)}<div class="strips">${naik}${lvOk ? strip('piala', `"${LEVEL[v][0]}" tamat!`, b.length ? `Sisa ${b.length} langkah di peta.` : 'Semua bagian selesai.') : ''}${lulus && b.length ? dorong() : ''}</div></section>${lvOk ? kartuKode('Simpan kemajuanmu', 'Satu bagian selesai. Simpan kodenya sebelum lanjut.') : ''}`);
    if (lvOk && !dl.length) { S.lv[v] = 1; simpan(); }
  },
  hasilDulu() {
    const n = data.j.filter(benar).length, semua = n === data.j.length;
    tampil(`<section class="kartu sorot dengan">${gbr(n ? 'rayakan' : 'semangat', 'tokoh')}<div><h1>${semua ? 'Dulu bengong, sekarang beres' : n ? `${n} dari ${data.j.length} soal lama terbalas` : 'Masih minta tanding ulang'}</h1><p class="sub">Soalnya persis sama. Kamunya yang berubah.</p></div></section><section class="kartu">${data.j.map(j => { const a = S.awal.j.find(v => v.l === j.l && v.e === j.e), q = soalDari(j); return `<div class="lalu">${soal(q, 1)}<p>Dulu: ${a.p < 0 ? 'belum dicoba' : a.g ? 'menebak' : 'salah'}. Sekarang: <b>${benar(j) ? `benar dalam ${koma(j.s)} detik` : j.p < 0 ? 'belum dicoba' : j.g ? 'masih menebak' : 'hampir benar'}</b>.</p>${benar(j) ? '' : `<p>Pola: ${rapi(q.pola)}</p>`}</div>`; }).join('')}<div class="baris">${tombol('peta', 'Lanjut ke peta', 'u')}</div></section>`);
  },
  akhir() {
    const h = banding(), jb = pokok(S.akhir.j), lemah = h.y.map((v, i) => v ? 0 : i + 1).filter(Boolean), sendiri = Object.values(S.st).filter(v => v.s !== 'kuasai').length, r = jumlah(S);
    const bagus = h.maju || h.nb >= 10, sisaBab = babAda().find(id => id !== B.id && Object.keys(muat(id).st).length < 12);
    const judul = h.nb > h.na ? `Dari ${h.na} jadi ${h.nb} soal benar` : h.maju ? `Dari ${koma(h.sa)} jadi ${koma(h.sb)} detik per soal` : h.nb >= 10 ? `${h.nb} dari 12 benar` : 'Belum naik, masih bisa dikejar';
    const st = (j, y) => y ? ['y', 'benar'] : j.p < 0 ? ['nol', 'belum dicoba'] : j.g ? ['nol', 'menebak'] : ['', 'hampir benar'];
    const brs = (t, a, y) => `<b>${t}</b>${a.map((j, i) => { const [k, n] = st(j, y[i]); return `<span class="${k}" title="Langkah ${i + 1}: ${n}">${i + 1}</span>`; }).join('')}`;
    const bahas = jb.map((j, i) => barisBahas(j, `${i + 1}. ${L[i + 1].n}`)).join('');
    tampil(`<section class="kartu sorot dengan">${bagus ? kertas() : ''}${gbr(bagus ? 'rayakan' : 'semangat', 'tokoh')}<div>${belum().length ? '' : lencana(puji('akhir'))}<h1>${judul}</h1><p class="sub">${h.maju ? KATA.tamat : 'Satu soal dari tiap langkah, dengan angka baru.'}</p></div></section>
    <section class="kartu"><div class="ljk">${brs('Dulu', pokok(S.awal.j), h.x)}${brs('Sekarang', jb, h.y)}</div><div class="ket"><span class="t">Benar</span><span class="n">Hampir benar</span><span class="o">Belum dicoba atau menebak</span></div>${h.hemat ? strip('jam', `${koma(h.sa)} jadi ${koma(h.sb)} detik per soal`, 'Dihitung dari soal yang benar di kedua tes.') : ''}<div class="angka">${r.n ? `<div><strong>${r.n}</strong>soal di kertas</div>` : ''}<div><strong>${lama(r.d)}</strong>waktu latihan</div><div><strong>${sendiri}</strong>langkah dituntaskan</div></div>${lemah.length ? `<p>Sedikit lagi: <b>${lemah.map(kecil).join(', ')}</b>.</p>` : ''}<div class="baris">${sisaBab ? tombol('bukaBab', `Lanjut ke ${BAB[sisaBab].nama.toLowerCase()}`, 'u besar', `data-b="${sisaBab}"`) : ''}${lemah.length ? bukaL(lemah[0], `Latih langkah ${lemah[0]}`, sisaBab ? '' : 'u besar') : ''}${tombol('salinHasil', 'Salin hasilku')}${tombol('peta', 'Ke peta', 'k')}${info}</div></section>
    <section class="kartu"><h2>Bahas satu per satu</h2>${bahas}</section>${kartuKode('Simpan hasilmu', 'Kode ini berisi hasil tes dan waktu tiap langkah.').replace(info, '')}`);
  }
};
// ---- Aksi ----
const tes = (jn, q, lv = 0, b = 1) => { tebak = false; S.sesi = { m: 'tes', jn, b, q, j: [], lv, a: 0, t0: kini(), jd: 0 }; simpan(); ke('tes'); };
const duaBelas = jn => { const b = benih(); tes(jn, Array.from({ length: N }, (_, i) => [i + 1, b + i + 1]), 0, b); };
const setelahTes = l => G.tanya ? ke(l) : ke('nama', { lalu: l });
function tutupTes() {
  const z = S.sesi;
  if (z.jn === 'awal' && !z.a) { z.a = 1; const ok = layakUlang(z.j).slice(-4); if (ok.length) { z.q = [...z.q, ...ok.map(l => [l, benih()])]; z.t0 = kini(); simpan(); return ke('tes'); } }
  S.sesi = null; if (z.jn !== 'obat') rekamTes(z.j);
  if (z.jn === 'obat') {                      // jawaban benar menghapus satu catatan sejenis, dahulukan langkah yang sama
    for (const j of z.j.filter(benar)) { const c = S.sal.map((r, i) => [r, i]).filter(([r]) => { const k = sebab(r); return k && jenisSalah(k)[0] === z.jk; }), u = c.find(([r]) => r.l === j.l) || c[0]; if (u) { S.sal.splice(u[1], 1); S.beres++; } }
    rekamTes(z.j); simpan(); return ke('hasilObat', { j: z.j, jk: z.jk });
  }
  if (z.jn === 'awal') { S.awal = { b: z.b, j: z.j, t: kini() }; for (const l of tempatkan(z.j)) S.st[l] = { s: 'kuasai', t: kini() }; simpan(); return setelahTes('hasilAwal'); }
  if (z.jn === 'akhir') { S.akhir = { b: z.b, j: z.j, t: kini() }; simpan(); return ke('akhir'); }
  S.lv[z.lv] = 1; simpan(); ke('hasilDulu', { j: z.j });
}
async function salin(t) {
  const e = $('#info');
  try { await navigator.clipboard.writeText(t); if (e) e.textContent = 'Tersalin'; }
  catch { if (e) { e.innerHTML = '<textarea readonly aria-label="Teks untuk disalin"></textarea>'; const x = e.firstChild; x.value = t; x.focus(); x.select(); } }
}
let asalG = ['bab', {}];
const aksi = {
  tesAwal: () => duaBelas('awal'), tesAkhir: () => duaBelas('akhir'),
  jawab(b) {
    const z = S.sesi; if (z?.m !== 'tes' || saat - tekanAkhir < 350) return; tekanAkhir = saat;
    const [l, e] = z.q[z.j.length], p = +b.dataset.k; z.j.push({ l, e, p, g: tebak && p >= 0 ? 1 : 0, s: Math.round(Math.min(3600, berjalan(z)) * 10) / 10 }); tebak = false; z.t0 = kini(); simpan();
    if (z.j.length < z.q.length) gambar(); else tutupTes();
  },
  cukup() { const z = S.sesi; while (z.j.length < N) { const [l, e] = z.q[z.j.length]; z.j.push({ l, e, p: -1, s: 0, g: 0 }); } tutupTes(); },
  jeda() { S.sesi.jd = saat; simpan(); gambar(); },
  lanjutJeda() { const z = S.sesi; z.t0 += kini() - z.jd; z.jd = 0; simpan(); gambar(); },
  lewatNama() { G.tanya = 1; simpanG(); ke(data.lalu || 'peta'); }, gantiNama: () => { G.tanya = 1; ke('nama'); },
  bab: () => ke('bab'), trik: () => ke('trik'), cetak: () => print(),
  bukaBab(b) { pilihBab(b.dataset.b); ke(S.sesi ? S.sesi.m : 'peta', { mulai: 1 }); },
  peta: () => ke('peta', { mulai: 1 }), buka: b => ke('langkah', { l: +b.dataset.l }), lihatAkhir: () => ke('akhir'),
  mulaiLembar(b) { const i = Math.floor(Math.random() * SOAL), k = (i + 1 + Math.floor(Math.random() * (SOAL - 1))) % SOAL; S.sesi = { m: 'lembar', l: +b.dataset.l, e: benih(), t0: kini(), w: null, x: [], jd: 0, b: [i, k].sort((a, b) => a - b), bj: null }; simpan(); ke('lembar'); },
  selesaiLembar() {
    const z = S.sesi, w = Math.round(Math.min(36000, berjalan(z)));
    if (w < target(z.l) * .2) { S.sesi = null; simpan(); return ke('terlaluCepat', { l: z.l, w }); }
    z.w = w; simpan(); gambar();
  },
  batal() { const l = S.sesi.l; S.sesi = null; simpan(); ke('langkah', { l }); },
  salah(b) { const z = S.sesi, i = +b.dataset.i; z.x = z.x.includes(i) ? z.x.filter(v => v !== i) : [...z.x, i]; simpan(); b.setAttribute('aria-pressed', z.x.includes(i)); b.parentElement.querySelector('.sebab').hidden = !z.x.includes(i); $('[data-a=simpanLembar]').textContent = tulisSimpan(z.x.length); },
  sebab(b) { const z = S.sesi, i = +b.dataset.i, p = +b.dataset.p; z.sb ||= {}; if (z.sb[i] === p) delete z.sb[i]; else z.sb[i] = p; simpan(); b.parentElement.querySelectorAll('button').forEach(e => e.setAttribute('aria-pressed', z.sb[i] === +e.dataset.p)); },
  obat(b) { const q = soalObat(b.dataset.j); if (!q.length) return ke('peta'); tes('obat', q); S.sesi.jk = b.dataset.j; simpan(); gambar(); },
  grafik(b) { asalG = [layar, data]; if (b.dataset.g) GR = { ...GR, k: 1, p: 0, cermin: 0, x: 4, ...JSON.parse(b.dataset.g) }; ke('grafik'); }, kembaliG: () => ke(...asalG),
  jenisG(b) { GR = { ...GR, j: b.dataset.j, k: 1, p: 0, c: 0, x: 1 }; gambar(); },
  async pasang() { const a = ajakPasang; ajakPasang = null; a?.prompt(); await a?.userChoice; gambar(); }, pasangNanti() { G.nanti = 1; simpanG(); gambar(); },
  tebak(b) { tebak = !tebak; b.setAttribute('aria-pressed', tebak); $('#ketTebak').textContent = tebak ? KATA.tebak : ''; },
  simpanLembar() {
    const { l, e, w, x, b: cek, bj, sb } = S.sesi, q = B.lembar(l, e, SOAL), lulus = x.length <= 1 && w <= target(l);
    S.runs.push({ l, e, w, n: SOAL, x: x.length, t: kini() }); for (const i of x) { const k = cek.indexOf(i), p = k >= 0 ? pilihanDari(q[i], bj[k]) : sb?.[i] ?? -1; if (p >= 0) rekam(l, q[i].seed, p); }
    if (S.runs.length > 80) { const r = S.runs.shift(); S.tot.n += r.n; S.tot.d += r.w; } S.sesi = null;
    if (lulus) { if (S.st[l]?.s !== 'kuasai') S.st[l] = { s: 'tuntas', t: kini() }; } simpan(); ke('hasilLembar', { l, w, x: x.length, sts: lulus ? 'tuntas' : '' });
  },
  longgar(b) { const l = +b.dataset.l; S.st[l] ||= { s: 'longgar', t: kini() }; simpan(); ke('hasilLembar', { ...data, sts: 'longgar' }); },
  dulu: b => tes('dulu', soalLama(+b.dataset.v).map(j => [j.l, j.e]), +b.dataset.v),
  salinKode: () => salin(kode()),
  salinHasil() { const h = banding(), r = jumlah(S); salin(`Litto Step: ${B.nama}\nBenar: dulu ${h.na}, sekarang ${h.nb} dari 12 soal${h.hemat ? `\nWaktu per soal: dulu ${koma(h.sa)}, sekarang ${koma(h.sb)} detik` : ''}\nSoal dikerjakan di kertas: ${r.n}\nTotal waktu: ${lama(r.d)}`); },
  pakaiKode(b) {
    const v = bukaKode($('#kode').value), i = $('#infokode');
    if (!v) { i.textContent = 'Kode tidak cocok. Salin ulang seluruhnya.'; return; }
    if (URUT.some(id => muat(id).awal) && !b.dataset.ya) { b.dataset.ya = 1; b.textContent = 'Ya, ganti kemajuan di sini'; i.textContent = 'Kemajuan di perangkat ini akan diganti.'; return; }
    for (const [id, s] of Object.entries(v.bab)) tulisKe(kunci(id), s);
    if (v.nama) { G.nama = v.nama; G.tanya = 1; } pilihBab(B.id); ke('bab');
  }
};

const formulir = {
  nama() { G.nama = bersihNama($('#nama-in').value); G.tanya = 1; simpanG(); ke(data.lalu || 'peta', { mulai: 1 }); },
  bukti() {
    const z = S.sesi, q = B.lembar(z.l, z.e, SOAL); z.bj = [0, 1].map(i => ($(`[name=bk${i}]:checked`) || $(`input#bk${i}`))?.value.trim().slice(0, 60) || '');
    z.x = z.b.filter((n, i) => !cocok(q[n], z.bj[i])); simpan(); gambar();
  }
};
let antre = 0;                                // aksi menunggu 150 ms supaya tombol sempat terlihat tertekan; waktunya memakai saat disentuh
app.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || antre) return; saat = kini();
  if (['salah', 'sebab', 'tebak'].includes(b.dataset.a)) return aksi[b.dataset.a](b);
  if (b.classList.contains('u') && G.tk < 3) { G.tk++; simpanG(); }
  antre = 1; b.classList.add('tekan'); setTimeout(() => { antre = 0; b.classList.remove('tekan'); if (b.isConnected) aksi[b.dataset.a]?.(b); }, 150);
});
app.addEventListener('submit', e => { e.preventDefault(); saat = kini(); formulir[e.target.dataset.f]?.(e.target); });
app.addEventListener('input', e => { const k = e.target.dataset?.s; if (!k) return; const v = +e.target.value; GR[k] = k === 'a' ? BASIS[v] : k === 'k' ? KALI[v] : v; isiGrafik(); });
app.addEventListener('change', e => { if (e.target.id === 'cermin') { GR.cermin = e.target.checked ? 1 : 0; isiGrafik(); } });
const bidik = e => { const g = e.target.closest?.('#gambarG'); if (!g || (e.pointerType === 'mouse' ? false : e.type === 'pointermove' && !e.isPrimary)) return; const r = g.getBoundingClientRect(), R = Grafik.R, x = Math.max(-6, Math.min(6, Math.round(((e.clientX - r.left) / r.width * 2 * R - R) * 2) / 2)); if (x === GR.x) return; GR.x = x; $('[data-s=x]').value = x; isiGrafik(); };
app.addEventListener('pointermove', bidik); app.addEventListener('pointerdown', bidik);
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ajakPasang = e; if (layar === 'bab') gambar(); });
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('button,a.b'); if (!b) return;
  const r = b.getBoundingClientRect(), w = document.createElement('span'); w.className = 'riak'; w.innerHTML = `<i style="left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;--u:${Math.max(r.width, r.height) * 2}px"></i>`;
  b.append(w); setTimeout(() => w.remove(), 600);
});
const judulBab = () => { document.getElementById('nama').innerHTML = `<b>Litto <i>Step</i></b> ${['bab', 'trik', 'grafik'].includes(layar) ? 'Matematika SMA' : esc(B.nama)}`; };
const penuh = document.getElementById('penuh'), akar = document.documentElement;
penuh.hidden = !document.fullscreenEnabled;
penuh.onclick = async () => { try { await (document.fullscreenElement ? document.exitFullscreen() : akar.requestFullscreen()); } catch { if (matchMedia('(pointer:coarse)').matches) penuh.hidden = true; else penuh.textContent = 'Tekan F11'; } };
document.addEventListener('fullscreenchange', () => { penuh.textContent = document.fullscreenElement ? 'Keluar' : 'Layar penuh'; });

pilihBab(G.bab); simpan(); judulBab();
if (S.sesi?.m === 'tes') { layar = 'tes'; if (S.sesi.j.length >= S.sesi.q.length) tutupTes(); else gambar(); }
else ke(S.sesi ? 'lembar' : 'bab');
for (const n of ['rayakan', 'semangat']) new Image().src = `gambar/${n}.webp`;   // dimuat lebih awal supaya tidak telat muncul
if ('serviceWorker' in navigator && /^http/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => { });
}
