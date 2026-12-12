import type { AnswerVote, ForumAnswer, ForumCategory, ForumThread, ThreadVote } from '../types'

/** Anggota komunitas fiktif untuk contoh demo. */
export const SEED_MEMBERS = [
  { id: 'seed-u1', name: 'Rina Maharani', tone: 0 },
  { id: 'seed-u2', name: 'Sekar Ayu', tone: 1 },
  { id: 'seed-u3', name: 'Dewi Lestari', tone: 2 },
  { id: 'seed-u4', name: 'Annisa Putri', tone: 3 },
  { id: 'seed-u5', name: 'Maya Kusuma', tone: 4 },
  { id: 'seed-u6', name: 'Intan Permata', tone: 5 },
  { id: 'seed-u7', name: 'Laras Wulandari', tone: 6 },
  { id: 'seed-u8', name: 'Tiara Handayani', tone: 7 },
]
const M = (i: number) => SEED_MEMBERS[i - 1]

interface SeedAnswer { by: number; body: string; agoH: number; votes: number }
interface SeedThread {
  title: string; body: string; category: ForumCategory; tags: string[]
  by: number; agoH: number; lastH: number; views: number; votes: number; answers: SeedAnswer[]
}

const SEEDS: SeedThread[] = [
  {
    title: 'Bagaimana cara berhenti merasa bersalah ketika mengambil waktu untuk diri sendiri?',
    body: 'Setiap kali aku istirahat atau pergi ke salon sendirian, rasanya seperti mengabaikan keluarga. Padahal aku sadar aku butuh recharge. Ada yang punya pengalaman melewati perasaan ini?',
    category: 'Kesehatan Mental', tags: ['self-care', 'rasa-bersalah'], by: 2, agoH: 30, lastH: 2, views: 1480, votes: 64,
    answers: [
      { by: 1, agoH: 28, votes: 22, body: 'Aku mulai dengan mengubah cara pandang: istirahat itu bukan hadiah, tapi kebutuhan. Mobil saja perlu bensin. Pelan-pelan rasa bersalahnya berkurang.' },
      { by: 4, agoH: 20, votes: 15, body: 'Coba jadwalkan waktu untuk diri sendiri di kalender, sama seperti janji penting lainnya. Kalau sudah "resmi", rasanya lebih mudah dijalani.' },
      { by: 5, agoH: 6, votes: 9, body: 'Kamu tidak sendirian. Aku juga begitu. Yang membantu: bilang ke keluarga, "Aku butuh 2 jam supaya bisa lebih sabar nanti." Ternyata mereka mendukung.' },
      { by: 3, agoH: 2, votes: 4, body: 'Kalau perasaan bersalahnya sangat mengganggu, mungkin bisa dibicarakan dengan konselor. Kadang akarnya dari pola asuh lama.' },
    ],
  },
  {
    title: 'Pengalaman kembali bekerja setelah cuti melahirkan: tips mengatur waktu?',
    body: 'Bulan depan aku kembali ke kantor setelah 3 bulan cuti. Rasanya campur aduk antara semangat, cemas, dan berat meninggalkan bayi. Boleh minta tips dari ibu-ibu yang sudah melewatinya?',
    category: 'Parenting & Motherhood', tags: ['working-mom', 'cuti-melahirkan'], by: 6, agoH: 52, lastH: 4, views: 2210, votes: 88,
    answers: [
      { by: 3, agoH: 48, votes: 30, body: 'Siapkan rutinitas pagi sejak malam: baju, tas, perlengkapan ASI. Dan beri dirimu waktu adaptasi dua minggu pertama, jangan langsung menargetkan semuanya sempurna.' },
      { by: 7, agoH: 40, votes: 21, body: 'Latih bayi dengan pengasuh/keluarga beberapa hari sebelum kamu mulai masuk. Itu menenangkan hati kita juga.' },
      { by: 1, agoH: 22, votes: 14, body: 'Bicarakan fleksibilitas dengan atasan kalau memungkinkan, misalnya jadwal pumping. Banyak kantor lebih terbuka daripada yang kita kira.' },
      { by: 2, agoH: 9, votes: 8, body: 'Dan ingat, merasa sedih itu wajar. Kamu ibu yang baik karena peduli.' },
      { by: 8, agoH: 4, votes: 3, body: 'Aku bikin grup kecil dengan teman sesama working mom untuk saling curhat. Sangat menolong!' },
    ],
  },
  {
    title: 'Bagaimana cara menyampaikan batasan kepada mertua tanpa menimbulkan konflik?',
    body: 'Mertuaku sering memberi komentar soal cara aku mengurus rumah dan anak. Niatnya mungkin baik, tapi aku merasa tidak dihargai. Bagaimana cara menyampaikannya dengan sopan?',
    category: 'Relationship & Marriage', tags: ['mertua', 'batasan'], by: 4, agoH: 70, lastH: 7, views: 1890, votes: 71,
    answers: [
      { by: 5, agoH: 66, votes: 25, body: 'Libatkan suami lebih dulu. Biasanya akan lebih diterima jika disampaikan oleh anak kandungnya, dengan bahasa yang lembut.' },
      { by: 6, agoH: 50, votes: 17, body: 'Aku pakai kalimat, "Terima kasih sarannya, Bu. Untuk yang ini, kami sudah punya cara sendiri." Singkat, sopan, dan tidak menyerang.' },
      { by: 2, agoH: 7, votes: 6, body: 'Konsisten itu kunci. Awalnya terasa canggung, tapi lama-lama mereka paham.' },
    ],
  },
  {
    title: 'Cerita: aku akhirnya berani mengundurkan diri dari pekerjaan yang membuatku burnout',
    body: 'Dua tahun aku bertahan di pekerjaan yang membuat sulit tidur dan selalu cemas. Minggu lalu aku akhirnya resign tanpa pekerjaan baru. Takut, tapi lega. Ingin berbagi supaya yang sedang di posisi sama merasa tidak sendirian.',
    category: 'Personal Stories', tags: ['burnout', 'resign'], by: 7, agoH: 20, lastH: 1, views: 3120, votes: 142,
    answers: [
      { by: 1, agoH: 19, votes: 40, body: 'Selamat atas keberanianmu! Keputusan seperti ini tidak mudah. Semoga istirahatnya memulihkan dan jalan berikutnya terbuka.' },
      { by: 8, agoH: 15, votes: 28, body: 'Aku pernah di posisi yang sama dua tahun lalu. Kamu akan baik-baik saja. Beri dirimu waktu untuk pulih dulu.' },
      { by: 3, agoH: 10, votes: 19, body: 'Terima kasih sudah berbagi. Cerita seperti ini memberi keberanian untukku yang masih bimbang.' },
      { by: 4, agoH: 5, votes: 12, body: 'Kalau butuh teman cerita atau latihan wawancara nanti, kabari ya. Kita saling bantu di sini.' },
      { by: 2, agoH: 1, votes: 5, body: 'Peluk jauh. Kamu hebat sudah mendengarkan dirimu sendiri.' },
    ],
  },
  {
    title: 'Mulai investasi dari nol dengan penghasilan terbatas, sebaiknya dari mana?',
    body: 'Aku karyawan baru dengan gaji pas-pasan, tapi ingin mulai belajar mengelola keuangan dan investasi. Urutan langkahnya sebaiknya bagaimana? Aku bingung dengan banyaknya pilihan.',
    category: 'Financial Independence', tags: ['investasi', 'pemula'], by: 8, agoH: 90, lastH: 12, views: 2750, votes: 95,
    answers: [
      { by: 3, agoH: 85, votes: 33, body: 'Urutan versiku: catat pengeluaran, lunasi utang konsumtif, bangun dana darurat, baru mulai investasi kecil. Jangan terburu-buru.' },
      { by: 5, agoH: 60, votes: 20, body: 'Pelajari dulu produknya dan risikonya. Pilih yang kamu pahami, dan pastikan platformnya berizin OJK.' },
      { by: 1, agoH: 12, votes: 11, body: 'Mulai dari nominal kecil rutin tiap bulan. Kebiasaan lebih penting daripada jumlahnya di awal.' },
    ],
  },
  {
    title: 'Tanda-tanda burnout yang sering diabaikan, kalian sudah pernah mengalaminya?',
    body: 'Akhir-akhir ini aku sering merasa lelah walau sudah tidur cukup, malas ngapa-ngapain, dan gampang marah. Apa ini burnout? Bagaimana kalian mengenalinya dan memulihkan diri?',
    category: 'Kesehatan Mental', tags: ['burnout', 'kelelahan'], by: 5, agoH: 14, lastH: 3, views: 960, votes: 41,
    answers: [
      { by: 7, agoH: 12, votes: 13, body: 'Itu mirip yang kualami. Aku akhirnya konsultasi ke psikolog dan sangat membantu. Jangan ragu mencari bantuan profesional.' },
      { by: 2, agoH: 8, votes: 9, body: 'Coba cek beban kerja dan pola istirahatmu. Kadang kita lupa kalau tubuh juga butuh jeda.' },
      { by: 6, agoH: 3, votes: 4, body: 'Pelan-pelan ya. Mulai dari tidur teratur dan sedikit gerak setiap hari.' },
    ],
  },
  {
    title: 'Berbagi pengalaman: bagaimana kamu mengelola nyeri haid dengan cara yang aman?',
    body: 'Nyeri haidku cukup mengganggu di hari pertama dan kedua. Aku ingin tahu cara yang kalian lakukan untuk meredakannya, selain minum obat. Tentu aku juga akan periksa ke dokter bila perlu.',
    category: 'Kesehatan Perempuan', tags: ['haid', 'nyeri'], by: 3, agoH: 40, lastH: 10, views: 1340, votes: 52,
    answers: [
      { by: 4, agoH: 36, votes: 14, body: 'Kompres hangat di perut bawah dan peregangan ringan membantu aku. Tapi kalau nyerinya hebat berulang, sebaiknya periksa ke dokter kandungan.' },
      { by: 8, agoH: 25, votes: 10, body: 'Aku mencatat siklus dan menghindari kafein berlebih di hari-hari menjelang haid. Lumayan mengurangi.' },
      { by: 1, agoH: 10, votes: 5, body: 'Setuju dengan periksa ke dokter. Nyeri yang mengganggu aktivitas sebaiknya dievaluasi.' },
    ],
  },
  {
    title: 'Bagaimana cara membangun kepercayaan diri saat presentasi di depan banyak orang?',
    body: 'Setiap kali harus presentasi, tanganku dingin dan suaraku bergetar. Aku sebenarnya paham materinya. Ada tips latihan atau mindset yang membantu?',
    category: 'Career & Professional Growth', tags: ['public-speaking', 'percaya-diri'], by: 1, agoH: 120, lastH: 26, views: 1670, votes: 58,
    answers: [
      { by: 6, agoH: 110, votes: 19, body: 'Latihan bersuara di depan cermin atau rekam dirimu. Lama-lama terbiasa. Dan tarik napas dalam sebelum mulai.' },
      { by: 2, agoH: 90, votes: 12, body: 'Anggap presentasi sebagai percakapan, bukan penampilan. Fokus memberi manfaat kepada audiens.' },
      { by: 7, agoH: 26, votes: 6, body: 'Mulai dari audiens kecil, misalnya tim sendiri, baru ke forum yang lebih besar.' },
    ],
  },
  {
    title: 'Rekomendasi buku untuk perempuan yang sedang menata ulang hidup',
    body: 'Aku sedang di fase ingin memulai lagi dari awal: karier, hubungan, dan kebiasaan. Ada rekomendasi buku (fiksi atau nonfiksi) yang membantumu bertumbuh?',
    category: 'Self Development', tags: ['buku', 'refleksi'], by: 2, agoH: 160, lastH: 30, views: 880, votes: 36,
    answers: [
      { by: 5, agoH: 150, votes: 9, body: 'Aku suka buku-buku tentang kebiasaan kecil dan psikologi sehari-hari. Mudah diterapkan dan tidak menggurui.' },
      { by: 3, agoH: 100, votes: 7, body: 'Jurnal reflektif juga menolong. Menulis 10 menit tiap malam membuatku lebih jernih.' },
    ],
  },
  {
    title: 'Tips menjaga pertemanan setelah punya anak dan jadwal makin padat',
    body: 'Sejak punya anak, aku jarang bertemu teman-teman lama. Rasanya makin jauh. Bagaimana kalian menjaga hubungan pertemanan di tengah kesibukan?',
    category: 'Lifestyle', tags: ['pertemanan', 'work-life-balance'], by: 4, agoH: 200, lastH: 48, views: 640, votes: 24,
    answers: [
      { by: 8, agoH: 180, votes: 8, body: 'Kami bikin video call bulanan dengan jadwal tetap, walau hanya 30 menit.' },
      { by: 1, agoH: 160, votes: 5, body: 'Playdate bareng anak-anak. Anak main, kita ngobrol.' },
    ],
  },
  {
    title: 'Pernah merasa tidak cukup baik walau sudah berusaha keras? Mari cerita',
    body: 'Aku sering merasa pencapaianku tidak ada artinya dibanding orang lain. Padahal secara objektif aku sudah melakukan banyak hal. Apa kalian juga pernah merasakannya dan bagaimana menghadapinya?',
    category: 'Personal Stories', tags: ['impostor-syndrome', 'validasi'], by: 8, agoH: 8, lastH: 0.5, views: 760, votes: 47,
    answers: [
      { by: 3, agoH: 7, votes: 16, body: 'Itu sering disebut impostor syndrome, dan banyak perempuan mengalaminya. Mencatat pencapaian kecil membantuku melihat gambaran utuhnya.' },
      { by: 6, agoH: 4, votes: 10, body: 'Kamu cukup. Coba ganti kata "belum cukup" jadi "sedang bertumbuh".' },
      { by: 1, agoH: 2, votes: 6, body: 'Terima kasih sudah jujur. Aku merasa persis begitu juga, dan membaca ini membuatku lega.' },
      { by: 5, agoH: 0.5, votes: 2, body: 'Peluk hangat untukmu. Kamu tidak sendirian di sini.' },
    ],
  },
  {
    title: 'Diskusi: apa saja topik yang ingin kamu bahas di komunitas ini?',
    body: 'Halo semuanya! Kami ingin komunitas ini benar-benar bermanfaat. Topik apa yang paling ingin kamu diskusikan atau pelajari bersama? Tuliskan di sini ya.',
    category: 'Diskusi Umum', tags: ['komunitas', 'usulan'], by: 1, agoH: 240, lastH: 18, views: 520, votes: 31,
    answers: [
      { by: 2, agoH: 230, votes: 7, body: 'Aku ingin ada sesi tanya jawab tentang kesehatan mental dan cara mencari psikolog yang tepat.' },
      { by: 7, agoH: 150, votes: 5, body: 'Topik karier dan negosiasi gaji, dong!' },
      { by: 4, agoH: 18, votes: 3, body: 'Aku ingin lebih banyak cerita pengalaman nyata dari sesama anggota.' },
    ],
  },
  {
    title: 'Bagaimana cara mengenali dan keluar dari hubungan yang tidak sehat?',
    body: 'Aku merasa terus-menerus disalahkan dan dikontrol dalam hubunganku, tapi ragu apakah ini sudah tidak sehat. Bagaimana kalian mengenali tanda-tandanya dan langkah awal yang aman?',
    category: 'Relationship & Marriage', tags: ['hubungan-sehat', 'batasan'], by: 6, agoH: 34, lastH: 5, views: 2680, votes: 119,
    answers: [
      { by: 3, agoH: 32, votes: 38, body: 'Perhatikan apakah kamu merasa takut, dikontrol, atau dijauhkan dari orang terdekat. Itu tanda penting. Ceritakan pada orang yang kamu percaya dan pertimbangkan bantuan profesional atau lembaga perlindungan perempuan.' },
      { by: 5, agoH: 28, votes: 26, body: 'Utamakan keselamatanmu. Simpan kontak darurat dan buat rencana aman bila situasi memburuk. Kamu berhak merasa aman.' },
      { by: 8, agoH: 14, votes: 15, body: 'Aku sempat di posisi itu. Bicara dengan konselor membantuku melihat dengan jernih. Kamu tidak sendirian.' },
      { by: 2, agoH: 5, votes: 7, body: 'Terima kasih sudah berani bertanya. Peluk hangat.' },
    ],
  },
  {
    title: 'Cara mengajarkan anak mengenali dan menyebutkan perasaannya',
    body: 'Anakku (5 tahun) sering tantrum karena sulit mengungkapkan perasaan. Bagaimana cara membantunya mengenali emosinya dengan cara yang lembut?',
    category: 'Parenting & Motherhood', tags: ['emosi-anak', 'pola-asuh'], by: 3, agoH: 60, lastH: 16, views: 1120, votes: 43,
    answers: [
      { by: 7, agoH: 55, votes: 12, body: 'Beri nama pada perasaannya: "Kamu kelihatan kesal ya." Anak belajar kosa kata emosi dari kita.' },
      { by: 1, agoH: 30, votes: 8, body: 'Buku cerita bergambar tentang perasaan sangat membantu anakku.' },
      { by: 4, agoH: 16, votes: 4, body: 'Tenangkan diri sendiri dulu sebelum menenangkan anak. Itu tidak mudah, tapi berpengaruh besar.' },
    ],
  },
]

