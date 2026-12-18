---
title: Jadikan PC gaming Anda pekerja AI gratis untuk Alex
description: Ollama dan LM Studio menjalankan model AI gratis di komputer Anda. Cara memasangnya di PC gaming untuk Alex, di PC itu atau lewat jaringan rumah.
date: 2026-12-15
author: Quanhex
tags:
  - privasi
translationKey: gaming-pc-ai-worker
translatedFrom:
  language: en
  hash: d27174a2ebfa8dd5
draft: false
---

Alex memerlukan model AI untuk menyesuaikan CV Anda dan menulis surat lamaran Anda. Anda bisa memakai model gratis OpenRouter dengan batas harian, atau menjalankan model sendiri. Jika Anda punya PC gaming, Anda sudah memiliki bagian terpenting: kartu grafis yang dibuat untuk melakukan perhitungan dalam jumlah sangat besar sekaligus, persis seperti yang dibutuhkan model AI.

Dua program gratis, Ollama dan LM Studio, mengubah PC itu menjadi server model. Alex bisa berkomunikasi dengan keduanya. Tidak ada biaya per penggunaan, tidak ada batas harian, dan saat Alex berjalan di komputer yang sama, tidak ada yang Anda tulis keluar dari komputer itu. Tulisan ini memandu pengaturannya, pertama dengan Alex di PC gaming itu sendiri, lalu dengan Alex di laptop Anda dan PC gaming yang mengerjakan tugas AI dari seberang ruangan.

## Mengapa PC gaming cocok

Model AI adalah file besar berisi angka. Untuk menulis satu kalimat, model membaca angka-angka itu berulang kali, dan memori kartu grafis itu sendiri adalah tempat proses ini paling cepat. Model yang muat di memori kartu grafis Anda berjalan cepat; model yang tidak muat akan meluber ke memori utama komputer Anda dan menjadi jauh lebih lambat.

Itulah pertimbangan yang perlu diingat: model yang lebih besar biasanya menulis lebih baik dan berjalan lebih lambat, serta membutuhkan lebih banyak memori. Kedua program menampilkan ukuran unduhan setiap model, dan Alex menyarankan model yang cocok untuk komputer Anda. Model kecil adalah cara yang baik untuk memulai, tetapi membuat lebih banyak kesalahan. Pemeriksaan Alex menangkap banyak di antaranya, seperti nama atau angka yang tidak ada di CV Anda, dan mengembalikan hasilnya untuk dikerjakan ulang, jadi model yang lebih kuat menghemat waktu Anda.

## Langkah 1: Instal Ollama atau LM Studio

Anda hanya perlu salah satunya. Keduanya gratis.

