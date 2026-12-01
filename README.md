# Femora Care - Fullstack Mobile App (Next.js + PostgreSQL + DBeaver + Capacitor)

## Cara Menjalankan Proyek

1. **Setup Database di DBeaver:**
   - Buat database baru bernama `femora_care` di PostgreSQL Anda via DBeaver.
   - Buka SQL Editor pada database `femora_care`, lalu jalankan seluruh isi file `database/schema.sql`.

2. **Konfigurasi Environment:**
   - Salin `.env.example` menjadi `.env`:
     ```bash
     cp .env.example .env
     ```
   - Sesuaikan username, password, dan port PostgreSQL Anda di `.env`.

3. **Instalasi & Jalankan Server:**
   ```bash
   npm install
   npx prisma generate
   npm run dev
   ```
   Buka `http://localhost:3000` di browser.

4. **Build Android App (.aab) untuk Google Play Store:**
   ```bash
   npx cap add android
   npx cap open android
   ```
   Di Android Studio, pilih **Build > Generate Signed Bundle / APK > Android App Bundle (.aab)**.
