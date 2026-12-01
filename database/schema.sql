-- Aktifkan ekstensi UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Tabel Users
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password TEXT NOT NULL,
    daily_water_target INT DEFAULT 2000,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Pastikan kolom password ada jika tabel users sudah terlanjur dibuat
ALTER TABLE IF EXISTS users
ADD COLUMN IF NOT EXISTS password TEXT;

-- 2. Tabel Water Logs (Water Tracker)
CREATE TABLE IF NOT EXISTS water_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    amount_ml INT NOT NULL,
    logged_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabel Urinary Logs (Urinary Tracker)
CREATE TABLE IF NOT EXISTS urinary_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    log_time VARCHAR(10) NOT NULL,
    log_date DATE DEFAULT CURRENT_DATE,
    pain_during_urination BOOLEAN DEFAULT FALSE,
    incomplete_emptying BOOLEAN DEFAULT FALSE,
    cloudy_or_bloody BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Tabel Women's Health Logs (Kesehatan Wanita - Keputihan)
CREATE TABLE IF NOT EXISTS womens_health_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    color VARCHAR(50) NOT NULL,
    texture VARCHAR(50) NOT NULL,
    amount VARCHAR(50) NOT NULL,
    odor VARCHAR(50) NOT NULL,
    has_itching BOOLEAN DEFAULT FALSE,
    has_irritation BOOLEAN DEFAULT FALSE,
    has_pain BOOLEAN DEFAULT FALSE,
    logged_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Tabel Medications (Pengingat Obat)
CREATE TABLE IF NOT EXISTS medications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    medicine_name VARCHAR(150) NOT NULL,
    dosage VARCHAR(50) NOT NULL,
    frequency VARCHAR(50) NOT NULL,
    reminder_time VARCHAR(10) NOT NULL,
    repeat_interval VARCHAR(50) DEFAULT 'Setiap hari',
    end_date DATE NOT NULL,
    is_taken_today BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Tabel Health Educations (Edukasi Kesehatan)
CREATE TABLE IF NOT EXISTS health_educations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    subtitle VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    icon_type VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Seed Data Awal
INSERT INTO users (id, name, email, password, daily_water_target) 
VALUES ('11111111-1111-1111-1111-111111111111', 'Femora Friend', 'friend@femoracare.id', 'placeholder_password', 2000)
ON CONFLICT (id) DO NOTHING;

INSERT INTO health_educations (category, title, subtitle, content, icon_type) VALUES
('ISK', 'Mengenal ISK', 'Apa itu ISK? Kenali penyebab dan gejalanya lebih dalam.', 'Infeksi Saluran Kemih (ISK) terjadi ketika bakteri masuk ke saluran kemih dan berkembang biak di kandung kemih. Gejala umumnya meliputi nyeri saat buang air kecil, anyang-anyangan, dan urine keruh.', 'kidney'),
('Pencegahan', 'Pencegahan', 'Tips menjaga kesehatan saluran kemih sehari-hari.', 'Perbanyak minum air putih minimal 2000 ml sehari, jangan menahan buang air kecil, serta bersihkan area kewanitaan dari arah depan ke belakang.', 'shield'),
('ISK', 'Penggunaan Antibiotik yang Tepat', 'Ikuti aturan pakai antibiotik sesuai resep dokter.', 'Habiskan seluruh antibiotik yang diresepkan dokter meskipun gejala sudah membaik untuk mencegah resistensi bakteri.', 'pill');