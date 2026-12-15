# TASK: ROMANTIC ANIMATION & UI EXPERIENCE ENHANCEMENT

Saya ingin kamu melakukan peningkatan besar pada project ini.

**Tujuan utama:**

Website ini merupakan hadiah ulang tahun untuk pacar saya. Saya ingin mengubah tampilannya dari website yang terasa statis dan kaku menjadi website yang romantis, dreamy, elegant, emotional, interactive, dan memiliki animasi yang smooth.

PENTING: Jangan hanya memberikan rekomendasi, dokumentasi, atau contoh kode. Kamu harus langsung membaca source code dan mengimplementasikan seluruh perubahan ke dalam project yang sudah ada.

## 1. ANALYZE EXISTING PROJECT

Sebelum melakukan perubahan:

- Baca seluruh struktur project.
- Identifikasi framework, library, CSS architecture, JavaScript structure, dan entry point.
- Identifikasi seluruh halaman dan komponen yang sudah tersedia.
- Periksa bagian mana yang masih statis dan membutuhkan animasi.
- Pertahankan seluruh fitur, konten, gambar, teks, dan fungsi yang sudah berjalan.
- Jangan menghapus atau mengganti konten tanpa alasan teknis.

Jangan membuat project baru. Kerjakan langsung pada project existing.

## 2. DESIGN DIRECTION

Gunakan konsep visual:

- Romantic dreamy atmosphere.
- Soft pink, blush pink, lavender, cream, dan warm white.
- Elegant typography.
- Soft shadows dan subtle glow.
- Glassmorphism jika relevan.
- Smooth transitions.
- Floating decorative elements.
- Emotional storytelling experience.

Hindari desain yang terlalu ramai, norak, atau terlihat seperti template website biasa.

## 3. REQUIRED ANIMATIONS

Implementasikan animasi berikut sesuai struktur halaman yang tersedia:

### A. Background Animation
- Floating hearts dengan posisi, ukuran, dan kecepatan bervariasi.
- Floating sparkles dan glowing particles.
- Soft gradient background animation.
- Subtle ambient lighting.
- Animasi harus berjalan secara smooth dan tidak mengganggu pembacaan konten.

### B. Page Entrance Animation
- Setiap section memiliki entrance animation.
- Gunakan fade-in, slide-up, scale-in, dan blur-to-clear.
- Implementasikan staggered animation agar elemen muncul secara berurutan.
- Gunakan IntersectionObserver untuk animasi ketika section memasuki viewport.

### C. Romantic Interactive Elements
- Button memiliki hover dan click animation.
- Heart elements memiliki floating atau pulse animation.
- Card memiliki subtle hover lift.
- Interactive elements memiliki micro-interactions.
- Tambahkan efek sparkle pada interaksi tertentu.

### D. Love Letter Animation
Jika terdapat bagian surat atau ucapan:
- Buat animasi amplop terbuka jika sesuai dengan struktur halaman.
- Surat muncul dengan transisi yang lembut.
- Teks ucapan dapat ditampilkan menggunakan typing animation atau sequential reveal.
- Jangan mengubah isi pesan asli.

### E. Photo / Memory Animation
Jika terdapat galeri foto:
- Gunakan staggered reveal.
- Tambahkan efek polaroid atau scrapbook jika cocok.
- Gunakan subtle rotation dan hover interaction.
- Jangan mengubah rasio atau kualitas foto.

### F. Birthday Celebration
Jika terdapat bagian perayaan:
- Tambahkan confetti animation.
- Glowing birthday effects.
- Animated candles atau birthday cake jika relevan.
- Tambahkan celebratory interaction yang terasa spesial.

## 4. TECHNICAL REQUIREMENTS

- Gunakan teknologi yang sudah tersedia dalam project.
- Prioritaskan CSS animations dan transitions untuk animasi sederhana.
- Gunakan JavaScript untuk animasi interaktif.
- Jika project menggunakan framework, ikuti arsitektur framework tersebut.
- Hindari menambahkan dependency yang tidak diperlukan.
- Gunakan transform dan opacity untuk animasi yang performant.
- Hindari animasi yang menyebabkan layout shifting.
- Gunakan IntersectionObserver secara efisien.
- Implementasikan cleanup event listener dan observer.
- Gunakan prefers-reduced-motion untuk accessibility.
- Pastikan animasi tidak menyebabkan memory leak.
- Optimalkan performa untuk perangkat mobile.

## 5. RESPONSIVE EXPERIENCE

Pastikan seluruh animasi berjalan baik pada:
- Desktop.
- Laptop.
- Tablet.
- Smartphone.

Pada perangkat mobile, kurangi jumlah floating particles jika diperlukan agar tetap smooth.

## 6. IMPLEMENTATION RULES

WAJIB:

1. Jangan hanya memberikan kode di chat.
2. Jangan berhenti setelah melakukan analisis.
3. Langsung implementasikan perubahan pada file project.
4. Jangan membuat ulang website dari nol.
5. Jangan merusak fitur yang sudah ada.
6. Jangan menggunakan animasi berlebihan pada semua elemen.
7. Pastikan setiap animasi memiliki tujuan visual yang jelas.
8. Pertahankan konsistensi desain seluruh halaman.

Jika diperlukan, buat reusable animation utilities atau komponen animasi agar kode tetap clean dan maintainable.

## 7. FINAL QUALITY CHECK

Setelah implementasi:

- Periksa seluruh halaman.
- Pastikan semua animasi berjalan.
- Periksa console errors.
- Periksa JavaScript errors.
