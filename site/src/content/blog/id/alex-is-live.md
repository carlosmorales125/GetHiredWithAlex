---
title: 'Alex resmi rilis: gratis, sumber terbuka, dan privat'
description: Alex, aplikasi desktop gratis yang menyesuaikan CV dan surat lamaran Anda dengan AI, kini hadir untuk Windows, macOS, dan Linux. Ini fungsi dan isinya.
date: 2026-12-14
author: Quanhex
tags:
  - privasi
  - CV
translationKey: alex-is-live
translatedFrom:
  language: en
  hash: 5b2c458f09ddafcf
draft: false
---

Melamar kerja berarti banyak mengetik ulang. Setiap lowongan menginginkan CV yang bentuknya sedikit berbeda, surat lamaran yang ditulis untuk perusahaan itu, dan formulir yang menanyakan alamat Anda untuk kesepuluh kalinya minggu ini. Alat AI bisa membantu, tetapi kebanyakan meminta akun, biaya bulanan, dan salinan seluruh riwayat kerja Anda di server mereka.

Alex adalah jawaban kami untuk itu. Alex adalah aplikasi desktop untuk Windows, macOS, dan Linux yang menyesuaikan CV dan surat lamaran Anda dengan setiap pekerjaan menggunakan AI, dan dapat mengisi formulir lamaran untuk Anda di browser sungguhan, lalu berhenti sebelum mengirim apa pun. Mulai hari ini, semua orang bisa mengunduhnya. Tulisan ini menjelaskan apa yang dilakukan Alex, mengapa Alex gratis, bagaimana Alex menyimpan data Anda di komputer Anda, dan dengan apa Alex dibuat.

## Apa yang dilakukan Alex

- **Membaca lowongan.** Tempel tautan atau teks lowongan, dan Alex mengambil jabatan, perusahaan, dan apa yang diminta pekerjaan itu.
- **Memeriksa kecocokan terlebih dahulu.** Sebelum menulis apa pun, Alex membandingkan persyaratan yang tercantum di lowongan dengan CV Anda. Jika ada persyaratan wajib yang tidak terpenuhi, seperti lisensi atau gelar, Alex memberi tahu Anda dan membiarkan Anda memilih CV lain atau berhenti.
- **Menyesuaikan CV Anda dan menulis surat lamaran.** Alex menyusun ulang kalimat, mengubah urutan, dan menonjolkan apa yang sudah ada di CV Anda. Alex tidak pernah mengarang pemberi kerja, jabatan, tanggal, gelar, keterampilan, atau angka: pemeriksaan dalam kode memastikan nama dan angka yang ditulis Alex berasal dari CV Anda atau lowongan, dan mengembalikan hasilnya untuk dikerjakan ulang jika tidak.
- **Membiarkan Anda meninjau semuanya.** Anda bisa mengedit bagian mana pun, meminta penulisan ulang dengan keinginan Anda (“lebih singkat”, “lebih banyak tentang kepemimpinan”), lalu menyetujuinya. Kemudian Alex menyimpan dokumen sebagai file PDF dan Word.
- **Mengisi lamaran, jika Anda mau.** Dengan “Isikan untuk saya”, Alex membuka formulir lamaran pekerjaan itu di browser dan mengisi apa yang jawabannya sudah jelas. Alex tidak pernah mengeklik Kirim: Anda meninjau setiap nilai dan mengirim lamaran sendiri. Jika Anda lebih suka melamar secara manual, semua fitur lain tetap berfungsi tanpa bagian ini.
- **Mencatat semuanya.** Antrean mengerjakan pekerjaan yang Anda tambahkan satu per satu, dan Riwayat menampilkan setiap lamaran beserta status dan biayanya.

Alex tersedia dalam 18 bahasa, termasuk bahasa Arab dan Urdu yang ditulis dari kanan ke kiri, dengan mode terang dan gelap serta dukungan untuk pembaca layar dan penggunaan hanya dengan keyboard.

## Mengapa gratis

Tidak ada langganan, tidak ada akun, dan tidak perlu masuk. Anda mengunduh Alex dan langsung memakainya. Pekerjaan AI berjalan di salah satu dari dua tempat, dan Anda yang memilih:

