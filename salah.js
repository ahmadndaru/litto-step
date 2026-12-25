// Jenis salah: setiap sebab di pilihan jawaban masuk ke tepat satu jenis. Urutan penting, yang pertama cocok dipakai.
const JENIS = [
  ['syarat', 'Syarat log dan arah basis', 'Isi log harus positif. Basis di bawah 1 membalik tanda.', /syarat|isi log (harus|tidak)|basis (kurang|di bawah|lebih)/],
  ['tanda', 'Tanda plus dan minus', 'Lingkari tanda di depan tiap suku sebelum memindahkannya.', /tanda|arah|kuadrat selalu positif/],
  ['balik', 'Pangkat nol, negatif, dan kebalikan', 'Pangkat nol hasilnya 1. Pangkat negatif artinya dibalik.', /pangkat (negatif|nol)|dibalik|naik ke atas|tertukar/],
  ['lewat', 'Berhenti sebelum selesai', 'Baca lagi yang ditanyakan sebelum menulis jawaban.', /^itu |^baru|belum|lupa|terlewat|kurang satu|memasukkan x|mengambil|bergeser/],
  ['hitung', 'Hitungan meleset', 'Caranya sudah benar. Tulis hitungan kecilnya, jangan di kepala.', /salah|kelebihan/],
  ['sifat', 'Sifat pangkat dan log tertukar', 'Pangkat turun satu tingkat, log naik satu tingkat. Buka cheatsheet bila ragu.', /./]
];
const jenisSalah = t => JENIS.find(v => v[3].test(t));
if (typeof module !== 'undefined') module.exports = { JENIS, jenisSalah };
