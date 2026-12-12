/**
 * Mesin respons LOKAL berbasis kata kunci — SIMULASI. Bukan AI sungguhan dan bukan psikolog berlisensi.
 * Dapat diganti dengan layanan AI/psikolog nyata melalui consultationService.
 */
export const WELCOME_MESSAGE =
  'Halo, terima kasih sudah mampir. Aku asisten simulasi Menjadi Tangguh. Di sini kamu boleh bercerita apa saja tanpa dihakimi. Apa yang sedang kamu rasakan atau pikirkan saat ini?'

export const SUGGESTED_TOPICS = [
  'Aku merasa cemas akhir-akhir ini',
  'Ada masalah dengan hubunganku',
  'Konflik dengan keluarga',
  'Aku kewalahan dengan pekerjaan',
  'Aku kurang percaya diri',
  'Bingung soal pola asuh anak',
  'Ingin mengembangkan diri',
]

export const CRISIS_NOTICE =
  'Jika kamu merasa dalam bahaya atau memiliki pikiran untuk menyakiti diri sendiri, segera hubungi layanan darurat 112 atau orang terdekat. Layanan Kemenkes 119 (ext. 8) menyediakan dukungan kesehatan jiwa, dan SAPA 129 melayani pengaduan kekerasan terhadap perempuan dan anak. Mohon verifikasi nomor terbaru melalui sumber resmi.'

interface Topic { id: string; keys: RegExp; replies: string[] }

const CRISIS = /(bunuh diri|mengakhiri hidup|ingin mati|menyakiti diri|melukai diri|tidak ingin hidup|self.?harm|suicid)/i

