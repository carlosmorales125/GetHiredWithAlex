import type { CountryPack } from './schema';

/**
 * Indonesia. Forms are in Indonesian, often in English. Labels are matched as whole words. A
 * short word an ordinary label also uses counts only as the whole label: "KTP" alone asks for the
 * number, while "Alamat sesuai KTP" asks for the address on the card, which Alex fills from the
 * address marked as registered; "Suku" alone is the ethnic group, "suku cadang" spare parts;
 * "Tempat" alone is any place, so only "Tempat lahir" and "Tempat, tanggal lahir" (TTL) count.
 * "SIM" and "Paspor" alone ask what the person holds ("Jenis SIM", "Punya paspor?"), so only their
 * number forms are IDs, and a bare "Paspor" as the whole label.
 *
 * The KTP-el shows the NIK, name, place and date of birth, sex, religion, marital status, blood
 * type, address, occupation and citizenship (UU 24/2013 art. 64); Indonesian biodata ask for
 * most of them, plus height, weight and the mother's name. UU 27/2022 art. 4 counts health
 * (blood type, height and weight), biometric and financial data as specific, and religion, sex
 * and marital status as general personal data; the spec leaves all of them to the person.
 */
export const ID_PACK: CountryPack = {
  code: 'ID',
  languages: ['id'],
  formLanguages: ['id', 'en'],
  idFields: [
    {
      // Dukcapil: sixteen digits, area (six), birth date DDMMYY with 40 added to a woman's day,
      // serial (four). The shape check in guards/private-details.ts (nik) reads the same parts.
      // Resident individuals use it as their NPWP too (PMK 112/2022, fully from 1 July 2024).
      id: 'nik',
      labels: {
        id: [
          'NIK',
          'Nomor KTP',
          'No. KTP',
          'No KTP',
          'Nomor e-KTP',
          'No. e-KTP',
          'No e-KTP',
          'NIK KTP',
          'Nomor NIK',
          'Nomor Induk Kependudukan',
          'Nomor Kartu Tanda Penduduk',
        ],
        en: ['NIK', 'KTP number', 'Indonesian ID number', 'Indonesian identity card number'],
      },
      exact: { id: ['KTP', 'e-KTP'], en: ['KTP'] },
    },
    {
      // An identity number of any kind (KTP, passport or SIM): left to the person whichever it is.
      id: 'identity-number',
      labels: {
        id: [
          'Nomor identitas',
          'No. identitas',
          'No identitas',
          'Nomor kartu identitas',
          'No. kartu identitas',
          'No kartu identitas',
          'Nomor tanda pengenal',
          'No. tanda pengenal',
        ],
        en: ['Identity number', 'ID card number'],
      },
    },
    {
      // A form asks "Memiliki NPWP?" as a yes or no question; as a text field it is left to the
      // person, who can say no there.
      id: 'npwp',
      labels: {
        id: ['NPWP', 'Nomor NPWP', 'No. NPWP', 'Nomor Pokok Wajib Pajak'],
        en: ['NPWP', 'NPWP number', 'Indonesian tax ID'],
      },
    },
    {
      // The family card (Kartu Keluarga), the household's record at Dukcapil.
      id: 'family-card',
      labels: {
        id: ['Nomor KK', 'No. KK', 'No KK', 'Nomor Kartu Keluarga', 'No. Kartu Keluarga'],
        en: ['Family card number', 'KK number'],
      },
      exact: { id: ['KK', 'Kartu Keluarga'] },
    },
    {
      // BPJS Kesehatan's JKN card number (the NIK is its identity since 2022), and BPJS
      // Ketenagakerjaan's membership number (KPJ).
      id: 'bpjs',
      labels: {
        id: [
          'BPJS Kesehatan',
          'BPJS Ketenagakerjaan',
          'Nomor BPJS',
          'No. BPJS',
          'Nomor BPJS Kesehatan',
          'Nomor BPJS Ketenagakerjaan',
          'Nomor Kartu BPJS',
          'No. Kartu BPJS',
          'No Kartu BPJS',
          'Nomor JKN',
          'Nomor KIS',
          'Nomor KPJ',
          'No. KPJ',
          'KPJ',
        ],
        en: ['BPJS number', 'BPJS Kesehatan number', 'BPJS Ketenagakerjaan number'],
      },
      exact: { id: ['BPJS'], en: ['BPJS'] },
    },
    {
      // Number forms only: "Memiliki SIM?" and "Jenis SIM" (A, B, C) are questions Alex answers.
      id: 'driving-licence',
      labels: {
        id: ['Nomor SIM', 'No. SIM', 'No SIM', 'Nomor Surat Izin Mengemudi'],
        en: ["Driver's license number", 'Driving licence number', 'SIM number'],
      },
    },
    {
      id: 'passport',
      labels: {
        id: ['Nomor paspor', 'No. paspor', 'No paspor'],
        en: ['Passport number'],
      },
      exact: { id: ['Paspor'] },
    },
  ],
  sensitiveQuestions: [
    {
      // On the KTP-el (UU 24/2013 art. 64).
      id: 'religion',
      labels: {
        id: ['Agama', 'Agama/kepercayaan'],
        en: ['Religion'],
      },
    },
    {
      // The US id, so a US form's "Race/Ethnicity" still fills from the US answers there.
      id: 'ethnicity',
      labels: {
        id: ['Suku bangsa', 'Suku/etnis', 'Suku/ras', 'Suku / ras', 'Etnis'],
        en: ['Ethnic group'],
      },
      exact: { id: ['Suku', 'Ras'] },
    },
    {
      id: 'marital-status',
      labels: {
        id: ['Status pernikahan', 'Status perkawinan', 'Status nikah', 'Status kawin'],
        en: ['Marital status'],
      },
    },
    {
      id: 'date-of-birth',
      labels: {
        id: [
          'Tanggal lahir',
          'Tgl lahir',
          'Tgl. lahir',
          'Tempat, tanggal lahir',
          'Tempat tanggal lahir',
          'Tempat/tanggal lahir',
          'Tempat/tgl. lahir',
          'Tempat/tgl lahir',
        ],
        en: ['Date of birth', 'Birth date', 'Place and date of birth'],
      },
      exact: { id: ['TTL'], en: ['DOB'] },
    },
    {
      id: 'birthplace',
      labels: {
        id: ['Tempat lahir', 'Kota kelahiran', 'Kota lahir'],
        en: ['Place of birth', 'Birthplace'],
      },
    },
    {
      id: 'age',
      labels: { id: ['Usia Anda', 'Umur Anda', 'Usia (tahun)', 'Umur (tahun)'] },
      exact: { id: ['Usia', 'Umur'], en: ['Age'] },
    },
    {
      // The US id, as above.
      id: 'gender',
      labels: {
        id: ['Jenis kelamin'],
        en: ['Gender', 'Sex'],
      },
    },
    {
      // Health data under UU 27/2022 art. 4 (2); biodata ask for them, and some jobs set limits.
      id: 'body',
      labels: {
        id: [
          'Tinggi badan',
          'Berat badan',
          'Golongan darah',
          'Gol. darah',
          'Gol darah',
          'Tinggi/berat badan',
        ],
        en: ['Blood type', 'Height (cm)', 'Weight (kg)'],
      },
      exact: { en: ['Height', 'Weight'] },
    },
    {
      // SIAPkerja (Kemnaker) asks for the mother's name when checking an NIK with Dukcapil.
      id: 'mother',
      labels: {
        id: [
          'Nama ibu kandung',
          'Nama ibu',
          'Nama lengkap ibu kandung',
          // The mother's maiden name, a common security question.
          'Nama gadis ibu kandung',
          'Nama gadis ibu',
          'Ibu kandung',
        ],
        en: ["Mother's maiden name", "Mother's name", 'Mother name'],
      },
    },
    {
      id: 'father',
      labels: {
        id: ['Nama ayah', 'Nama ayah kandung', 'Nama bapak'],
        en: ["Father's name", 'Father name'],
      },
    },
    {
      id: 'parents',
      labels: {
        id: ['Nama orang tua', 'Nama orangtua'],
        en: ["Parents' names", "Parent's name"],
      },
    },
    {
      id: 'nationality',
      labels: {
        // "Warga negara" (WNI or WNA) asks for the nationality, never the country of the address.
        id: [
          'Kewarganegaraan',
          'Status kewarganegaraan',
          'Kebangsaan',
          'Warga negara',
          'Warganegara',
        ],
        en: ['Nationality'],
      },
      // Only the whole label: "Citizenship status" on a US form asks about work authorization.
      exact: { en: ['Citizenship'] },
    },
  ],
  familyFirstLanguages: [],
  nameReading: false,
  // Forms ask for the address on the KTP (alamat sesuai KTP) apart from where the person lives
  // (alamat domisili), as SIAPkerja does.
  address: { splitNumber: false, registered: true },
  usEqualOpportunity: false,
  // Cake's guide to Indonesian biodata: a photo, the place and date of birth in the job
  // application template (a single commercial source; it also says modern CVs leave out
  // religion, the KTP number and marital status). Only the review's note; no spot is left. A4.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://news.detik.com/berita/d-8191210/mengenal-struktur-nik-ktp-dan-arti-di-balik-16-digit-kodenya',
      read: '2026-12-17',
      covers:
        "Dukcapil's NIK structure as quoted by Detik: sixteen digits, area code (province, city or regency, district), birth date DDMMYY with 40 added to a woman's day, a four-digit serial from SIAK; example 3171051203980003. Dukcapil's own site (dukcapil.kemendagri.go.id) was read but explains only the KTP-el and the family card (KK)",
    },
    {
      url: 'https://dukcapil.kemendagri.go.id/',
      read: '2026-12-17',
      covers:
        'Dukcapil: the KTP-el is the official identity every eligible citizen must hold; the Kartu Keluarga records the identity, make-up and relationships of a family',
    },
    {
      url: 'https://www.hukumonline.com/klinik/a/apakah-ktp-merupakan-data-pribadi-yang-dilindungi-lt5c8b573e224de/',
      read: '2026-12-17',
      covers:
        "Hukumonline on UU 24/2013 art. 64: the KTP-el holds the NIK, name, place and date of birth, sex, religion, marital status, blood type, address, occupation, citizenship, photo and signature. The law's own text (jdih.kemenkeu.go.id, pasal.id) could not be read",
    },
    {
      url: 'https://pajak.go.id/id/pengumuman/pengaturan-kembali-saat-mulai-implementasi-penuh-nik-sebagai-npwp',
      read: '2026-12-17',
      covers:
        "DJP: full use of the NIK as the NPWP of resident individuals moved from 1 January 2024 to 1 July 2024. That resident individuals use the NIK as NPWP since 14 July 2022 (PMK 112/2022) and others a 16-digit NPWP is from search results; DJP's other pages and PDFs returned 404",
    },
    {
      url: 'https://www.hukumonline.com/berita/a/permudah-layanan--bpjs-kesehatan-jadikan-nik-sebagai-nomor-peserta-jkn-lt61f2186d861db',
      read: '2026-12-17',
      covers:
        "BPJS Kesehatan's director: the NIK is the identity of JKN-KIS participants (UU 24/2011 art. 13 a, a single identity number). The 13-digit card number is from search results (news sites); bpjs-kesehatan.go.id was not found in search",
    },
    {
      url: 'https://www.bpjsketenagakerjaan.go.id/artikel/18929/artikel-nomor-peserta-bpjs-ketenagakerjaan-tidak-ditemukan-pada-aplikasi-jmo,-apa-penyebab-dan-solusinya.bpjs',
      read: '2026-12-17',
      covers:
        'BPJS Ketenagakerjaan: the KPJ is the membership identity number given to registered participants',
    },
    {
      url: 'https://id.wikisource.org/wiki/Undang-Undang_Republik_Indonesia_Nomor_27_Tahun_2022',
      read: '2026-12-17',
      covers:
        "UU 27/2022 (personal data protection) art. 4: specific data are health, biometric and genetic data, criminal records, children's data and personal financial data; general data are the full name, sex, religion, marital status and data combined to identify a person. The elucidation was not on the page",
    },
    {
      url: 'https://mamikos.com/info/cara-daftar-siapkerja-kemnaker-kry/?halaman=all',
      read: '2026-12-17',
      covers:
        "A guide to SIAPkerja, Kemnaker's job platform (Karirhub): sign-up asks for the NIK and name; the profile asks for a photo, full name, NIK, place and date of birth, sex, marital status, address and postal code as on the KTP, disability, and the domicile address, which may differ from the KTP's. That the mother's name is asked when the NIK is checked with Dukcapil is from search results (blog.itera.ac.id)",
    },
    {
      url: 'https://id.jobstreet.com/id/security-hub',
      read: '2026-12-17',
      covers:
        "Jobstreet Indonesia's job seeker security hub: avoid giving identity numbers, medical history or family status in an application; from search results, the site refused automated reads (as did its privacy policy). Glints' pages and Kalibrr's privacy policy could not be read either",
    },
    {
      url: 'https://www.cake.me/resources/resume/contoh-biodata-diri?locale=id',
      read: '2026-12-17',
      covers:
        "Cake's guide to Indonesian biodata: place and date of birth, religion (some companies require it), blood type, height and weight (some jobs, such as cabin crew and civil service), and a photo in the job application template; modern CVs leave out religion, the KTP number and marital status. A single commercial source for the resume conventions",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Letter_(paper_size)',
      read: '2026-12-17',
      covers:
        'Letter is the paper of the US, Canada, the Philippines and parts of Latin America; most other countries use A4',
    },
  ],
  verified: false,
};
