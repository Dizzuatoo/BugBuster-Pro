# BugBuster Pro
**Platform manajemen layanan pest control** — static web app, deploy ke Vercel, sync lintas perangkat via Firebase RTDB.

---

## Cara Menjalankan Lokal

**Tidak ada build step.** Cukup buka file HTML di browser.

### Opsi 1 — VS Code Live Server (direkomendasikan)
1. Install ekstensi **Live Server** di VS Code
2. Klik kanan `index.html` → *Open with Live Server*
3. Browser terbuka di `http://localhost:5500`

### Opsi 2 — Python HTTP Server
```bash
cd /path/to/bugbuster
python3 -m http.server 8080
# Buka http://localhost:8080
```

### Opsi 3 — Node.js HTTP Server
```bash
npx serve .
# Atau: npx http-server -p 8080
```

> **Catatan**: Karena app menggunakan `localStorage`, tidak bisa dibuka langsung via `file://` di beberapa browser (Chrome membatasi storage di file protocol). Selalu gunakan HTTP server lokal.

---

## Deploy ke Vercel

### Prasyarat
- Akun [Vercel](https://vercel.com) (gratis)
- Git repo (GitHub/GitLab/Bitbucket) — atau deploy via Vercel CLI

### Langkah Deploy

**Pilihan A — Via GitHub (GUI)**
1. Push folder `bugbuster/` ke GitHub
2. Login Vercel → **New Project** → import repo
3. Framework Preset: **Other**
4. Build Command: *(kosong)*
5. Output Directory: `.` (root)
6. Klik **Deploy**

Clean URL dan security header otomatis aktif via `vercel.json` yang sudah di-commit.

**Pilihan B — Via Vercel CLI**
```bash
npm i -g vercel
cd /path/to/bugbuster
vercel --prod
```

### Konfigurasi `vercel.json` (sudah ada di repo)
- Clean URL aktif (`/track` → `track.html`)
- Security headers: `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`
- `/admin/*`: `X-Robots-Tag: noindex` + `Cache-Control: no-store`

---

## Setup Firebase (Opsional — untuk Sync Lintas Perangkat)

Tanpa Firebase, app berjalan penuh di `localStorage` tanpa error. Firebase hanya diperlukan untuk sinkronisasi real-time antar device.

### Langkah
1. Buat project di [Firebase Console](https://console.firebase.google.com)
2. Aktifkan **Realtime Database** (mode Test/Locked, pilih region terdekat)
3. Di Firebase Console → Project Settings → Web → tambah app → salin config
4. Buka `js/firebase-sync.js` dan isi `FIREBASE_CONFIG`:

```js
const FIREBASE_CONFIG = {
  apiKey:            'AIzaSy...',
  authDomain:        'your-app.firebaseapp.com',
  databaseURL:       'https://your-app-default-rtdb.firebaseio.com',
  projectId:         'your-app',
  storageBucket:     'your-app.appspot.com',
  messagingSenderId: '123456789',
  appId:             '1:123456789:web:abc123',
};
```

5. Di setiap HTML page, uncomment Firebase SDK script tags:
```html
<!-- Uncomment setelah isi FIREBASE_CONFIG: -->
<script src="https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/9.23.0/firebase-database-compat.js"></script>
```

6. Deploy Firebase Rules (`firebase-rules.json`):
```bash
npm install -g firebase-tools
firebase login
firebase init database  # pilih project yang sudah dibuat
cp firebase-rules.json database.rules.json
firebase deploy --only database
```

> **Peringatan keamanan**: `firebase-rules.json` mengizinkan baca publik (tanpa auth) untuk mendukung tracking terbuka. Sebelum data customer asli masuk, tambahkan Firebase Authentication dan rules per-user. Ini disengaja sebagai trade-off prototipe — lihat caveat di `js/firebase-sync.js`.

---

## Akun Demo

| Role | Email | Password |
|---|---|---|
| **Customer** | `budi@email.com` | `budi1234` |
| **Customer** | `siti@email.com` | `siti1234` |
| **Teknisi** | `ahmad@bugbuster.com` | `Ahmad@2024` |
| **Teknisi** | `benny@bugbuster.com` | `Benny@2024` |
| **Coordinator** | `admin@bugbuster.com` | `Admin@2024` |
| **Manager** | `supervisor@bugbuster.com` | `Super@2024` |

> **Reset data demo**: Buka browser DevTools (F12) → Console → ketik `Storage.resetDemo()` → Enter.

---

## Skrip Demo End-to-End (§14 CLAUDE.md)

Urutan ini memperlihatkan seluruh lifecycle booking dari awal hingga selesai.

**Step 1 — Customer booking**
1. `index.html` → klik **Masuk** → login sebagai `budi@email.com` / `budi1234`
2. Pilih layanan *Termite Treatment* → Booking Sekarang
3. Isi form: properti rumah, luas 90 m², infestasi sedang, tanggal seminggu ke depan, slot Pagi
4. `checkout.html`: nomor kartu `4242 4242 4242 4242`, expiry masa depan, CVV `123` → Bayar
5. Catat Booking ID yang terbit (cth: `BK-2026-0004-5`)

**Step 2 — Coordinator konfirmasi**
1. Logout → login sebagai `admin@bugbuster.com` / `Admin@2024`
2. Admin → Booking Management → temukan booking baru → **Konfirmasi**
3. Admin → Penjadwalan → Assign Teknisi → pilih Ahmad Fauzi → Assign
4. *(Demo T4)*: coba assign Ahmad ke slot yang sama pada booking lain → diblokir

**Step 3 — Teknisi lapangan**
1. Logout → login sebagai `ahmad@bugbuster.com` / `Ahmad@2024`
2. Tugas Saya → klik assignment baru → **Mulai Perjalanan** → **Tiba di Lokasi**
3. Selesaikan & Buat Laporan → isi hama, bahan kimia (pre-filled dari BOM) → Submit
4. Status booking berubah ke COMPLETED; inventory berkurang otomatis

**Step 4 — Manager analytics + follow-up**
1. Logout → login sebagai `supervisor@bugbuster.com` / `Super@2024`
2. Admin → Inventory: konfirmasi stok bahan kimia berkurang
3. Admin → Laporan Layanan → booking tadi → klik **Follow-Up Booking** (hanya saat COMPLETED)
4. Admin → Analytics: lihat KPI ter-update → Export CSV

**Step 5 — Customer ulasan**
1. Logout → login sebagai `budi@email.com`
2. Riwayat Booking → booking COMPLETED → **Lihat Laporan** → **Lihat Invoice**
3. Beri Ulasan → rating 5 bintang → Submit
4. Booking berubah ke CLOSED; ulasan muncul di `feedback-all.html`

**Step 6 (opsional) — Demo access control (T7)**
1. Login sebagai Coordinator → coba batalkan booking berstatus ASSIGNED → ditolak
2. Login sebagai Manager → batalkan booking yang sama → berhasil

---

## Struktur File

```
bugbuster/
├── index.html              Landing page
├── login.html              Login customer/teknisi
├── services.html           Katalog layanan
├── book.html               Form booking
├── checkout.html           Konfirmasi + simulasi pembayaran (Luhn)
├── track.html              Tracking real-time + feedback
├── my-bookings.html        Riwayat booking customer
├── invoice.html            Invoice per booking
├── feedback-all.html       Semua ulasan + ringkasan rating
├── technician/
│   ├── assignments.html    Daftar penugasan teknisi
│   └── report-form.html    Form laporan layanan
├── admin/
│   ├── login.html          Login Command Center
│   └── index.html          Admin console (8 view, role-aware)
├── css/
│   ├── tokens.css          CSS custom properties (warna, font, shadow)
│   ├── style.css           Tema customer/teknisi (terang)
│   └── admin.css           Tema admin (gelap "Command Center")
├── js/
│   ├── data.js             Seed: layanan, teknisi, inventory, BOM, customer, booking awal
│   ├── storage.js          Stable method surface: semua business logic + state
│   ├── firebase-sync.js    RTDB sync opsional (no-op jika config kosong)
│   ├── validation.js       Validation engine (K&K Ch.15 named tests)
│   ├── main.js             Interaksi customer
│   ├── technician.js       Interaksi teknisi
│   └── admin.js            Admin console (8 view, role-aware)
├── vercel.json             Clean URL + security headers
├── firebase-rules.json     Security rules RTDB
├── SCOPE.md                Model data, ERD, 3NF, integrity constraints
├── TESTING.md              Quality approach, test plan, test cases T1–T8
└── README.md               File ini
```

---

## Teknologi

| Tool | Versi | Catatan |
|---|---|---|
| HTML / CSS / JS | ES6+ vanilla | Tidak ada framework, tidak ada build step |
| localStorage | Native browser | Source of truth; selalu aktif |
| Firebase RTDB | 9.x (compat) | Opsional; no-op jika config kosong |
| Vercel | — | Zero-config, Framework Preset: Other |
| Google Fonts | CDN | Plus Jakarta Sans · Inter · JetBrains Mono |