const TOPICS: Topic[] = [
  { id: 'kecemasan', keys: /(cemas|khawatir|takut|panik|gelisah|overthinking|anxious|anxiety|deg-?degan)/i, replies: [
    'Terdengar berat sekali merasa cemas seperti itu, dan wajar bila kamu lelah menghadapinya. Kamu sudah melakukan hal baik dengan menceritakannya. Boleh ceritakan, kapan rasa cemas itu biasanya paling terasa?',
    'Terima kasih sudah terbuka. Saat cemas datang, coba tarik napas perlahan: hirup 4 hitungan, tahan 4, hembuskan 6. Ulangi beberapa kali. Setelah itu, apa yang paling kamu khawatirkan saat ini?',
    'Kecemasan sering muncul ketika pikiran berlari ke hal-hal yang belum terjadi. Coba tulis kekhawatiranmu, lalu pisahkan mana yang bisa kamu kendalikan dan mana yang tidak. Mau kita coba bersama?',
  ] },
  { id: 'hubungan', keys: /(pacar|pasangan|suami|hubungan|putus|cinta|selingkuh|toxic|kekasih|menikah|rumah tangga)/i, replies: [
    'Hubungan dengan orang terdekat memang bisa sangat menguras perasaan. Perasaanmu valid. Apa yang paling membuatmu terganggu dalam hubungan ini?',
    'Aku mendengarmu. Dalam hubungan yang sehat, kamu seharusnya merasa aman dan dihargai. Menurutmu, apa kebutuhanmu yang belum terpenuhi saat ini?',
    'Terima kasih sudah berbagi. Kadang menuliskan hal yang ingin kamu sampaikan membantu menata pikiran sebelum bicara dengan pasangan. Bila ada rasa takut atau tekanan, kamu berhak mencari bantuan dari orang tepercaya atau profesional.',
  ] },
  { id: 'keluarga', keys: /(keluarga|ibu|ayah|orang tua|mertua|kakak|adik|saudara|ortu|rumah)/i, replies: [
    'Urusan keluarga sering terasa rumit karena ada banyak harapan dan sejarah di dalamnya. Perasaanmu masuk akal. Bagian mana dari situasi ini yang paling menyakitkan buatmu?',
    'Terima kasih sudah bercerita. Menetapkan batasan dengan keluarga bisa terasa sulit, tapi itu bukan berarti kamu tidak menyayangi mereka. Apa yang ingin kamu ubah dari situasinya?',
  ] },
  { id: 'pekerjaan', keys: /(kerja|kantor|atasan|bos|karier|burnout|lembur|deadline|resign|kolega|rekan kerja|pekerjaan)/i, replies: [
    'Tekanan pekerjaan bisa sangat melelahkan, apalagi bila terus berlangsung. Kamu sudah berusaha keras. Apa yang paling membebanimu: beban kerja, atasan, atau suasana kantornya?',
    'Aku bisa merasakan betapa lelahnya kamu. Beristirahat bukan tanda lemah. Coba pikirkan satu hal kecil yang bisa dikurangi atau didelegasikan minggu ini. Apa kira-kira yang bisa?',
  ] },
  { id: 'percaya-diri', keys: /(percaya diri|minder|insecure|tidak cukup|tidak berharga|gagal|malu|rendah diri|jelek)/i, replies: [
    'Perasaan tidak cukup baik itu menyakitkan, dan kamu tidak sendirian merasakannya. Kamu layak dihargai apa adanya. Bisa ceritakan kapan perasaan ini muncul paling kuat?',
    'Coba sebutkan tiga hal kecil yang kamu lakukan dengan baik minggu ini, sesederhana apa pun. Kita sering lupa menghargai diri sendiri. Apa yang terlintas?',
  ] },
  { id: 'parenting', keys: /(anak|bayi|parenting|mengasuh|balita|remaja|tantrum|asi|menyusui|ibu baru)/i, replies: [
    'Menjadi ibu atau pengasuh adalah peran yang sangat besar, wajar jika kamu merasa kewalahan. Kamu sudah berusaha yang terbaik. Apa tantangan paling terasa saat ini?',
    'Tidak ada orang tua yang sempurna, dan itu tidak apa-apa. Merawat dirimu juga bagian dari merawat anak. Apakah ada dukungan dari orang sekitar yang bisa kamu minta?',
  ] },
  { id: 'pengembangan-diri', keys: /(berkembang|bertumbuh|tujuan|motivasi|kebiasaan|produktif|belajar|mimpi|prioritas|pengembangan)/i, replies: [
    'Senang mendengar kamu ingin bertumbuh. Mulai dari langkah kecil yang realistis sering lebih berhasil daripada perubahan besar. Hal apa yang paling ingin kamu kembangkan sekarang?',
    'Coba tentukan satu tujuan untuk 30 hari ke depan dan pecah menjadi langkah mingguan. Mau kita susun bersama?',
  ] },
  { id: 'sedih', keys: /(sedih|menangis|kesepian|sendiri|hampa|putus asa|lelah|capek|stres|stress|marah)/i, replies: [
    'Terima kasih sudah mempercayakan perasaanmu di sini. Merasa sedih atau lelah itu manusiawi, dan kamu tidak perlu menghadapinya sendirian. Ingin cerita lebih lanjut?',
    'Aku di sini mendengarkan. Kadang cukup mengakui perasaan, tanpa harus langsung mencari solusi, sudah meringankan. Apa yang paling kamu butuhkan sekarang: didengarkan atau mencari jalan keluar?',
  ] },
]

const FALLBACKS = [
  'Terima kasih sudah bercerita. Aku ingin memahami lebih baik. Bisa ceritakan lebih lanjut apa yang kamu rasakan atau alami?',
  'Aku mendengarmu, dan perasaanmu penting. Bagian mana dari ceritamu yang paling ingin kamu bicarakan sekarang?',
  'Kamu sudah berani menceritakannya, itu langkah yang baik. Apa yang kira-kira kamu harapkan berubah?',
]

export function generateReply(text: string, turn: number): string {
  if (CRISIS.test(text)) {
    return `Aku sangat peduli dengan keselamatanmu, dan terima kasih sudah berani mengatakannya. Kamu tidak harus menghadapi ini sendirian.\n\n${CRISIS_NOTICE}\n\nBila kamu mau, ceritakan apa yang sedang terjadi. Aku di sini mendengarkan, tetapi bantuan manusia yang terlatih sangat penting saat ini.`
  }
  const topic = TOPICS.find((t) => t.keys.test(text))
  const pool = topic ? topic.replies : FALLBACKS
  return pool[turn % pool.length]
}
