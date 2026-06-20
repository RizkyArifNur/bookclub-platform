import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// ── TipTap helpers ────────────────────────────────────────────────────────────

const p = (text: string | any[], align = 'left', dropcap = false): any => ({
  type: 'paragraph',
  attrs: { textAlign: align, dropcap },
  content: Array.isArray(text) ? text : [{ type: 'text', text }],
})

const bold = (text: string) => ({ type: 'text', text, marks: [{ type: 'bold' }] })
const italic = (text: string) => ({ type: 'text', text, marks: [{ type: 'italic' }] })
const underline = (text: string) => ({ type: 'text', text, marks: [{ type: 'underline' }] })
const boldItalic = (text: string) => ({ type: 'text', text, marks: [{ type: 'bold' }, { type: 'italic' }] })
const plain = (text: string) => ({ type: 'text', text })

const h2 = (text: string, align = 'left'): any => ({
  type: 'heading', attrs: { level: 2, textAlign: align },
  content: [{ type: 'text', text }],
})

const h3 = (text: string): any => ({
  type: 'heading', attrs: { level: 3, textAlign: 'left' },
  content: [{ type: 'text', text }],
})

const blockquote = (...texts: string[]): any => ({
  type: 'blockquote',
  content: texts.map(t => p(t)),
})

const hr: any = { type: 'horizontalRule' }

const bullet = (...items: string[]): any => ({
  type: 'bulletList',
  content: items.map(item => ({
    type: 'listItem',
    content: [{ type: 'paragraph', content: [{ type: 'text', text: item }] }],
  })),
})

const ordered = (...items: string[]): any => ({
  type: 'orderedList',
  content: items.map(item => ({
    type: 'listItem',
    content: [{ type: 'paragraph', content: [{ type: 'text', text: item }] }],
  })),
})

const doc = (...nodes: any[]) => ({ type: 'doc', content: nodes })

function wordCount(d: any): number {
  const walk = (n: any): string => {
    if (n.type === 'text') return n.text ?? ''
    return (n.content ?? []).map(walk).join(' ')
  }
  return walk(d).trim().split(/\s+/).filter(Boolean).length
}

function readMinutes(d: any) {
  return Math.max(1, Math.round(wordCount(d) / 200))
}

// ── Stories content ───────────────────────────────────────────────────────────

