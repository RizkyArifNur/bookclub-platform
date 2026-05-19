// Shared content for all three vibes. Jepara-specific, Bahasa Indonesia.

const FEATURED = {
  id: 'f1',
  title: 'Surat dari Pantai Bandengan',
  author: 'Tiyas Aria',
  authorBio: 'Penulis, Mlonggo',
  date: '14 Mei 2026',
  readMin: 6,
  reactions: 124,
  comments: 18,
  excerpt: 'Aku menulis ini dari sebuah bangku kayu di Pantai Bandengan, sore yang kelima sejak aku tiba di Jepara. Anginnya tidak seperti yang kuingat — lebih hangat, mungkin lebih malas. Atau mungkin akulah yang berubah.',
  tags: ['Cerpen', 'Memoar', 'Jepara'],
  body: [
    { kind: 'p', text: 'Aku menulis ini dari sebuah bangku kayu di Pantai Bandengan, sore yang kelima sejak aku tiba di Jepara. Anginnya tidak seperti yang kuingat. Lebih hangat, mungkin lebih malas. Atau mungkin akulah yang berubah.' },
    { kind: 'p', text: 'Bapak pernah bilang, laut selalu sama. Yang berbeda hanyalah orang yang memandangnya. Saat itu aku tidak mengerti — aku sembilan tahun, dan laut hanyalah tempat menendang pasir hingga matahari turun di belakang Pulau Panjang.' },
    { kind: 'highlight', text: 'Sekarang aku mengerti. Yang dilihat laut bukan kita; yang melihat selalu kita sendiri yang sedang berubah.', comments: 3 },
    { kind: 'p', text: 'Di tikungan jalan menuju bibir pantai, masih ada pohon ketapang yang sama. Akarnya makin tinggi, daunnya makin tua. Pak Mardi — penjaga gerbang yang dulu selalu menyelipkan permen di saku rompiku — tidak ingat aku. Aku tidak tersinggung. Tiga puluh tahun adalah waktu yang cukup untuk dilupakan oleh seseorang yang menjaga seribu wajah setiap hari.' },
    { kind: 'h2', text: 'II' },
    { kind: 'p', text: 'Surat ini sebenarnya untuk Bapak. Tapi Bapak tidak akan pernah membacanya, dan barangkali itulah satu-satunya alasan aku berani menulisnya sejujur ini.' },
  ],
};

const STORIES = [
  {
    id: 's1', no: '01',
    title: 'Pengukir Terakhir di Tahunan',
    author: 'Bayu Pramudita',
    readMin: 12, reactions: 98, comments: 11,
    excerpt: 'Kayu jati bicara lebih lambat dari manusia, kata Mbah Sukar. Tapi ia tidak pernah berbohong.',
    tags: ['Cerpen', 'Sejarah'],
  },
  {
    id: 's2', no: '02',
    title: 'Malam Tanpa Bulan di Karimunjawa',
    author: 'Ratna Galuh',
    readMin: 8, reactions: 67, comments: 7,
    excerpt: 'Perahu kami berhenti di tengah selat. Mesinnya mati. Yang tersisa hanya bunyi air dan napas kami sendiri.',
    tags: ['Cerpen', 'Petualangan'],
  },
  {
    id: 's3', no: '03',
    title: 'Surat untuk Ibu di Mantingan',
    author: 'Wira Anggara',
    readMin: 4, reactions: 45, comments: 4,
    excerpt: 'Ibu pernah bilang masjid itu lebih tua dari semua kesedihan. Sore ini aku ingin percaya pada Ibu lagi.',
    tags: ['Puisi Prosa'],
  },
  {
    id: 's4', no: '04',
    title: 'Catatan Kecil dari Pulau Panjang',
    author: 'Galuh Wijaya',
    readMin: 5, reactions: 33, comments: 2,
    excerpt: 'Hanya butuh dua puluh menit untuk sampai, tapi rasanya seperti pindah ke kehidupan lain.',
    tags: ['Esai'],
  },
];

const EVENTS = [
  {
    id: 'e1',
    title: 'Diskusi: "Bumi Manusia" Pramoedya',
    date: 'Sabtu, 31 Mei 2026',
    time: '15.30',
    place: 'Kedai Aksara, Jl. Pemuda · Jepara',
    rsvp: 14,
  },
];

const COMMENTS = [
  { id: 'c1', name: 'Ranti Saraswati', text: 'Kalimat ini menampar pelan sekali. Aku baca tiga kali.', when: '2 jam lalu' },
  { id: 'c2', name: 'Bayu Pramudita', text: 'Ini paragraf paling jujur yang kubaca minggu ini.', when: '5 jam lalu' },
  { id: 'c3', name: 'Mbak Yuli', text: 'Apakah Pak Mardi yang dulu di pintu utara? Aku kenal anaknya.', when: 'kemarin' },
];

window.CONTENT = { FEATURED, STORIES, EVENTS, COMMENTS };