- **Di komputer Anda sendiri**, dengan program gratis seperti [Ollama](https://ollama.com/download) atau [LM Studio](https://lmstudio.ai). Tidak ada biaya per penggunaan. Tulisan kami berikutnya menjelaskan bagaimana PC gaming bisa melakukan pekerjaan ini.
- **Melalui OpenRouter**, dengan kunci Anda sendiri. [OpenRouter](https://openrouter.ai) menawarkan model gratis dengan [batas harian](https://openrouter.ai/docs/api/reference/limits), dan Alex memilih model gratis kecuali Anda memilih yang lain. Jika Anda memilih model berbayar, Alex menampilkan perkiraan biayanya dari harga terkini OpenRouter saat Anda memilihnya.

Alex bersifat sumber terbuka di bawah [lisensi AGPL-3.0](https://github.com/carlosmorales125/GetHiredWithAlex/blob/main/LICENSE), dan kodenya [ada di GitHub](https://github.com/carlosmorales125/GetHiredWithAlex). Jika Alex membantu Anda dan Anda ingin memberi sesuatu kembali, sebentar lagi Anda bisa mendukung Alex dengan tip di [halaman dukungan](/support). Tip tidak akan pernah diwajibkan dan tidak membuka fitur apa pun.

## Bagaimana Alex menjaga data Anda tetap privat

CV, data, dan lamaran Anda disimpan di komputer Anda, dalam database yang dienkripsi Alex dengan kunci yang disimpan di keychain sistem Anda (di Linux, ini memerlukan keyring; tanpanya, Alex memberi tahu Anda bahwa datanya tidak dienkripsi). Tidak ada server Alex yang menyimpan data Anda.

Saat Alex meminta model AI untuk menulis, model mendapat apa yang dibutuhkan tugas itu: CV Anda dan lowongan pekerjaan. Detail kontak, alamat, dan jawaban kesempatan kerja yang setara yang disimpan di Data Anda diganti dengan penanda sebelum apa pun dikirim, lalu Alex mengembalikan nilai aslinya di komputer Anda. Detail kontak di dalam teks CV ditemukan dengan aturan, yang bisa melewatkan sebagian, jadi ada baiknya memeriksa CV Anda sebelum mulai.

Beberapa hal tidak pernah disimpan Alex sama sekali: nomor identitas resmi, tanggal lahir Anda, detail pembayaran, dan kata sandi. Saat formulir menanyakan salah satunya, Alex membiarkan kolom itu kosong dan mencantumkannya agar Anda isi sendiri.

Alex tidak memiliki telemetri dan tidak melacak. Alex hanya terhubung ke layanan AI yang Anda pilih, situs lowongan yang Anda buka, pemeriksaan pembaruan di GitHub, unduhan browser satu kali jika Anda menyetujuinya, dan, hanya jika Anda mendaftar, milis kami. [Halaman privasi sejak rancangan](/privacy-by-design) menjelaskan setiap koneksi dengan bahasa sederhana.

## Dibuat dengan apa

Bagi yang penasaran soal teknis, inilah isi Alex:

- **[Electron](https://www.electronjs.org)**, **React**, dan **TypeScript** untuk aplikasi desktop, sehingga satu basis kode berjalan di Windows, macOS, dan Linux.
- **[LangGraph.js](https://langchain-ai.github.io/langgraphjs/)** untuk pekerjaan AI. Setiap pekerjaan berjalan sebagai graf langkah yang eksplisit, yang disimpan ke disk setelah setiap langkah, sehingga Alex bisa berhenti sejenak untuk menanyakan sesuatu kepada Anda dan melanjutkannya nanti, bahkan setelah dimulai ulang.
- **SQLite**, terenkripsi, untuk data Anda dan untuk langkah-langkah yang disimpan itu.
- **[Playwright MCP](https://github.com/microsoft/playwright-mcp)** untuk mengisi formulir di browser sungguhan, di balik pemeriksaan dalam kode yang memblokir setiap klik yang bisa mengirim lamaran.
- **OpenRouter, Ollama, dan LM Studio** sebagai penyedia AI yang dapat saling menggantikan: setiap fitur berfungsi dengan salah satunya, atau campurannya.
- **Astro** untuk situs web ini, yang juga tersedia dalam 18 bahasa, disajikan oleh Cloudflare Pages. Pembaruan diunduh dari GitHub Releases.

Aturan yang penting bagi privasi Anda dan bagi kebenaran dokumen Anda ada di dalam kode, bukan di prompt: apa yang boleh dikirim ke model, apa yang boleh diketik ke formulir, dan apa yang dianggap fakta.

## Rilis pertama

Ini adalah rilis publik pertama Alex, dan jujur saja, masih ada yang belum sempurna:

- Penginstalnya belum ditandatangani, jadi Windows dan macOS menampilkan peringatan saat Anda membuka Alex pertama kali. [Halaman unduhan](/download) menjelaskan cara melewatinya.
- Pengisian formulir dibuat untuk lamaran di Amerika Serikat terlebih dahulu. Negara lain menyusul satu per satu, masing-masing dengan tulisannya sendiri di blog ini.
- Model AI kecil membuat lebih banyak kesalahan daripada model besar. Pemeriksaan Alex menangkap banyak di antaranya dan mengembalikan hasilnya untuk dikerjakan ulang, tetapi bacalah setiap dokumen sebelum Anda mengirimnya.

Jika ada yang tidak berjalan seperti yang Anda harapkan, beri tahu kami melalui [halaman dukungan](/support).

## Coba sekarang

Alex membantu Anda melamar; Alex tidak bisa menjanjikan pekerjaan. Yang bisa dilakukan Alex adalah mengambil alih pekerjaan mengetik ulang, sehingga Anda bisa memakai waktu Anda untuk lamaran yang penting. [Unduh Alex](/download) untuk Windows, macOS, atau Linux, dan baca bagaimana Alex menyimpan data Anda di komputer Anda di [halaman privasi sejak rancangan](/privacy-by-design).