- **[Ollama](https://ollama.com/download)** berjalan di latar belakang tanpa jendela sendiri. Ini pilihan paling sederhana jika Anda hanya ingin Alex berfungsi: Alex bisa mengunduh model ke dalamnya untuk Anda.
- **[LM Studio](https://lmstudio.ai)** adalah aplikasi dengan jendela, tempat Anda bisa menjelajahi model, mencobanya dalam obrolan, dan melihat seberapa cepat model itu berjalan. Ini pilihan yang baik jika Anda suka membandingkan model sendiri.

Instal yang Anda sukai untuk Windows, macOS, atau Linux, lalu buka sekali.

## Langkah 2: Dapatkan model

**Dengan Ollama,** biarkan Alex yang melakukannya. Di Alex, buka Pengaturan, lalu **Model di komputer Anda**, dan pilih **Gunakan model di komputer saya**. Alex menemukan Ollama, mencantumkan model yang cocok untuk komputer Anda di bawah **Unduh model**, dan menampilkan ukuran setiap unduhan sebelum apa pun dimulai. Pilih satu dan tunggu sampai selesai.

**Dengan LM Studio,** unduh model melalui pencarian LM Studio sendiri, lalu muat model itu. Alex mencantumkan model yang dimiliki LM Studio.

Mana pun yang Anda pakai, gunakan **Uji** di samping model di Alex. Pengujian ini memeriksa kemampuan model, seperti memberi jawaban dalam format persis yang dibutuhkan Alex, dan Alex memakai hasilnya untuk memutuskan tugas mana yang bisa dikerjakan model itu.

## Langkah 3: Biarkan Alex memakainya

Jika Alex ada di PC gaming, Anda hampir selesai. Alex mencari Ollama dan LM Studio di alamat biasanya pada komputer yang sama dan menawarkan untuk memakai yang sedang berjalan. Lalu buka **Model AI** di Pengaturan: model yang berjalan di sana ditandai “Di komputer Anda, gratis dan privat”, dan Anda bisa memilih satu model untuk setiap tugas, atau membiarkan Alex memilih.

LM Studio memerlukan satu langkah tambahan: server lokalnya harus berjalan. Aktifkan di pengaturan developer LM Studio, seperti dijelaskan dalam [panduan server LM Studio](https://lmstudio.ai/docs/developer/core/server).

## Memakai PC gaming dari laptop Anda

Mungkin Anda lebih suka melamar dari laptop sambil duduk di sofa, sementara PC gaming mengerjakan bagian yang berat. Alex bisa memakai server model di komputer lain dalam jaringan rumah Anda.

1. **Izinkan server menerima koneksi dari jaringan Anda.** Secara bawaan, kedua program hanya menjawab komputer tempat program itu berjalan. Di LM Studio, aktifkan **Serve on Local Network** di pengaturan server. Untuk Ollama, atur setelan `OLLAMA_HOST` ke `0.0.0.0`, seperti dijelaskan [FAQ Ollama](https://docs.ollama.com/faq) untuk Windows, macOS, dan Linux, lalu mulai ulang Ollama. Firewall sistem Anda mungkin menanyakan apakah ini diizinkan; izinkan hanya untuk jaringan rumah pribadi Anda.
2. **Temukan alamat PC gaming** di jaringan Anda. Biasanya terlihat seperti `192.168.1.20`.
3. **Hubungkan Alex di laptop.** Di Pengaturan, **Model di komputer Anda**, pilih programnya, lalu masukkan alamat dengan port program itu: `http://192.168.1.20:11434` untuk Ollama, atau `http://192.168.1.20:1234` untuk LM Studio. Pilih **Hubungkan**.

Biarkan PC gaming tetap menyala dan tidak tidur selama Alex bekerja. Jika PC masuk mode tidur, Alex memberi tahu bahwa program tidak menjawab dan menunggu; bangunkan PC, buka programnya jika perlu, lalu lanjutkan.

## Apa yang tetap privat

Saat Alex dan model berjalan di komputer yang sama, CV Anda dan lowongan pekerjaan tidak pernah keluar dari komputer itu. Hanya pengaturan itulah yang disebut privat oleh Alex.

Saat model berjalan di komputer lain, Alex mengatakannya dengan jelas: “Ini adalah komputer lain di jaringan Anda. CV Anda dan deskripsi pekerjaan akan dikirim ke komputer tersebut.” Di jaringan rumah Anda sendiri, komputer itu milik Anda, tetapi koneksinya tidak dienkripsi, jadi pakai hanya di jaringan yang Anda percayai, jangan pernah di Wi-Fi publik. Alex tidak pernah mengirim CV lewat internet ke alamat tanpa `https://`.

Mana pun pilihannya, detail kontak, alamat, dan jawaban kesempatan kerja yang setara dari Data Anda diganti dengan penanda sebelum model mana pun melihat permintaan, dan Alex mengisi nilai aslinya di komputer tempat Alex berjalan.

Satu hal yang perlu diperhatikan dengan Ollama: Ollama juga menawarkan model cloud, yang berjalan di server Ollama, bukan di PC Anda. Alex menandainya “Berjalan di internet, melalui program di komputer Anda”, sehingga Anda bisa membedakannya. Jika privasi adalah alasan Anda menyiapkan PC gaming, pilih model tanpa label itu.

## Coba sekarang

PC gaming yang menganggur di antara pertandingan bisa menulis surat lamaran Anda berikutnya secara gratis. [Unduh Alex](/download), instal Ollama atau LM Studio, dan cobalah. Untuk melihat persis apa yang dikirim Alex dan ke mana, baca [halaman privasi sejak rancangan](/privacy-by-design).
