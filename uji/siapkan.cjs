// Jalankan sebelum push: menulis daftar berkas dan versi baru ke sw.js supaya perangkat mengambil isi terbaru.
const fs = require('fs'), path = require('path'), akar = path.join(__dirname, '..'), baca = n => fs.readFileSync(path.join(akar, n));
const daftar = ['index.html', 'gaya.css', 'kata.js', 'salah.js', 'grafik.js', 'app.js', 'manifest.webmanifest', ...['materi', 'gambar'].flatMap(d => fs.readdirSync(path.join(akar, d)).sort().map(n => `${d}/${n}`))];
const h = require('crypto').createHash('sha256'); for (const n of daftar) h.update(n).update(baca(n));
const v = 'litto-' + h.digest('hex').slice(0, 10), inti = ['./', ...daftar.filter(n => n !== 'index.html')];
fs.writeFileSync(path.join(akar, 'sw.js'), String(baca('sw.js')).replace(/const V = .*\n/, () => `const V = '${v}', INTI = ${JSON.stringify(inti)};\n`)); console.log(v, daftar.length, 'berkas');
