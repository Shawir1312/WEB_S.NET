# S.NET Website

Landing page resmi untuk **S.NET**, layanan penyedia internet (ISP) yang menawarkan koneksi super cepat, stabil, dan tanpa batas untuk rumah dan bisnis.

## Fitur Utama

- **Desain Modern & Responsif**: Tampilan menarik dan menyesuaikan dengan berbagai ukuran layar (mobile, tablet, desktop).
- **Informasi Layanan**: Menampilkan keunggulan, paket internet, dan informasi kontak S.NET.
- **Integrasi Portal**: Menyediakan akses cepat ke Portal Pelanggan dan Login Admin (Radius).

## Teknologi yang Digunakan

- HTML5
- CSS3 (Vanilla CSS dengan custom properties/variables)
- JavaScript (Vanilla JS untuk interaktivitas)
- Font Outfit & Inter (disimpan lokal di `assets/fonts/`)
- Bootstrap Icons (disimpan lokal di `assets/vendor/bootstrap-icons/`)

Semua aset dimuat dari folder lokal, tanpa CDN, sehingga website tetap tampil lengkap walau dibuka offline.

## Struktur Direktori

```text
.
├── assets/
│   ├── fonts/      # Font lokal (Outfit, Inter)
│   ├── images/     # Logo & gambar latar
│   └── vendor/     # Bootstrap Icons lokal
├── css/            # Folder untuk stylesheet (style.css)
├── js/             # Folder untuk script interaktif (app.js)
├── index.html      # Halaman utama (Landing Page)
└── README.md       # Dokumentasi proyek
```

## Cara Menjalankan

Proyek ini adalah website statis. Anda cukup membuka file `index.html` di browser web apa pun (seperti Chrome, Firefox, atau Safari) untuk melihatnya, atau letakkan di dalam root direktori web server (seperti Nginx, Apache, dll).

Untuk menjalankan di komputer lokal dengan server sederhana:

```bash
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000`.

## Owner

**Mushawir Odegoa** — Founder & Owner S.NET

## Kontak

- WhatsApp: +62 823 2145 1749
- Email: admin@snetwifi.com
- Lokasi: Desa Lusuo,Pulau Morotai, Maluku Utara

---
&copy; 2026 PT Network Inovation Solutions. Hak Cipta Dilindungi.
