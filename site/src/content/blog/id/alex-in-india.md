---
title: Alex kini bisa dipakai untuk lamaran kerja di India
description: 'Alex kini mengisi formulir kerja India: kode PIN, negara bagian, nomor +91, masa pemberitahuan. Aadhaar, PAN, kategori, dan tanggal lahir tetap pada Anda.'
date: 2026-12-16
author: Quanhex
tags:
  - privasi
  - CV
translationKey: alex-in-india
translatedFrom:
  language: en
  hash: 53e5decf2025c7bc
draft: false
---

Sampai sekarang, data pribadi dan pengisian formulir di Alex dibuat untuk lamaran kerja di Amerika Serikat. Alex sudah bisa menulis CV dan surat lamaran Anda dalam bahasa Hindi, Marathi, Telugu, Bengali, Urdu, atau Inggris, tetapi formulir lamaran India adalah cerita lain. Formulir itu meminta kode PIN, bukan kode ZIP, dan negara bagian dari daftar milik India sendiri. Formulir itu mungkin menanyakan masa pemberitahuan (notice period) dan CTC Anda. Dan sering kali menanyakan hal yang tidak pernah ditanyakan formulir AS: nomor Aadhaar, PAN, kategori reservasi, dan nama ayah Anda.

Rilis ini mengubah hal itu. Alex kini memahami susunan formulir kerja India, mengisi apa yang bisa Alex isi dari data Anda, dan sengaja menyerahkan sisanya kembali kepada Anda. Tulisan ini menjelaskan apa yang sudah berfungsi, apa yang Alex serahkan kepada Anda dan alasannya, serta bagaimana Anda bisa membantu kami membuatnya tepat.

## Apa yang berfungsi untuk lamaran di India

**Data Anda, dalam bentuk India.** Di Pengaturan, atau saat penyiapan pertama, Anda bisa memilih India sebagai negara tempat tinggal Anda. Data Anda lalu menanyakan alamat Anda seperti formulir India: alamat, kota, kode PIN, dan negara bagian. Alex juga memeriksa nomor telepon berdasarkan rencana penomoran India dan memberi tahu Anda jika sebuah nomor tidak terlihat seperti nomor India.

**Alex tahu kapan sebuah pekerjaan ada di India.** Saat Anda menambahkan pekerjaan, Alex menentukan negaranya dari lokasi di lowongan, seperti “Pune” atau “Bengaluru, Karnataka”, dan dari situs tempat lowongan itu berada. Ini penting, karena negara pekerjaan menentukan cara Alex menangani formulir dan CV Anda, bahkan jika Anda tinggal di tempat lain.

**Label formulir dalam enam bahasa.** Formulir India sering berbahasa Inggris, dan kadang berbahasa Hindi atau bahasa India lainnya. Alex mengenali kolom formulir India dalam bahasa Inggris, Hindi, Marathi, Telugu, Bengali, dan Urdu.

**Apa yang Alex isi.** Saat Anda memilih “Isikan untuk saya”, Alex mengisi kolom yang jawabannya jelas ada di Data Anda: nama, email, nomor ponsel, alamat, kota, negara bagian dan kode PIN, masa pemberitahuan, serta CTC yang Anda harapkan. Di tinjauan, setiap jawaban disertai keterangan dari mana asalnya.

**CTC Anda saat ini adalah keputusan Anda.** Formulir yang menanyakan CTC _saat ini_ atau gaji terakhir Anda akan memunculkan pertanyaan untuk Anda, bukan tebakan. Alex tidak akan mengisi gaji yang Anda minta seolah-olah itu gaji Anda sekarang, karena jawaban itu tidak benar.

**CV Anda, untuk pekerjaan di India.** CV yang diekspor untuk pekerjaan di India memakai kertas A4, kecuali Anda memilih ukuran kertas di Pengaturan. Saat Anda meninjau dokumen untuk pekerjaan di India, Alex menambahkan catatan singkat bahwa foto dan tanggal lahir tidak dicantumkan di CV Anda. Mencantumkannya atau tidak adalah pilihan Anda: jika ingin, tambahkan sendiri di file Word yang disimpan Alex.

## Apa yang Alex serahkan kepada Anda, dan mengapa

Beberapa pertanyaan di formulir India menanyakan siapa Anda, bukan apa yang bisa Anda lakukan. Alex tidak menjawabnya untuk Anda:

- **Nomor identitas:** nomor Aadhaar, PAN, kartu pemilih (EPIC), UAN, paspor, dan SIM. Aadhaar, misalnya, adalah nomor 12 digit yang diterbitkan oleh [Otoritas Identifikasi Unik India](https://uidai.gov.in/en/about-aadhaar).
- **Pertanyaan pribadi dan sensitif:** kategori reservasi atau kasta, agama, nama ayah, ibu, wali, atau pasangan Anda, status pernikahan, tanggal lahir, kewarganegaraan, domisili, dan jenis kelamin.

Jika formulir menanyakan salah satu hal ini, Alex membiarkan kolomnya kosong dan mencantumkannya di bawah **“Isi sendiri kolom-kolom ini sebelum mengirim”**, dengan label kolom itu sendiri dari formulir. Anda mengetik jawaban itu sendiri, di jendela browser, sebelum mengklik Kirim.

Mengapa tidak disimpan sekali saja lalu diisi setiap kali? Karena justru data inilah yang paling tidak ingin Anda bocorkan, dan yang paling mudah salah tanpa Anda sadari:

- **Nomor identitas dan tanggal lahir tidak pernah disimpan.** Alex tidak pernah menyimpan nomor identitas resmi pemerintah atau tanggal lahir, dan hal itu tidak berubah untuk India. Apa yang tidak pernah disimpan Alex tidak bisa bocor dari data Alex, dan Alex tidak pernah mengisinya untuk Anda.
- **Jawaban atas pertanyaan sensitif juga tidak pernah disimpan.** Jika Alex mengenali sebuah pertanyaan sebagai pertanyaan tentang kategori reservasi atau kasta, agama, atau nama orang tua, wali, atau pasangan Anda, Alex tidak pernah menyimpan jawaban Anda dan tidak pernah meminta model AI membuat drafnya.
- **Jawaban kesempatan kerja setara AS hanya dipakai di formulir AS.** Jika Anda menyimpan jawaban untuk pertanyaan identifikasi diri sukarela AS, Alex hanya memakainya di formulir untuk pekerjaan yang ditempatkan Alex di Amerika Serikat: berdasarkan lokasi di lowongan, atau, jika lowongan tidak menyebut tempat, berdasarkan situs, bahasa formulir, atau negara Anda sendiri. Jika Alex tidak bisa memastikan lokasi sebuah pekerjaan, Alex menganggapnya tidak berada di Amerika Serikat. Pertanyaan Jenis Kelamin di formulir India selalu Anda jawab sendiri.

Semua hal lain tetap seperti sebelumnya. Data yang memang disimpan Alex tetap ada di komputer Anda, dalam database terenkripsi jika sistem Anda mendukungnya. Model AI melihat placeholder seperti `{{phone.primary}}`, bukan detail kontak dan alamat Anda, dan Alex memasukkan nilai sebenarnya di komputer Anda. [Halaman privasi sejak rancangan](/privacy-by-design) menjelaskan cara kerjanya.

## Alex tetap tidak pernah mengirim lamaran Anda

Rilis ini tidak mengubah aturan terpenting: **Alex tidak pernah mengirimkan lamaran.** Alex berhenti sebelum tombol terakhir, menunjukkan apa yang sudah Alex isi dan dari mana setiap jawaban berasal, serta mencantumkan apa yang masih harus Anda isi sendiri. Anda memeriksa semuanya di jendela browser dan mengklik Kirim saat Anda siap.

Agen browser juga opsional. Jika Anda lebih suka mengisi formulir India sendiri, Alex tetap menulis CV dan surat lamaran yang disesuaikan untuk Anda, dan Anda mengirimnya sendiri.

## Belum diperiksa oleh orang di India

Kami membangun dukungan untuk India dari sumber resmi dan publik, seperti situs UIDAI dan Departemen Pajak Penghasilan India, panduan untuk pemberi kerja dari sebuah situs lowongan kerja besar di India, dan sebuah artikel tentang formulir pendaftaran ujian pemerintah. Setiap sumber dicantumkan dalam kode Alex beserta tanggal kami membukanya. Beberapa halaman resmi tidak bisa dibaca secara otomatis, dan label dalam bahasa Hindi, Marathi, Telugu, Bengali, dan Urdu belum diperiksa oleh orang yang berbicara dalam bahasa tersebut dan mengisi formulir seperti ini.

Itulah sebabnya Data Anda menampilkan catatan saat India adalah negara tempat tinggal Anda: “Detail untuk India ini belum diperiksa oleh orang yang tinggal di sana.” Di sebelahnya ada tautan **Laporkan masalah**. Tautan itu membuka aplikasi email Anda sendiri dengan pesan untuk kami; Alex sendiri tidak mengirim apa pun.

Jika Anda tinggal di India dan ada yang terlihat salah, misalnya kolom yang tidak dikenali Alex, label dalam bahasa Anda yang salah dibaca, atau pertanyaan yang seharusnya diserahkan kepada Anda, mohon beri tahu kami. Email satu baris berisi label kolomnya pun sangat membantu.

## Berikutnya

India adalah negara pertama setelah Amerika Serikat. Setiap negara baru hadir dalam rilisnya sendiri, diteliti dari sumbernya sendiri, dan diumumkan di blog ini. Kami berencana menambahkan Jepang, Brasil, Mesir, Indonesia, dan Vietnam berikutnya, lalu Bangladesh dan Pakistan.

## Singkatnya

Alex kini mengisi formulir lamaran kerja India dengan alamat, kode PIN, negara bagian, nomor ponsel, dan masa pemberitahuan Anda, dalam bahasa Inggris dan lima bahasa India. Alex menanyakan CTC Anda saat ini kepada Anda, menyerahkan nomor identitas dan pertanyaan sensitif untuk Anda isi sendiri, dan tidak pernah menyimpan nomor identitas atau tanggal lahir Anda. Alex tetap tidak pernah mengklik Kirim.

[Unduh Alex](/download) untuk mencoba Alex pada lamaran Anda berikutnya di India, dan baca cara Alex menyimpan data Anda di komputer Anda di [halaman privasi sejak rancangan](/privacy-by-design).