export interface ForumSeed {
  threads: ForumThread[]
  answers: ForumAnswer[]
  threadVotes: ThreadVote[]
  answerVotes: AnswerVote[]
}

export function buildForumSeed(now = Date.now()): ForumSeed {
  const ago = (h: number) => new Date(now - h * 3_600_000).toISOString()
  const out: ForumSeed = { threads: [], answers: [], threadVotes: [], answerVotes: [] }
  SEEDS.forEach((s, i) => {
    const id = `t_seed_${i + 1}`
    const a = M(s.by)
    out.threads.push({
      id, title: s.title, body: s.body, category: s.category, tags: s.tags,
      authorId: a.id, authorName: a.name, authorTone: a.tone,
      createdAt: ago(s.agoH), lastActivityAt: ago(s.lastH), views: s.views,
    })
    for (let v = 0; v < s.votes; v++) out.threadVotes.push({ threadId: id, userId: `seed-voter-${v}` })
    s.answers.forEach((ans, j) => {
      const au = M(ans.by)
      const aid = `a_seed_${i + 1}_${j + 1}`
      out.answers.push({ id: aid, threadId: id, authorId: au.id, authorName: au.name, authorTone: au.tone, body: ans.body, createdAt: ago(ans.agoH) })
      for (let v = 0; v < ans.votes; v++) out.answerVotes.push({ answerId: aid, userId: `seed-voter-${v}`, value: 1 })
    })
  })
  return out
}
