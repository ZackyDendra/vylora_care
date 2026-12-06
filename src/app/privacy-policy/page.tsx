import Link from 'next/link';

export const metadata = {
  title: 'Kebijakan Privasi | Vylora Care',
  description:
    'Kebijakan privasi serta pengelolaan data pengguna pada aplikasi Vylora Care.',
};

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 py-10 text-slate-800">
      <div className="mb-6">
        <Link
          href="/"
          className="inline-flex items-center text-sm font-medium text-teal-700 hover:underline"
        >
          &larr; Kembali ke Beranda
        </Link>
      </div>

      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Kebijakan Privasi Vylora Care
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Terakhir diperbarui: 6 Desember 2026
        </p>

        <section className="mt-6 space-y-3 text-sm leading-relaxed text-slate-700">
          <h2 className="text-lg font-semibold text-slate-900">
            1. Informasi yang Kami Kumpulkan
          </h2>
          <p>
            Vylora Care mengumpulkan informasi yang diberikan secara sukarela
            oleh pengguna saat mendaftar dan menggunakan fitur aplikasi,
            meliputi:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Informasi Akun:</strong> Nama dan alamat email yang
              digunakan untuk autentikasi dan sinkronisasi data pengguna.
            </li>
            <li>
              <strong>Catatan Kesehatan &amp; Aktivitas Harian:</strong> Jadwal
              pengingat obat, status konsumsi obat, catatan asupan air minum,
              log urin, serta catatan kesehatan wanita yang dimasukkan pengguna.
            </li>
          </ul>
        </section>

        <section className="mt-6 space-y-3 text-sm leading-relaxed text-slate-700">
          <h2 className="text-lg font-semibold text-slate-900">
            2. Penggunaan Data &amp; Notifikasi Pengingat
          </h2>
          <p>
            Data yang dikumpulkan digunakan semata-mata untuk menjalankan fungsi
            utama aplikasi, antara lain menampilkan ringkasan kesehatan harian,
            menyimpan riwayat pencatatan, serta menjadwalkan notifikasi atau
            alarm pengingat pada perangkat pengguna. Kami tidak menjual,
            menyewakan, maupun membagikan data pribadi atau catatan kesehatan
            pengguna kepada pihak ketiga untuk kepentingan periklanan.
          </p>
        </section>

        <section className="mt-6 space-y-3 text-sm leading-relaxed text-slate-700">
          <h2 className="text-lg font-semibold text-slate-900">
            3. Penyimpanan &amp; Keamanan Data
          </h2>
          <p>
            Seluruh pertukaran data antara aplikasi dan server menggunakan
            koneksi terenkripsi (HTTPS/TLS). Data pengguna disimpan pada layanan
            basis data terkelola dengan pembatasan akses sesuai akun masing-masing
            pengguna.
          </p>
        </section>

        <section className="mt-6 space-y-3 text-sm leading-relaxed text-slate-700">
          <h2 className="text-lg font-semibold text-slate-900">
            4. Pengelolaan &amp; Penghapusan Akun/Data
          </h2>
          <p>
            Pengguna dapat memperbarui atau menghapus catatan aktivitas maupun
            jadwal obat langsung dari dalam aplikasi. Apabila pengguna ingin
            mengajukan penghapusan akun beserta seluruh data yang terkait secara
            permanen, silakan kirimkan permintaan melalui email ke{' '}
            <a
              href="mailto:dendrazacky@gmail.com"
              className="font-medium text-teal-700 underline"
            >
              dendrazacky@gmail.com
            </a>{' '}
            dengan subjek <strong>Permintaan Hapus Akun Vylora Care</strong> dan
            menyertakan alamat email akun yang terdaftar. Permintaan akan
            diproses maksimal dalam 7 hari kerja.
          </p>
        </section>

        <section className="mt-6 space-y-3 text-sm leading-relaxed text-slate-700">
          <h2 className="text-lg font-semibold text-slate-900">
            5. Penafian Medis (Medical Disclaimer)
          </h2>
          <p>
            Fitur pencatatan, pengingat, serta konten edukasi kesehatan di
            dalam Vylora Care disusun untuk tujuan informasi dan dukungan
            kebiasaan sehat sehari-hari. Aplikasi ini bukan perangkat medis dan
            tidak menggantikan konsultasi, diagnosis, maupun penanganan medis
            langsung dari dokter atau tenaga kesehatan profesional.
          </p>
        </section>

        <section className="mt-6 space-y-3 text-sm leading-relaxed text-slate-700">
          <h2 className="text-lg font-semibold text-slate-900">
            6. Kontak Pengembang
          </h2>
          <p>
            Jika terdapat pertanyaan terkait kebijakan privasi atau pengelolaan
            data pada aplikasi Vylora Care, silakan hubungi pengembang melalui
            email:{' '}
            <a
              href="mailto:dendrazacky@gmail.com"
              className="font-medium text-teal-700 underline"
            >
              dendrazacky@gmail.com
            </a>
            .
          </p>
        </section>
      </article>
    </main>
  );
}