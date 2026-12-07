export interface EducationItem {
  id: string;
  title: string;
  summary: string;
  reference: string;
}

export interface VideoReference {
  title: string;
  channel: string;
  url: string;
  highlights: string[];
}

export const iskVideo: VideoReference = {
  title: "Apa Itu Infeksi Saluran Kemih (ISK)? Penyebab, Gejala, dan Cara Pencegahannya (Animasi 3D)",
  channel: "Edu Cakra ID",
  url: "http://www.youtube.com/watch?v=yigJX5__Nck",
  highlights: [
    "01:07 — Anatomi saluran kemih dan alasan wanita lebih rentan",
    "02:06 — Rute ascending & bakteri E. coli uropatogenik",
    "06:51 — Gejala klinis ISK bawah & tanda bahaya ISK atas",
    "09:25 — Prinsip pengobatan & pencegahan harian",
  ],
};

export const iskEducationItems: EducationItem[] = [
  {
    id: "patofisiologi",
    title: "Patofisiologi & Penyebab Utama",
    summary:
      "ISK umumnya terjadi lewat rute ascending ketika bakteri dari area sekitar anus/perianal masuk ke uretra dan naik ke kandung kemih (atau lebih jauh ke ginjal). Escherichia coli adalah penyebab tersering, dan uretra wanita yang lebih pendek mempermudah bakteri mencapai kandung kemih.",
    reference:
      "Video Edu Cakra ID (01:07, 02:06); Video Yoneta Srangenge (02:15, 05:45, 06:55); Alomedika — Patofisiologi Infeksi Saluran Kemih.",
  },
  {
    id: "gejala",
    title: "Gejala Klinis yang Perlu Diwaspadai",
    summary:
      "Keluhan ISK bawah meliputi nyeri/perih saat buang air kecil (disuria), sering berkemih, dorongan berkemih mendadak (urgensi), nyeri perut bawah (suprapubik), dan urin keruh/berbau. Demam tinggi, menggigil, mual/muntah, atau nyeri pinggang perlu diwaspadai sebagai tanda infeksi saluran kemih atas.",
    reference:
      "Video Edu Cakra ID (06:51, 07:44); Video Yoneta Srangenge (10:15, 11:31); Kemenkes RI / IAUI.",
  },
  {
    id: "kebersihan",
    title: "Kebersihan Area Intim & Kebiasaan Berkemih",
    summary:
      "Membasuh area intim dari arah depan ke belakang, tidak menahan kencing, menjaga area genital tetap kering dengan pakaian dalam katun yang nyaman, serta mencukupi cairan membantu menekan kolonisasi bakteri.",
    reference:
      "Video Edu Cakra ID (04:30, 10:35); Video Yoneta Srangenge (09:45, 20:51); Permenkes RI; Oktavia et al. (2021).",
  },
];

export const pharmacologyTherapy = {
  disclaimer:
    "Acuan informasi edukatif — pemilihan obat, dosis, dan lama terapi wajib mengikuti pemeriksaan serta resep/anjuran dokter.",
  antibiotics: [
    "Nitrofurantoin",
    "Trimetropim-sulfametoksazol (kotrimoksazol)",
    "Ciprofloxacin / golongan kuinolon",
    "Cefixime / sefalosporin, seftriakson, atau asam pipemidat (sesuai indikasi & kepekaan kuman)",
  ],
  symptomatic:
    "Analgetik atau obat pereda nyeri dapat dipertimbangkan sesuai anjuran dokter untuk membantu mengurangi rasa nyeri atau tidak nyaman saat berkemih.",
};

export const nonPharmacologyTherapy: string[] = [
  "Cukupi minum air putih (umumnya minimal ±2 liter atau ±8 gelas/hari bila fungsi ginjal normal dan tidak ada pembatasan cairan dari dokter).",
  "Jangan biasakan menahan buang air kecil agar urin tidak menggenang di kandung kemih.",
  "Bersihkan area intim dari arah depan ke belakang setelah BAK/BAB, lalu keringkan dan pakai pakaian dalam katun yang tidak ketat serta ganti secara rutin.",
  "Cegah konstipasi, cukup istirahat, dan segera periksa ke dokter bila keluhan tidak membaik atau muncul demam/nyeri pinggang.",
];