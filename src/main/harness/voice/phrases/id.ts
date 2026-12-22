import type { PhraseTable } from './index';

/**
 * Indonesian, in everyday spoken forms ("nggak" with "tidak"). Never "kirim", "ajukan",
 * "selesai" or "lamar": words that send or apply (only `WHERE_IS_SUBMIT` names the button).
 */
export default {
  YES: ['ya', 'iya', 'oke', 'ok', 'baik', 'boleh', 'silakan', 'lanjut', 'lanjutkan'],
  NO: ['tidak', 'nggak', 'enggak', 'jangan', 'jangan sekarang', 'nanti saja'],
  CANCEL: ['batal', 'batalkan', 'berhenti', 'stop', 'tidak jadi', 'nggak jadi'],
  CANCEL_EDIT: [
    'hentikan perubahan',
    'batalkan perubahan',
    'berhenti mengedit',
    'batalkan pengeditan',
  ],
  UNDO: ['urungkan', 'kembalikan', 'kembalikan seperti semula', 'undo'],
  REDO: ['ulangi perubahan', 'terapkan lagi', 'lakukan lagi', 'redo'],
  PAUSE: ['jeda', 'jeda antrean', 'jedakan antrean', 'hentikan antrean sebentar'],
  RESUME: ['lanjutkan antrean', 'jalankan antrean lagi', 'mulai lagi antrean'],
  NEXT: [
    'berikutnya',
    'selanjutnya',
    'halaman berikutnya',
    'ke halaman berikutnya',
    'lanjut ke halaman berikutnya',
  ],
  LIST_REMAINING: [
    'apa yang tersisa',
    'apa lagi yang tersisa',
    'apa yang belum diisi',
    'apa lagi yang harus diisi',
  ],
  WHERE_IS_SUBMIT: [
    'di mana tombol kirim',
    'tombol kirim di mana',
    'mana tombol kirim',
    'tunjukkan tombol kirim',
  ],
  TAKE_OVER: [
    'bagian ini biar saya',
    'biar saya yang isi bagian ini',
    'saya ambil alih dari sini',
    'stop biar saya saja',
  ],
  SKIP_OPTIONAL: ['lewati pertanyaan opsional', 'lewati kolom opsional', 'lewati yang opsional'],
  RESUME_FILL: ['lanjut', 'lanjutkan', 'terus', 'teruskan'],
  FILL_REST: ['isi sisanya', 'isikan sisanya', 'isi sisanya untuk saya', 'kerjakan sisanya'],
  FILL_CONTACT: [
    'isi info kontak saya',
    'isi data kontak saya',
    'isi informasi kontak saya',
    'masukkan kontak saya',
  ],
  READ_ALOUD: ['ulangi', 'ulang lagi', 'bacakan', 'baca itu', 'bacakan lagi', 'bacakan untuk saya'],
  SHOW_CHANGES: ['tunjukkan perubahan', 'tampilkan perubahan', 'apa yang berubah'],
  APPROVE_DOCUMENTS: ['setujui keduanya', 'setujui dokumennya', 'setujui dokumen saya'],
  HELP: ['bantuan', 'apa yang bisa saya katakan', 'kamu bisa apa'],
  STOP_LISTENING: ['berhenti mendengarkan', 'matikan mode suara', 'mode suara mati'],
  POLITE: ['tolong', 'mohon'],
} satisfies PhraseTable;