const stories = [
  {
    title: 'Senja di Jepara',
    type: 'CERPEN' as const,
    visibility: 'PUBLIC' as const,
    content: doc(
      p([plain('A'), plain('ngin sore meniup pelan ketika Rara berdiri di tepi pantai Kartini. Pasir putih menggelitik sela-sela jarinya, dan debur ombak bersahutan dengan detak jantungnya yang sedang resah.')], 'left', true),
      p('Sudah tiga hari ia kembali ke Jepara setelah bertahun-tahun merantau ke Jakarta. Kota kecil ini tidak banyak berubah—masih ada pedagang bakso yang mangkal di dekat menara suar, masih ada anak-anak yang bermain layang-layang saat sore menjelang.'),
      p([plain('Tapi '), italic('ia'), plain(' yang berubah. Perempuan dua puluh delapan tahun itu bukan lagi gadis yang dulu lari mengejar mimpi sambil membawa koper lusuh di terminal bus.')]),
      h2('Pertemuan yang Tak Terduga'),
      p('"Rara?"'),
      p('Suara itu seperti sebuah kenangan yang tiba-tiba menjadi nyata. Rara berbalik. Di sana, dengan senyum yang masih sama seperti dulu, berdiri Dimas—teman masa kecilnya yang sudah lama hilang dari radar.'),
      p([bold('Dimas Pratama.'), plain(' Lelaki yang pernah mengajarinya berenang di kolam belakang rumah neneknya. Yang pernah mencuri mangga tetangga bersamanya lalu kabur sambil tertawa-tawa.')]),
      p('"Kamu tidak berubah," katanya, berbohong dengan santai.'),
      p('"Kamu juga," balas Dimas, juga berbohong.'),
      blockquote('Dua orang yang pernah mengenal satu sama lain, kini berdiri seperti orang asing yang menemukan cerita lama di halaman buku yang sudah usang.'),
      p('Mereka duduk di atas batu karang kecil, menatap matahari yang perlahan turun ke balik cakrawala. Warna langit berubah dari biru ke jingga, lalu merah muda, lalu ungu yang syahdu.'),
      p([plain('"Kamu pulang untuk berapa lama?" tanya Dimas sambil melempar batu ke laut. Batu itu memantul tiga kali sebelum tenggelam—'), italic('sebuah keahlian yang rupanya belum hilang.'), plain('"')]),
      p('"Entah," jawab Rara jujur. "Mungkin selamanya. Mungkin tidak."'),
      hr,
      p('Matahari benar-benar tenggelam sekarang. Lampu-lampu nelayan mulai menyala di kejauhan, berkelip seperti bintang yang jatuh ke laut. Rara menarik napas panjang—udara Jepara, asin dan segar, memenuhi paru-parunya.'),
      p([plain('Mungkin pulang bukan tentang tempat. Mungkin pulang adalah tentang menemukan kembali bagian dirimu yang tertinggal—'), boldItalic('di antara senja dan ombak, di antara kenangan dan harapan.'), plain('"')]),
      p('Dan untuk pertama kalinya setelah bertahun-tahun, Rara merasa tidak perlu lari ke mana-mana.', 'center'),
    ),
    isAnonymous: false,
  },

  {
    title: 'Kepada Laut',
    type: 'PUISI' as const,
    visibility: 'PUBLIC' as const,
    content: doc(
      p([underline('I.')], 'center'),
      p('Laut, kau simpan apa\ndalam perutmu yang biru\nselain garam dan rindu\nyang tak pernah kembali?', 'center'),
      hr,
      p([underline('II.')], 'center'),
      p([plain('Aku pernah melempar'), italic(' surat\n'), plain('ke ombakmu yang ganas\ndan kau telan tanpa kata—'), bold('\ntanpa penyesalan.')], 'center'),
      hr,
      p([underline('III.')], 'center'),
      p('Kapal-kapal nelayan itu\ntahu cara berbicara denganmu\ndengan bahasa yang\ntidak pernah diajarkan di sekolah.', 'center'),
      hr,
      p([underline('IV.')], 'center'),
      p([plain('Aku belajar dari mereka:\nberani pergi,'), boldItalic('\nbukan karena tidak takut—'), plain('\ntapi karena tahu\nkamu akan\nselalu ada.')], 'center'),
      hr,
      p([italic('— ditulis di tepi Pantai Pungkruk, suatu sore yang mendung')], 'right'),
    ),
    isAnonymous: false,
  },

  {
    title: 'Mengapa Kita Masih Membaca di Era Layar',
    type: 'ESAI' as const,
    visibility: 'PUBLIC' as const,
    content: doc(
      p([plain('Di tengah banjir '), bold('notifikasi'), plain(' dan guliran media sosial tanpa henti, membaca buku terasa seperti sebuah pemberontakan kecil. Sebuah pilihan untuk memperlambat diri di dunia yang tidak pernah berhenti bergerak.')], 'left', true),
      h2('Paradoks Perhatian'),
      p('Peneliti kognitif Maryanne Wolf dalam bukunya menulis bahwa otak manusia tidak dilahirkan untuk membaca—ia belajar membaca. Dan dalam proses belajar itu, otak membentuk jalur saraf baru yang memungkinkan kita berpikir dengan cara yang lebih dalam.'),
      p([plain('Namun otak yang sama itu kini sedang dibentuk ulang oleh layar. Kita memindai, bukan membaca. Kita '), italic('mengonsumsi'), plain(', bukan '), italic('mencerna'), plain('.')]),
      blockquote(
        'Membaca bukan sekadar aktivitas mata. Ia adalah latihan empati, latihan imajinasi, dan latihan kesabaran yang paling efektif yang pernah ditemukan manusia.',
      ),
      h2('Yang Hilang Ketika Kita Berhenti Membaca'),
      p('Ada tiga hal yang paling terasa berkurang ketika kita beralih sepenuhnya ke konten digital pendek:'),
      ordered(
        'Kemampuan untuk duduk diam bersama ketidaknyamanan—membaca mengajarkan kita menghadapi konflik tanpa bisa melompat ke akhir cerita',
        'Kemampuan berempati lintas pengalaman—fiksi membawa kita masuk ke kepala orang lain',
        'Kemampuan berpikir sistem—narasi panjang melatih otak melihat sebab-akibat yang kompleks',
      ),
      h2('Mengapa Bookclub Itu Penting'),
      p([plain('Membaca sendirian itu bagus. Tapi membicarakan bacaan bersama orang lain—itu '), bold('luar biasa'), plain('. Ketika kita mendiskusikan sebuah buku, kita tidak hanya memahami buku itu lebih baik; kita memahami diri kita sendiri lebih baik.')]),
      p('Dalam percakapan itulah kita menyadari bahwa orang lain membaca buku yang sama tapi merasakan hal yang berbeda. Dan dari perbedaan itulah pemahaman sejati lahir.'),
      hr,
      p([italic('Maka, mari terus membaca. Bukan karena kewajiban. Tapi karena dunia di dalam halaman-halaman itu lebih luas dari yang kita bayangkan.')], 'center'),
    ),
    isAnonymous: false,
  },

  {
    title: 'Warung Kopi di Sudut Gang',
    type: 'CERPEN' as const,
    visibility: 'INTERNAL' as const,
    content: doc(
      p([plain('W'), plain('arung kopi Pak Tarjo tidak punya nama. Hanya ada papan kayu kecil bertuliskan "KOPI" dalam huruf kapital yang catnya sudah mengelupas. Tapi setiap pagi, kursi-kursi plastiknya selalu penuh.')], 'left', true),
      p([plain('Pelanggan tetapnya adalah para pria paruh baya yang datang lebih untuk '), italic('mendengar'), plain(' daripada berbicara. Mereka duduk dengan cangkir kopi di tangan, menatap asap yang mengepul pelan, dan membiarkan percakapan mengalir sendiri.')]),
      h3('Pagi Itu'),
      p('"Kamu tahu Harjo?" tanya Pak Budi tiba-tiba, memecah keheningan yang nyaman.'),
      p('Pak Tarjo mengaduk kopi tanpa menoleh. "Harjo yang mana?"'),
      p('"Yang punya toko batik di jalan besar itu. Kemarin tokonya kebakaran."'),
      p('Keheningan kembali turun, tapi kali ini dengan bobot yang berbeda.'),
      blockquote('Ada jenis diam yang kosong. Dan ada jenis diam yang penuh—penuh dengan hal-hal yang tidak perlu diucapkan karena semua orang sudah mengerti.'),
      p([plain('Pak Tarjo menuangkan kopi baru ke cangkir Pak Budi tanpa diminta. Itu adalah '), italic('bahasa lain'), plain(' untuk '), italic('“aku dengar”'), plain(', dan '), italic('“aku di sini.”')]),
      h3('Tentang Warung Kopi'),
      p([bold('Warung kopi bukan tentang kopi.'), plain(' Setidaknya, bukan hanya tentang itu. Warung kopi adalah tempat di mana waktu bergerak lebih lambat dari biasanya—di mana seorang lelaki bisa duduk satu jam tanpa dianggap membuang waktu.')]),
      p('Di kota-kota besar, café dengan WiFi dan playlist lo-fi adalah pengganti modern dari warung kopi ini. Tapi ada sesuatu yang hilang dalam pergantian itu—kedekatan yang tidak perlu diperformakan.'),
      hr,
      p('Pak Tarjo menutup warungnya setiap hari tepat jam dua belas siang. Bukan karena pelanggan sudah habis, tapi karena ia percaya ada hal-hal yang lebih penting dari menghasilkan uang.'),
      p([plain('"Kalau terlalu lama buka, orang-orang tidak punya alasan untuk rindu," katanya suatu kali, dengan senyum yang seperti '), italic('menyimpan seribu cerita.'), plain('"')]),
    ),
    isAnonymous: false,
  },

  {
    title: 'Surat yang Tidak Pernah Dikirim',
    type: 'CERPEN' as const,
    visibility: 'PUBLIC' as const,
    content: doc(
      p([plain('D'), plain('i laci paling bawah meja belajarnya, Farid menyimpan dua belas lembar kertas yang sudah mulai menguning. Semuanya adalah surat—surat yang tidak pernah ia kirimkan kepada seseorang yang kini tinggal di kota lain.')], 'left', true),
      p([plain('Ia mulai menulisnya lima tahun lalu, setelah perpisahan yang tidak pernah resmi terjadi. Bukan putus cinta—lebih seperti '), boldItalic('buku yang ditutup di tengah cerita'), plain(', tanpa kalimat penutup yang memuaskan.')]),
      h2('Surat Pertama'),
      blockquote(
        'Hani,',
        'Aku tidak tahu kenapa aku menulis ini. Kamu barangkali tidak akan pernah membacanya. Tapi ada hal-hal yang terlalu besar untuk disimpan dalam dada tanpa diberi bentuk.',
        'Hari ini aku makan soto di tempat biasa kita. Kursinya masih sama. Mejanya masih sama. Tapi rasanya sudah berbeda—seperti mendengarkan lagu favoritmu di ruangan yang salah.',
      ),
      p('Farid melipat surat itu dan menyimpannya. Lalu ia menulis lagi, minggu depannya. Dan minggu depannya lagi.'),
      h2('Terapi yang Tidak Disengaja'),
      p([plain('Ada penelitian yang mengatakan bahwa '), underline('menulis ekspresif tentang pengalaman emosional'), plain(' dapat membantu pemrosesan trauma dan meningkatkan kesehatan mental. Farid tidak tahu tentang penelitian itu. Ia hanya tahu bahwa setelah menulis, dadanya terasa sedikit lebih ringan.')]),
      p('Kadang ia membaca ulang surat-surat lama. Dan ia heran—tokoh dalam surat-surat itu semakin tidak ia kenali seiring waktu berjalan. Bukan karena ia melupakan Hani, tapi karena ia sendiri sudah berubah.'),
      bullet(
        'Surat ke-3 berbicara tentang kemarahan yang ia sembunyikan',
        'Surat ke-7 berbicara tentang penerimaan yang mulai tumbuh',
        'Surat ke-11 berbicara tentang syukur—iya, syukur',
      ),
      hr,
      p([plain('Malam itu, Farid mengambil selembar kertas baru. Ia menuliskan sebuah kalimat:'), italic(' "Terima kasih sudah menjadi cerita yang mengajarkanku cara menulis."'), plain(' Lalu ia melipatnya, memasukkan ke amplop, dan untuk pertama kalinya—'), bold('ia mengirimnya.')]),
      p('Alamatnya adalah tempat pembuangan sampah di dekat rumahnya.', 'center'),
      p([italic('Terkadang, melepaskan tidak membutuhkan penerima.')], 'center'),
    ),
    isAnonymous: true,
  },

  {
    title: 'Tentang Buku yang Mengubah Hidupku',
    type: 'LAINNYA' as const,
    visibility: 'PUBLIC' as const,
    content: doc(
      p([plain('C'), plain('atatan ini bukan resensi. Ini lebih seperti pengakuan—tentang bagaimana sebuah buku bisa masuk ke dalam hidupmu dan mengubah sudut pandangmu tanpa meminta izin terlebih dahulu.')], 'left', true),
      h2('Laskar Pelangi dan Rasa Malu yang Produktif'),
      p([plain('Pertama kali membaca '), italic('Laskar Pelangi'), plain(' karya Andrea Hirata, aku berusia empat belas tahun dan merasa sudah mengerti dunia. Aku salah.')]),
      p([plain('Hirata menulis tentang Belitung—pulau yang jauh dari hiruk pikuk kota—dengan bahasa yang '), bold('sederhana tapi menghantam'), plain('. Ikal dan teman-temannya belajar dalam kondisi yang seharusnya tidak memungkinkan siapa pun untuk bermimpi besar. Tapi mereka bermimpi. Dan mereka meraih.')]),
      blockquote('Yang paling kuingat bukan kisah heroiknya, melainkan satu baris sederhana: bahwa kemiskinan bukan penghalang mimpi—melainkan bahan bakarnya.'),
      h2('Tiga Hal yang Kupelajari'),
      ordered(
        'Keterbatasan adalah guru yang keras tapi jujur—ia tidak membiarkan kita bersembunyi di balik alasan',
        'Persahabatan yang tulus adalah modal terbesar yang dimiliki siapa pun, lebih berharga dari ijazah mana pun',
        'Guru yang baik tidak hanya mengajar mata pelajaran—ia mengajar cara menjadi manusia',
      ),
      h2('Apa yang Berubah Setelahnya'),
      p([plain('Setelah membaca buku ini, aku '), underline('tidak pernah lagi mengeluh tentang fasilitas belajarku'), plain('. Bukan karena aku tidak boleh kritis terhadap sistem—justru sebaliknya. Tapi keluhan tanpa tindakan adalah kemewahan yang tidak bisa kita bayar dengan waktu yang kita punya.')]),
      p([plain('Buku ini juga yang pertama kali membuatku tertarik pada '), italic('sastra Indonesia'), plain('—sebuah dunia yang ternyata jauh lebih kaya dan beragam dari yang pernah diajarkan di pelajaran Bahasa Indonesia.')]),
      hr,
      p([bold('Rekomendasiku:'), plain(' Baca buku ini. Lalu ceritakan kepada seseorang mengapa. Dalam proses menceritakan itulah kamu akan menemukan apa yang sebenarnya paling menyentuhmu.')]),
      p([italic('Rating pribadi: ★★★★★ — bukan karena sempurna, tapi karena penting.')], 'right'),
    ),
    isAnonymous: false,
  },

  {
    title: 'Kota Ukir',
    type: 'PUISI' as const,
    visibility: 'PUBLIC' as const,
    content: doc(
      p([bold('I. Jati')], 'center'),
      p('Dari hutan ke tangan\ndari tangan ke pahat\ndari pahat ke dinding rumah orang asing—\n\nkau sudah jauh, kayu.', 'center'),
      p([plain('Tapi di setiap ukiranmu\nmasih tersisa '), italic('napas'), plain('\ndari tangan yang mencintaimu\nperlahan-lahan.')], 'center'),
      hr,
      p([bold('II. Pengukir')], 'center'),
      p([plain('Bapak tidak banyak bicara.\nTangannya yang '), bold('bicara')], 'center'),
      p('dengan pahat dan malam\ndan lampu teplok\nyang menjaga agar cerita\ntidak padam sebelum selesai.', 'center'),
      hr,
      p([bold('III. Warisan')], 'center'),
      p([plain('Anaknya pergi ke kota\nbelajar '), italic('desain digital'), plain('.\nKatanya lebih efisien.')], 'center'),
      p(['Bapak mengangguk.\nNamun malamnya ia ukir satu panel lagi—\n'], 'center'),
      p([boldItalic('tentang anak yang lupa bau kayu jati.')], 'center'),
      hr,
      p([underline('— untuk para pengukir Jepara yang tangannya adalah puisi')], 'center'),
    ),
    isAnonymous: false,
  },

  {
    title: 'Malam Hujan di Karimunjawa',
    type: 'CERPEN' as const,
    visibility: 'PUBLIC' as const,
    content: doc(
      p([plain('H'), plain('ujan datang tanpa peringatan, seperti semua hal yang paling penting dalam hidup.')], 'left', true),
      p('Wisnu berlari dari dermaga kecil menuju warung satu-satunya yang masih menyala lampunya di ujung jalan tanah. Di dalamnya, tiga orang yang tidak ia kenal sedang bermain kartu dengan ekspresi serius.'),
      p([plain('Seorang perempuan tua di balik kompor mengangkat kepala. "'), italic('Masuk, mas. Basah nanti.'), plain('" Seperti ia sudah kenal Wisnu seumur hidup.')]),
      h3('Terdampar'),
      p('Kapal terakhir ke Jepara sudah berangkat dua jam lalu. Wisnu terlambat kembali dari snorkeling—ia terlalu terpesona oleh warna-warni karang yang tidak ia temukan di tempat lain—dan kini ia terdampar di pulau kecil ini semalam.'),
      p([plain('Dalam kondisi lain, ini akan terasa seperti bencana. Tapi ada sesuatu tentang '), italic('Karimunjawa di malam hari'), plain('—laut yang terdengar lebih dekat, bintang yang terasa lebih rendah, udara yang membawa bau ikan asin dan garam—yang membuat kepanikan tidak bisa bertahan lama.')]),
      blockquote('Pulau mengajarkan cara yang berbeda untuk mengukur waktu. Bukan dengan jam, tapi dengan pasang-surut. Bukan dengan tenggat, tapi dengan hujan yang datang dan pergi.'),
      h3('Percakapan Malam'),
      p('Nelayan yang bermain kartu itu bernama Pak Salim. Ia bercerita tentang laut dengan cara yang membuat Wisnu sadar bahwa ia tidak benar-benar mengenal laut, meski tadi baru saja berenang di dalamnya.'),
      p([plain('"Laut itu punya '), bold('mood'), plain('," kata Pak Salim sambil meletakkan kartu dengan tenang. "Kalau kamu memaksanya, dia marah. Kalau kamu sabar, dia kasih lebih dari yang kamu minta."')]),
      p('Wisnu menuliskan itu di notesnya. Bukan sebagai catatan perjalanan, tapi sebagai pengingat untuk hal lain yang jauh lebih besar.'),
      hr,
      p('Pagi harinya, hujan sudah berhenti. Kapal pertama berangkat jam tujuh. Wisnu duduk di dermaga, menatap laut yang kini tenang seperti cermin besar.'),
      p([plain('Ia sampai di Jepara dengan oleh-oleh yang tidak bisa dibeli di toko mana pun: '), italic('sebuah cara baru untuk bersabar.')], 'center'),
    ),
    isAnonymous: false,
  },

  {
    title: 'Dua Bahasa',
    type: 'PUISI' as const,
    visibility: 'PUBLIC' as const,
    content: doc(
      p('Di rumah kami ada dua bahasa:', 'center'),
      p([plain('Bahasa Jawa yang '), italic('lembut dan berliku'), plain('\nseperti jalan setapak di sawah—')], 'center'),
      p([bold('dan Bahasa Indonesia\nyang resmi tapi hangat'), plain('\nseperti seragam sekolah\nyang sudah dicuci berkali-kali.')], 'center'),
      hr,
      p('Nenekku hanya bicara yang pertama.\nAnakku nanti mungkin hanya bicara yang kedua.', 'center'),
      p([italic('Dan aku, di tengah-tengah,\nmenjadi jembatan\nyang tidak selalu tahu\nbahasa mana yang lebih jujur.')], 'center'),
      hr,
      p([plain('Tapi ada kata yang sama\ndi kedua bahasa itu—\n'), bold('rindu.'), plain('\n\nSeolah rasa itu\nterlalu besar\nuntuk perlu diterjemahkan.')], 'center'),
      hr,
      p([underline('— dari anak sulung yang lahir di antara dua dunia')], 'right'),
    ),
    isAnonymous: true,
  },

  {
    title: 'Tentang Membaca Bersama: Refleksi Setahun Bookclub Jepara',
    type: 'ESAI' as const,
    visibility: 'INTERNAL' as const,
    content: doc(
      p([plain('S'), plain('atu tahun yang lalu, kami berkumpul pertama kali di beranda rumah Mas Galih—tujuh orang dengan tujuh buku berbeda di tangan, sedikit canggung, dan satu tujuan yang belum jelas bentuknya.')], 'left', true),
      h2('Dari Tujuh Menjadi Lebih'),
      p([plain('Yang paling mengejutkan bukan bertambahnya anggota—meski itu menyenangkan. Yang paling mengejutkan adalah '), italic('perubahan cara kami membaca'), plain('.')]),
      p('Sebelum bookclub, membaca adalah aktivitas soliter. Kamu dan buku, dua-duanya. Setelah bookclub, setiap halaman yang kamu baca mulai dibarengi suara-suara orang lain—pertanyaan yang belum sempat diajukan, perspektif yang belum terpikirkan.'),
      blockquote(
        'Membaca bersama tidak mengurangi pengalaman membaca sendirian. Ia memperkayanya.',
        'Seperti mendengarkan musik di konser setelah bertahun-tahun hanya mendengarkan lewat headphone.',
      ),
      h2('Tiga Momen yang Paling Berkesan'),
      ordered(
        'Diskusi "Pulang" karya Leila S. Chudori — dua anggota menangis, satu anggota berteriak tidak setuju, dan itu adalah diskusi paling hidup yang pernah ada',
        'Malam hujan di Pecangaan ketika kami membaca puisi bergantian dengan lilin karena listrik mati',
        'Ketika Mbak Sari membawa kue lapis yang bentuknya terinspirasi dari sampul buku yang kami baca bulan itu',
      ),
      h2('Yang Masih Perlu Diperbaiki'),
      p('Jujur, kami masih belum konsisten. Ada bulan-bulan di mana diskusi terasa lebih seperti arisan dengan buku sebagai hiasan. Ada anggota yang hadir fisik tapi absen secara mental.'),
      p([plain('Tapi justru itulah yang membuat komunitas ini nyata—'), bold('tidak sempurna, dan tidak berpura-pura sempurna.')]),
      bullet(
        'Kami perlu jadwal yang lebih terstruktur',
        'Kami perlu cara agar anggota yang pemalu juga bisa berkontribusi',
        'Kami perlu dokumentasi yang lebih baik—karena diskusi yang bagus layak dikenang',
      ),
      h2('Untuk Tahun Berikutnya'),
      p([plain('Harapanku sederhana: '), italic('lebih banyak buku, lebih banyak perbedaan pendapat, dan lebih banyak kue lapis.')]),
      p([plain('Komunitas membaca yang baik bukan yang semua anggotanya setuju. Ia adalah komunitas di mana '), bold('tidak setuju dilakukan dengan hormat dan rasa ingin tahu.')]),
      hr,
      p([italic('Terima kasih untuk semua yang sudah datang, yang sudah membaca, dan yang sudah berani jujur tentang apa yang kalian rasakan dari halaman-halaman itu.')], 'center'),
    ),
    isAnonymous: false,
  },
]

