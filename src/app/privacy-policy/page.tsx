import Link from 'next/link';

export const metadata = {
  title: 'Kebijakan Privasi | Vylora Care',
  description: 'Kebijakan privasi penggunaan aplikasi Vylora Care',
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
          Terakhir diperbarui: Desember 2026
        </p>

        <section className="mt-6 space-y-3 text-sm leading-relaxed text-slate-700">
          <h2 className="text-lg font-semibold text-slate-900">
            1. Informasi yang Kami Kumpulkan
          </h2>
          <p>
            Vylora Care membantu pengguna mengelola jadwal pengingat obat serta
            mencatat aktivitas kesehatan harian seperti asupan air minum, log
            urin, dan catatan kesehatan wanita. Data yang dimasukkan ke dalam
            aplikasi digunakan untuk menampilkan jadwal, riwayat, dan pengingat
            sesuai kebutuhan pengguna.
          </p>
        </section>

        <section className="mt-6 space-y-3 text-sm leading-relaxed text-slate-700">
          <h2 className="text-lg font-semibold text-slate-900">
            2. Penggunaan Data &amp; Alarm Pengingat
          </h2>
          <p>
            Jadwal waktu minum obat dan status konsumsi digunakan untuk memicu
            notifikasi atau alarm pengingat pada perangkat pengguna. Kami tidak
            menjual data pribadi maupun catatan kesehatan pengguna kepada pihak
            ketiga untuk tujuan iklan.
          </p>
        </section>

        <section className="mt-6 space-y-3 text-sm leading-relaxed text-slate-700">
          <h2 className="text-lg font-semibold text-slate-900">
            3. Penyimpanan &amp; Keamanan Data
          </h2>
          <p>
            Data aplikasi disimpan pada layanan basis data terkelola dengan
            koneksi terenkripsi. Pengguna dapat mengelola atau menghapus data
            jadwal dan catatan yang tersimpan di dalam aplikasi.
          </p>
        </section>

        <section className="mt-6 space-y-3 text-sm leading-relaxed text-slate-700">
          <h2 className="text-lg font-semibold text-slate-900">
            4. Catatan Kesehatan
          </h2>
          <p>
            Informasi di dalam Vylora Care bersifat pendukung pencatatan dan
            pengingat harian, serta tidak menggantikan diagnosis atau saran
            medis langsung dari dokter maupun tenaga kesehatan profesional.
          </p>
        </section>
      </article>
    </main>
  );
}