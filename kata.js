// Semua kalimat yang boleh kamu ubah tanpa menyentuh kode. Nama gambar = berkas .webp di folder ini.
// Aturan: satu kalimat satu gagasan, paling panjang sekitar 12 kata.
const KATA = {
  tebak: 'Jawabanmu dicatat sebagai tebakan, jadi langkahnya tetap dilatih.',

  // Sisa waktu belajar: [paling lama berapa menit, gambar, setara apa, ekor]
  durasi: [
    [7, 'lagu', 'Dua lagu lagi', 'Tanpa iklan.'],
    [13, 'mi', 'Semangkuk mi instan lagi', 'Sampai kuahnya habis.'],
    [22, 'kopi', 'Satu antrean kopi susu lagi', 'Nggak ada yang nyerobot.'],
    [34, 'anime', 'Satu episode anime lagi', 'Opening-nya nggak usah di-skip.'],
    [43, 'anime', 'Satu setengah episode anime lagi', 'Setengahnya buat hadiah nanti.'],
    [70, 'drakor', 'Satu episode drakor lagi', 'Yang ini tamat hari ini.'],
    [110, 'bola', 'Satu pertandingan bola lagi', 'Tanpa adu penalti.'],
    [999, 'film', 'Satu film bioskop lagi', 'Popcorn didukung.']
  ],
  // Waktu yang terpangkas dibanding set sebelumnya: [paling lama berapa detik, setara apa]
  pangkas: [
    [12, 'Cukup buat ngetik "otw" sambil rebahan.'],
    [30, 'Cukup buat nyari ujung selotip.'],
    [75, 'Cukup buat satu video pendek.'],
    [150, 'Cukup buat gosok gigi.'],
    [99999, 'Cukup buat masak mi instan.']
  ],
  pertama: 'Bagian terberat itu mulai. Sudah lewat.',
  rayakanUmum: ['Pelan-pelan jadi refleks.', 'Satu jenis soal pensiun dari daftar takutmu.', 'Kalkulator mulai merasa tersaingi.', 'Tadi mikir, sekarang tinggal nulis.', 'Otakmu baru saja dapat jalan pintas.', 'Kertas coretanmu jadi saksi.'],
  longgar: 'Jawabannya dapat. Kecepatan menyusul.',
  pelan: ['Tinggal ngebut sedikit', 'Rasanya sudah pas. Jangan kelamaan di dapur.'],
  hampir: ['Polanya mulai kebaca', 'Kamu jadi tahu persis mana yang perlu dilatih.'],
  berat: ['Tarik napas dulu', 'Lihat contohnya, lalu balas di set baru.'],
  semangatTes: { 3: 'Pemanasan selesai. Mantap.', 6: 'Separuh jalan! Regangkan leher.', 9: 'Tiga soal lagi. Kamu kuat.' },
  tamat: 'Orangnya sama. Kemampuannya beda.',

  // Pujian kecil. {n} diganti angka milik pengguna.
  puji: {
    sempurna: 'Sempurna, tanpa salah!',
    cepat: 'Lebih cepat dari target!',
    benar: '{n} jawaban benar. Itu modal!',
    berani: 'Berani mencoba itu sudah maju.',
    awal: '{n} soal benar. Awal yang bagus!',
    soal: '{n} soal sudah kamu taklukkan di kertas. Keren!',
    tabungSemua: 'Semua di bawah target. Kencang banget!',
    tabung: '{n} langkah lebih cepat dari target. Keren!',
    tabungNol: 'Catatan pertamamu sudah masuk. Lanjut!',
    akhir: 'Kamu menamatkan 12 langkah. Nggak semua orang sampai sini.'
  }
};