// ── Seed ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('Cleaning up old seed data...')
  await prisma.event.deleteMany({ where: { createdBy: { email: { endsWith: '@seed.local' } } } })
  await prisma.story.deleteMany({ where: { author: { email: { endsWith: '@seed.local' } } } })

  console.log('Seeding users...')

  const users = await Promise.all([
    prisma.user.upsert({
      where:  { email: 'rara.pertiwi@seed.local' },
      update: {},
      create: { firebaseUid: 'seed-uid-rara-001', email: 'rara.pertiwi@seed.local', name: 'Rara Pertiwi', kecamatan: 'Jepara', bio: 'Penulis amatir yang suka senja dan kopi pahit.' },
    }),
    prisma.user.upsert({
      where:  { email: 'dimas.saputra@seed.local' },
      update: {},
      create: { firebaseUid: 'seed-uid-dimas-002', email: 'dimas.saputra@seed.local', name: 'Dimas Saputra', kecamatan: 'Tahunan', bio: 'Pembaca buku tua dan penikmat musik keroncong.' },
    }),
    prisma.user.upsert({
      where:  { email: 'sari.wulandari@seed.local' },
      update: {},
      create: { firebaseUid: 'seed-uid-sari-003', email: 'sari.wulandari@seed.local', name: 'Sari Wulandari', kecamatan: 'Pecangaan', bio: 'Guru bahasa yang percaya bahwa membaca adalah perjalanan.' },
    }),
    prisma.user.upsert({
      where:  { email: 'farid.maulana@seed.local' },
      update: {},
      create: { firebaseUid: 'seed-uid-farid-004', email: 'farid.maulana@seed.local', name: 'Farid Maulana', kecamatan: 'Mlonggo', bio: 'Menulis untuk memahami, membaca untuk merasakan.' },
    }),
    prisma.user.upsert({
      where:  { email: 'dewi.anggraini@seed.local' },
      update: {},
      create: { firebaseUid: 'seed-uid-dewi-005', email: 'dewi.anggraini@seed.local', name: 'Dewi Anggraini', kecamatan: 'Karimunjawa', bio: 'Pecinta laut dan fiksi sains.' },
    }),
  ])

  const [rara, dimas, sari, farid, dewi] = users
  const authors = [rara, dimas, sari, farid, dewi, rara, dimas, sari, farid, dewi]

  console.log('Seeding stories...')

  const createdStories = []
  for (let i = 0; i < stories.length; i++) {
    const s   = stories[i]
    const d   = s.content
    const mins = readMinutes(d)
    const story = await prisma.story.create({
      data: {
        authorId:    authors[i].id,
        title:       s.title,
        type:        s.type,
        status:      'PUBLISHED',
        visibility:  s.visibility,
        isAnonymous: s.isAnonymous,
        readMinutes: mins,
        publishedAt: new Date(Date.now() - i * 3 * 24 * 60 * 60 * 1000),
        content:     d,
      },
    })
    createdStories.push(story)
    console.log(`  ✓ "${story.title}" (${story.type}, ${mins} mnt)`)
  }

  console.log('Seeding reactions...')
  const reactPairs = [
    [rara, 1], [dimas, 0], [sari, 0], [farid, 2], [dewi, 3],
    [rara, 4], [sari, 6], [dewi, 7], [dimas, 8], [farid, 9],
    [rara, 6], [dimas, 5], [sari, 3], [farid, 0], [dewi, 1],
  ] as [typeof rara, number][]

  for (const [user, idx] of reactPairs) {
    await prisma.storyReaction.upsert({
      where:  { userId_storyId: { userId: user.id, storyId: createdStories[idx].id } },
      update: {},
      create: { userId: user.id, storyId: createdStories[idx].id },
    })
  }

  console.log('Seeding comments...')
  const commentData = [
    { story: 0, user: dimas, content: 'Senja di Jepara selalu punya cara tersendiri untuk menenangkan. Tulisan ini berhasil membawa saya kembali ke pantai Kartini.', reaction: 'HANGAT' as const },
    { story: 0, user: sari,  content: 'Karakter Rara sangat relatable bagi kami yang pernah merantau. Ada rasa rindu yang berat di setiap paragrafnya.', reaction: 'INDAH' as const },
    { story: 0, user: farid, content: 'Kalimat terakhirnya sempurna. "Mungkin pulang adalah tentang menemukan kembali bagian dirimu yang tertinggal."', reaction: null },
    { story: 1, user: rara,  content: 'Puisi laut selalu menyentuh. Bagian "surat yang kau telan" itu luar biasa.', reaction: 'INDAH' as const },
    { story: 1, user: dewi,  content: 'Sebagai orang Karimunjawa, saya suka puisi-puisi tentang laut. Ini salah satu yang terbaik yang pernah saya baca.', reaction: 'PILU' as const },
    { story: 2, user: farid, content: 'Esai yang sangat relevan. Saya jadi ingin baca buku Maryanne Wolf setelah ini.', reaction: 'MEMBUKA' as const },
    { story: 2, user: dewi,  content: 'Poin tentang bookclub-nya sangat mengena. Membaca bersama memang pengalaman yang berbeda.', reaction: 'MEMBUAT_BERPIKIR' as const },
    { story: 2, user: rara,  content: 'Setuju banget. Setelah gabung komunitas baca, cara saya memandang setiap buku berubah total.', reaction: null },
    { story: 4, user: sari,  content: 'Konsep "buku yang ditutup di tengah cerita" itu menghantam dada. Semua orang punya cerita seperti ini.', reaction: 'PILU' as const },
    { story: 5, user: rara,  content: 'Rekomendasi buku yang sangat baik. Laskar Pelangi memang buku yang wajib dibaca setiap generasi.', reaction: 'MEMBUKA' as const },
    { story: 5, user: dimas, content: 'Tulisan ini membuat saya ingin membaca ulang Laskar Pelangi untuk ke sekian kalinya.', reaction: 'HANGAT' as const },
    { story: 7, user: rara,  content: 'Karimunjawa di malam hujan—membaca ini saya bisa merasakan baunya. Tulisan yang sangat immersive.', reaction: 'INDAH' as const },
    { story: 7, user: farid, content: 'Kalimat Pak Salim tentang laut itu bisa jadi filosofi hidup. Laut memang guru yang baik.', reaction: 'MEMBUAT_BERPIKIR' as const },
    { story: 9, user: dimas, content: 'Esai yang jujur dan menyentuh. Momen diskusi Leila S. Chudori itu—saya ingat betul malam itu.', reaction: 'HANGAT' as const },
    { story: 9, user: farid, content: 'Bagian "tidak setuju dilakukan dengan hormat dan rasa ingin tahu" — ini yang membedakan komunitas bacaan yang baik dari yang sekadar kumpul-kumpul.', reaction: 'MEMBUKA' as const },
  ]

  const createdComments = []
  for (const c of commentData) {
    const comment = await prisma.storyComment.create({
      data: {
        storyId:  createdStories[c.story].id,
        userId:   c.user.id,
        content:  c.content,
        reaction: c.reaction ?? undefined,
      },
    })
    createdComments.push({ ...comment, storyIdx: c.story })
  }

  // A few replies
  const replies = [
    { parentIdx: 1, story: 0, user: rara,  content: 'Terima kasih, Mbak Sari. Memang itu yang ingin saya sampaikan—kerinduan itu universal.' },
    { parentIdx: 6, story: 2, user: sari,  content: 'Betul sekali, Mas Farid. Kalau ada yang mau baca Maryanne Wolf bareng, saya ikut!' },
    { parentIdx: 9, story: 5, user: dimas, content: 'Saya juga. Buku itu tidak kehilangan kekuatannya meski sudah dibaca berulang kali.' },
  ]

  for (const r of replies) {
    await prisma.storyComment.create({
      data: {
        storyId:  createdStories[r.storyIdx ?? r.story].id,
        userId:   r.user.id,
        content:  r.content,
        parentId: createdComments[r.parentIdx].id,
      },
    })
  }

  console.log('Seeding highlights...')
  const highlightData = [
    {
      storyIdx: 0, user: dimas,
      text: 'Mungkin pulang bukan tentang tempat. Mungkin pulang adalah tentang menemukan kembali bagian dirimu yang tertinggal',
      startOffset: 1200, endOffset: 1320,
      comments: [
        { user: sari,  content: 'Kalimat ini langsung saya tandai. Dalam sekali.', reaction: 'CINTA' as const },
        { user: farid, content: 'Saya simpan ini di catatan saya. Terima kasih sudah menulis ini.', reaction: 'RESONANSI' as const },
      ],
    },
    {
      storyIdx: 0, user: sari,
      text: 'Dua orang yang pernah mengenal satu sama lain, kini berdiri seperti orang asing yang menemukan cerita lama di halaman buku yang sudah usang.',
      startOffset: 820, endOffset: 980,
      comments: [
        { user: rara, content: 'Metafora "halaman buku yang usang" sangat pas untuk menggambarkan hubungan yang lama terputus.', reaction: 'TERCERAHKAN' as const },
      ],
    },
    {
      storyIdx: 1, user: farid,
      text: 'berani pergi, bukan karena tidak takut— tapi karena tahu kamu akan selalu ada.',
      startOffset: 440, endOffset: 520,
      comments: [
        { user: dewi,  content: 'Ini puisi yang paling jujur tentang keberanian yang pernah saya baca.', reaction: 'CINTA' as const },
        { user: dimas, content: 'Berani bukan karena tanpa rasa takut—tapi tetap pergi meski takut. Sangat kena.', reaction: 'RESONANSI' as const },
      ],
    },
    {
      storyIdx: 2, user: dewi,
      text: 'Otak yang membaca layar bergerak cepat, melompat-lompat, mencari kata kunci. Otak yang membaca buku bergerak lambat, menyelami, merenung.',
      startOffset: 320, endOffset: 460,
      comments: [
        { user: rara,  content: 'Ini yang saya rasakan sendiri. Sudah lama tidak bisa fokus baca buku karena terlalu sering scroll.', reaction: 'PERTANYAAN' as const },
        { user: farid, content: 'Deep reading mode vs skimming mode. Maryanne Wolf menjelaskannya dengan sangat baik di bukunya.', reaction: 'TERCERAHKAN' as const },
      ],
    },
    {
      storyIdx: 4, user: rara,
      text: 'Ada buku yang kita tutup di tengah cerita—bukan karena membosankan, tapi karena kita belum siap untuk menghadapi akhirnya.',
      startOffset: 180, endOffset: 310,
      comments: [
        { user: sari, content: 'Saya punya beberapa buku seperti ini. Masih di rak, menunggu saat yang tepat.', reaction: 'PILU' as const },
        { user: dewi, content: 'Normal orang merasa ini, kan? Saya kira cuma saya yang begini.', reaction: 'RESONANSI' as const },
      ],
    },
    {
      storyIdx: 7, user: sari,
      text: 'Laut tidak pernah berjanji untuk tenang. Tapi ia selalu berjanji untuk ada.',
      startOffset: 890, endOffset: 950,
      comments: [
        { user: rara,  content: 'Pak Salim karakter yang sangat bijak. Kalimat ini akan saya ingat lama.', reaction: 'CINTA' as const },
        { user: farid, content: 'Ini bisa jadi prinsip hidup. Tidak perlu selalu tenang, yang penting selalu ada.', reaction: 'TERCERAHKAN' as const },
      ],
    },
    {
      storyIdx: 9, user: farid,
      text: 'tidak setuju dilakukan dengan hormat dan rasa ingin tahu, bukan dengan ego dan keinginan untuk menang',
      startOffset: 1100, endOffset: 1210,
      comments: [
        { user: dimas, content: 'Ini yang membedakan diskusi buku yang produktif dari debat kusir.', reaction: 'TERCERAHKAN' as const },
        { user: sari,  content: 'Perlu ditempel di setiap ruang diskusi. Filosofi yang sederhana tapi sering dilupakan.', reaction: 'CINTA' as const },
      ],
    },
  ]

  let totalHighlights = 0
  let totalHighlightComments = 0
  for (const h of highlightData) {
    const highlight = await prisma.highlight.create({
      data: {
        storyId:     createdStories[h.storyIdx].id,
        userId:      h.user.id,
        text:        h.text,
        startOffset: h.startOffset,
        endOffset:   h.endOffset,
      },
    })
    totalHighlights++
    for (const c of h.comments) {
      await prisma.highlightComment.create({
        data: {
          highlightId: highlight.id,
          userId:      c.user.id,
          content:     c.content,
          reaction:    c.reaction,
        },
      })
      totalHighlightComments++
    }
  }

  console.log('Seeding events...')
  const now = new Date()
  const daysFromNow = (d: number) => new Date(now.getTime() + d * 24 * 60 * 60 * 1000)
  const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000)

  const eventData = [
    {
      createdBy: sari,
      title: 'Diskusi Buku: Laut Bercerita',
      description: 'Mari bergabung dalam diskusi hangat novel "Laut Bercerita" karya Leila S. Chudori. Kita akan membahas tema kehilangan, ingatan, dan perjuangan dalam latar 1998. Bawa buku kalian dan siapkan diri untuk diskusi yang mendalam.\n\nSnack dan minuman disediakan. Mohon konfirmasi kehadiran paling lambat H-2.',
      location: 'Kedai Buku Tua, Jl. Pemuda No. 12, Jepara',
      startTime: daysFromNow(14),
      maxRsvp: 20,
      status: 'UPCOMING' as const,
      rsvps: [
        { user: rara,  bookToBring: 'Laut Bercerita',          departureKecamatan: 'Jepara' },
        { user: dimas, bookToBring: 'Laut Bercerita',          departureKecamatan: 'Tahunan' },
        { user: farid, bookToBring: 'Laut Bercerita',          departureKecamatan: 'Mlonggo' },
        { user: dewi,  bookToBring: 'Laut Bercerita (e-book)', departureKecamatan: 'Karimunjawa' },
      ],
    },
    {
      createdBy: farid,
      title: 'Kopdar Perdana Bookclub Jepara 2026',
      description: 'Pertemuan perdana Bookclub Jepara tahun ini! Kita akan saling berkenalan, berbagi rekomendasi bacaan favorit, dan merencanakan program baca bersama untuk setahun ke depan.\n\nTidak perlu membawa buku khusus—cukup semangat dan cerita tentang buku terakhir yang kamu baca.',
      location: 'Taman Sari Jepara, Alun-alun Jepara',
      startTime: daysFromNow(30),
      maxRsvp: 30,
      status: 'UPCOMING' as const,
      rsvps: [
        { user: rara,  bookToBring: null, departureKecamatan: 'Jepara' },
        { user: sari,  bookToBring: null, departureKecamatan: 'Pecangaan' },
      ],
    },
    {
      createdBy: rara,
      title: 'Sesi Menulis Bersama: Cerita Pendek',
      description: 'Sesi menulis cerita pendek bersama dengan tema bebas. Kita akan menulis selama 45 menit, lalu saling berbagi dan memberi masukan satu sama lain.\n\nBawa laptop atau buku catatan. Ini bukan kompetisi—ini tentang berproses bersama.',
      location: 'Perpustakaan Daerah Jepara, Lt. 2',
      startTime: daysFromNow(7),
      maxRsvp: 15,
      status: 'UPCOMING' as const,
      rsvps: [
        { user: dimas, bookToBring: null,              departureKecamatan: 'Tahunan' },
        { user: sari,  bookToBring: null,              departureKecamatan: 'Pecangaan' },
        { user: farid, bookToBring: 'Draft cerpen saya', departureKecamatan: 'Mlonggo' },
      ],
    },
    {
      createdBy: dimas,
      title: 'Diskusi Buku: Bumi Manusia',
      description: 'Diskusi klasik sastra Indonesia: "Bumi Manusia" karya Pramoedya Ananta Toer. Edisi khusus untuk anggota yang sudah lama ingin mendiskusikan tetralogi Buru.\n\nSesi ini akan difasilitasi oleh Dimas Saputra. Disarankan sudah membaca minimal separuh buku sebelum hadir.',
      location: 'Rumah Budaya Jepara, Jl. Kartini No. 5',
      startTime: daysAgo(10),
      maxRsvp: 25,
      status: 'PAST' as const,
      rsvps: [
        { user: rara,  bookToBring: 'Bumi Manusia',  departureKecamatan: 'Jepara' },
        { user: sari,  bookToBring: 'Bumi Manusia',  departureKecamatan: 'Pecangaan' },
        { user: farid, bookToBring: 'Anak Semua Bangsa', departureKecamatan: 'Mlonggo' },
        { user: dewi,  bookToBring: 'Bumi Manusia',  departureKecamatan: 'Karimunjawa' },
      ],
    },
    {
      createdBy: sari,
      title: 'Nonton Bareng Film Adaptasi: Laskar Pelangi',
      description: 'Nonton bareng film "Laskar Pelangi" sebelum diskusi buku di pertemuan berikutnya. Bagi yang sudah baca bukunya, ini kesempatan untuk melihat interpretasi visual ceritanya.\n\nBawa cemilan favorit kalian!',
      location: 'Aula SMK Negeri 1 Jepara',
      startTime: daysAgo(45),
      maxRsvp: null,
      status: 'PAST' as const,
      rsvps: [
        { user: rara,  bookToBring: null, departureKecamatan: 'Jepara' },
        { user: dimas, bookToBring: null, departureKecamatan: 'Tahunan' },
        { user: farid, bookToBring: null, departureKecamatan: 'Mlonggo' },
      ],
    },
    {
      createdBy: farid,
      title: 'Workshop: Menulis Resensi Buku',
      description: 'Workshop praktis cara menulis resensi buku yang baik dan menarik. Kita akan belajar struktur resensi, cara menyampaikan pendapat tanpa spoiler, dan bagaimana membantu pembaca lain memilih buku.\n\nSetiap peserta diminta membawa satu buku yang ingin diresensi.',
      location: 'Kafe Literasi, Jl. Diponegoro No. 8, Jepara',
      startTime: daysFromNow(21),
      maxRsvp: 12,
      status: 'UPCOMING' as const,
      rsvps: [
        { user: rara, bookToBring: 'Cantik Itu Luka', departureKecamatan: 'Jepara' },
      ],
    },
  ]

  let totalEvents = 0
  let totalRsvps = 0
  for (const e of eventData) {
    const event = await prisma.event.create({
      data: {
        createdById: e.createdBy.id,
        title:       e.title,
        description: e.description,
        location:    e.location,
        startTime:   e.startTime,
        maxRsvp:     e.maxRsvp ?? undefined,
        status:      e.status,
      },
    })
    totalEvents++
    for (const r of e.rsvps) {
      await prisma.eventRsvp.create({
        data: {
          eventId:            event.id,
          userId:             r.user.id,
          bookToBring:        r.bookToBring ?? undefined,
          departureKecamatan: r.departureKecamatan ?? undefined,
        },
      })
      totalRsvps++
    }
    console.log(`  ✓ "${event.title}" (${event.status}, ${e.rsvps.length} rsvp)`)
  }

  console.log(`\nSeed complete!`)
  console.log(`  ${users.length} users`)
  console.log(`  ${createdStories.length} stories`)
  console.log(`  ${commentData.length} comments + ${replies.length} replies`)
  console.log(`  ${totalHighlights} highlights + ${totalHighlightComments} highlight comments`)
  console.log(`  ${totalEvents} events + ${totalRsvps} rsvps`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
