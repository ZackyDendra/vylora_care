import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

export const metadata = {
  title: 'Kebijakan Privasi | Vylora Care',
  description: 'Kebijakan Privasi aplikasi Vylora Care.',
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-rose-50/50 px-4 py-8 text-slate-800">
      <div className="mx-auto max-w-2xl space-y-6 rounded-3xl border border-rose-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-100 text-[#B85D7A]">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900">
                Kebijakan Privasi — Vylora Care
              </h1>
              <p className="text-xs text-slate-500">Terakhir diperbarui: 6 Desember 2026</p>
            </div>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft size={14} />
            Beranda
          </Link>
        </div>

        <section className="space-y-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
          <h2 className="text-sm font-bold text-slate-800 sm:text-base">1. Tentang Vylora Care</h2>
          <p>
            Vylora Care adalah aplikasi pendukung pencatatan dan pengingat kesehatan harian yang
            membantu pengguna mendaftar dan masuk ke akun, mengatur jadwal minum obat, memantau
            asupan air/hidrasi, mencatat frekuensi serta keluhan buang air kecil (BAK), melihat
            riwayat aktivitas, dan mencatat kondisi kesehatan kewanitaan.
          </p>
          <p>
            Aplikasi ini berfungsi sebagai alat bantu pencatatan dan pengingat mandiri, bukan
            layanan medis darurat maupun pengganti konsultasi atau diagnosis dokter.
          </p>
        </section>

        <section className="space-y-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
          <h2 className="text-sm font-bold text-slate-800 sm:text-base">
            2. Data yang Diproses dan Disimpan
          </h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong>Data Akun (Registrasi &amp; Login):</strong> Informasi yang digunakan saat
              pendaftaran akun dan proses masuk (<em>login</em>), seperti kredensial/identitas akun
              yang diperlukan untuk autentikasi serta menjaga keterkaitan catatan dengan akun
              pengguna.
            </li>
            <li>
              <strong>Catatan Kesehatan &amp; Aktivitas:</strong> Data yang diinput pengguna seperti
              nama obat, dosis, frekuensi, jam pengingat, status minum obat, catatan konsumsi air,
              catatan waktu/jumlah/gejala BAK, serta catatan kesehatan kewanitaan.
            </li>
            <li>
              <strong>Penyimpanan Lokal Perangkat:</strong> Aplikasi menggunakan penyimpanan lokal
              perangkat/browser (seperti riwayat aktivitas lokal dan pengaturan/identifikasi perangkat
              alarm) agar fitur berjalan cepat dan konsisten.
            </li>
            <li>
              <strong>Penyimpanan Server / Basis Data:</strong> Data akun dan catatan yang
              dikirimkan melalui endpoint aplikasi dapat disimpan di basis data aplikasi (Supabase /
              PostgreSQL) untuk mendukung fitur autentikasi, riwayat, dan sinkronisasi data.
            </li>
            <li>
              <strong>Akses Perangkat Lain:</strong> Aplikasi tidak meminta akses ke daftar kontak,
              kamera, maupun lokasi presisi pengguna, serta tidak menampilkan iklan pihak ketiga.
            </li>
          </ul>
        </section>

        <section className="space-y-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
          <h2 className="text-sm font-bold text-slate-800 sm:text-base">
            3. Tujuan Penggunaan &amp; Keamanan Data
          </h2>
          <p>
            Data digunakan untuk memproses registrasi dan <em>login</em> akun, menampilkan jadwal
            pengingat, membunyikan alarm/notifikasi obat, menyajikan rekap riwayat, dan menjaga
            keandalan sistem. Kami tidak menjual data pribadi atau catatan kesehatan pengguna kepada
            pihak ketiga.
          </p>
        </section>

        <section className="space-y-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
          <h2 className="text-sm font-bold text-slate-800 sm:text-base">
            4. Penghapusan Data &amp; Kontak Pengembang
          </h2>
          <p>
            Pengguna dapat menghapus catatan melalui fitur yang tersedia di aplikasi atau mengajukan
            permintaan penghapusan akun maupun data melalui kontak resmi di bawah ini:
          </p>
          <div className="rounded-2xl bg-rose-50/70 p-4 text-xs text-slate-700 ring-1 ring-rose-100">
            <p>
              <strong>Pengembang:</strong> Muhammad Zacky Dendra Putra
            </p>
            <p className="mt-1">
              <strong>Email Kontak:</strong>{' '}
              <a
                href="mailto:dendrazacky@gmail.com"
                className="font-semibold text-[#B85D7A] underline"
              >
                dendrazacky@gmail.com
              </a>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}