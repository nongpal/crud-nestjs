# NestJS Task Management API (CRUD with JWT Authentication)

Sebuah aplikasi backend RESTful API berbasis **NestJS** dan **TypeScript** yang mengimplementasikan sistem manajemen tugas (Todo) dengan fitur otentikasi keamanan JWT Token dan penyimpana database relasional SQL menggunakan **SQLite**.

Proyek ini dibangun dengan menerapkan **Modular Architecture** untuk memastikan kode bersifat scalable, terisolasi dengan baik, dan mematuhi prinsip SOLID.

## Fitur-fitur Utama

- **User Authentication (JWT):** Registrasi pengguna baru dengan pengamanan enkripsi password menggunakan `bcrypt` (hashing) dan sistem login yang menghasilkan JWT Token.
- **Relational CRUD Operations:** Operasi CRUD Data `Todo` (*One-to-Many*) dengan entitas `User` sebagai pemiliknya.
- **Data Protection & Guard:** Penguncian endpoint API menggunakan `JwtAuthGuard` (Passport JWT) sehingga data tidak dapat diakses tanpa token yang valid.
- **Ownership Verification:** Proteksi level database (*IDOR Protection*) untuk memastikan pengguna tidak dapat memanipulasi, melihat, atau menghapus data milik pengguna lain.
- **Automated End-to-End (E2E) Testing:** Pengujian robot otomatis menyeluruh untuk skenario registrasi, login, penolakan token (401), kesuksesan token (200), hingga pengujian *ownership check*.

## Langkah-langkah Instalasi dan Menjalankan Aplikasi

### 1. Clone Repositori dan Pasang Dependensi
Pastikan Node.js sudah terpasang di komputermu, kemudian jalankan perintah:
```bash
npm install
```

### 2. Jalankan Server Pengembangan
File database bernama `database.sqlite` akan otomatis terbuat dan berada di root direktori proyek:
```bash
npm run start:dev
```

server akan berjalan secara lokal di alamat `http://localhost:3000`

### 3. Pengujian (E2E testing)
Untuk memastikan ketahanan dari aplikasi ini:
```bash
npm run test:e2e
```

## Demonstrasi Pengujian API via Terminal (cURL)

Pengujian fungsionalitas API dalam proyek ini didemonstrasikan menggunakan cURL melalui terminal demi efisiensi tanpa overhead aplikasi GUI.

### 1. Registrasi Pengguna Baru (POST)
```bash
curl -X POST localhost:3000/users/register \
     -H "Content-Type: application/json" \
     -d '{"username":"nongpal","password":"secretpassword"}'
```

### 2. Login Pengguna dan Mendapatkan Token (POST)
```bash
curl -X POST localhost:3000/auth/login \
     -H "Content-Type: application/json" \
     -d '{"username":"nongpal","password":"secretpassword"}'
```

Untuk menyimpann token pengguna:
```bash
TOKEN=$(curl -s -X POST localhost:3000/auth/login \
     -H "Content-Type: application/json" \
     -d '{"username":"nongpal","password":"secretpassword"}' | jq -r '.access_token')
```

### 3. Membuat Todo Baru (POST - Dilindungi Token)
```bash
curl -X POST localhost:3000/todos \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer $TOKEN" \
     -d '{"title":"Menyelesaikan tantangan backend NestJS"}'
```

### 4. Mengambil Semua Daftar Tugas Milik User (GET - Dilindungi Token)
```bash
curl -X GET localhost:3000/todos \
     -H "Authorization: Bearer $TOKEN"
```
