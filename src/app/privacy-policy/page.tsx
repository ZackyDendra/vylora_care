import Link from 'next/link';

export const metadata = {
  title: 'Kebijakan Privasi - Vylora Care',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="p-6 text-slate-700 space-y-4">
      <div className="pt-2">
        <span className="text-[11px] font-bold tracking-wider uppercase text-[#B85D7A]">
          VYLORA CARE
        </span>
        <h1 className="text-xl font-bold text-slate-800 mt-1">
          Kebijakan Privasi & Penghapusan Akun
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Berlaku untuk aplikasi Vylora Care
        </p>
      </div>

      <section className="bg-white/80 rounded-2xl p-4 shadow-sm space-y-2 text-xs leading-relaxed">
        <h2 className="font-semibold text-sm text-slate-800">
          1. Data yang Dikumpulkan
        </h2>
        <p>
          Vylora Care menyimpan data akun (nama lengkap, alamat email) serta
          catatan kesehatan harian yang Anda masukkan secara sukarela, seperti
          target &amp; log minum air, jadwal pengingat obat, dan catatan
          kesehatan pribadi.
        </p>
      </section>

      <section className="bg-white/80 rounded-2xl p-4 shadow-sm space-y-2 text-xs leading-relaxed">
        <h2 className="font-semibold text-sm text-slate-800">
          2. Penggunaan &amp; Keamanan Data
        </h2>
        <p>
          Data hanya digunakan untuk menjalankan fitur pengingat dan
          pemantauan kesehatan di dalam aplikasi. Kami tidak menjual atau
          membagikan data pribadi pengguna kepada pihak ketiga untuk tujuan
          iklan.
        </p>
      </section>

      <section className="bg-white/80 rounded-2xl p-4 shadow-sm space-y-2 text-xs leading-relaxed">
        <h2 className="font-semibold text-sm text-slate-800">
          3. Permintaan Penghapusan Akun &amp; Data
        </h2>
        <p>
          Pengguna dapat meminta penghapusan akun beserta seluruh riwayat data
          kesehatan kapan saja melalui menu Profil di dalam aplikasi atau
          dengan menghubungi tim pengembang melalui email{' '}
          <span className="font-semibold text-[#B85D7A]">
            dendrazacky@gmail.com
          </span>
          . Data akan dihapus permanen maksimal dalam 7 hari kerja.
        </p>
      </section>

      <div className="pt-2 text-center">
        <Link
          href="/login"
          className="text-xs font-semibold text-[#B85D7A] underline"
        >
          Kembali ke Halaman Masuk
        </Link>
      </div>
    </div>
  );
}