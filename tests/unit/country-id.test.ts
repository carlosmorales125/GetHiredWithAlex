import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import type { LanguageCode } from '@shared/languages';
import { asksRegisteredAddress, labelKey } from '../../src/main/fill/field-labels';
import { resolveField } from '../../src/main/fill/resolve';
import { isSensitiveLabel, labelLanguage, yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { mayKeep } from '../../src/main/personal/draft';
import { commonFields, fullProfile } from '../fixtures/forms/common-fields';

const reason = (label: string, language: LanguageCode = 'id') =>
  yourselfReason(label, language, 'ID');
const removed = (line: string) => removeForbidden(`Keep\n${line}\nAnd this`) === 'Keep\nAnd this';

describe('the Indonesia pack', () => {
  it('is registered, unchecked, with its languages and conventions', () => {
    const pack = packFor('ID')!;
    expect(pack.code).toBe('ID');
    expect(pack.languages).toEqual(['id']);
    expect(pack.formLanguages).toEqual(['id', 'en']);
    expect(pack.familyFirstLanguages).toEqual([]);
    expect(pack.nameReading).toBe(false);
    expect(pack.address).toEqual({ splitNumber: false, registered: true });
    expect(pack.usEqualOpportunity).toBe(false);
    expect(pack.resume.pageSize).toBe('A4');
    expect(pack.verified).toBe(false);
    expect(pack.sources.length).toBeGreaterThanOrEqual(5);
  });

  it('hands over Indonesian ID numbers, on any form', () => {
    for (const label of [
      'NIK',
      'Nomor KTP',
      'No. KTP',
      'NPWP',
      'Nomor KK',
      'BPJS Kesehatan',
      'BPJS Ketenagakerjaan',
      'Nomor SIM',
      'Nomor paspor',
      'No KTP',
      'KTP',
      'NIK (sesuai KTP)',
      'Nomor Induk Kependudukan',
      'Nomor Kartu Keluarga',
      'No. NPWP',
      'Nomor BPJS Kesehatan',
      'Nomor KPJ',
      'Paspor',
    ])
      expect(reason(label), label).toBe('id');
    for (const label of ['NIK', 'KTP number', 'NPWP number', 'Family card number'])
      expect(reason(label, 'en'), label).toBe('id');
    expect(yourselfReason('Nomor KTP', 'id', 'US')).toBe('id');
    expect(yourselfReason('NIK', 'id', null)).toBe('id');
  });

  it('leaves a yes or no question about an ID to Alex, and an address as on the KTP to the address', () => {
    const field = { type: 'radio' as const, options: ['Ya', 'Tidak'] };
    expect(yourselfReason('Memiliki SIM', 'id', 'ID', { field })).toBeNull();
    for (const label of ['Memiliki SIM?', 'Jenis SIM', 'SIM A', 'Punya paspor?'])
      expect(reason(label), label).toBeNull();
    for (const label of ['Alamat sesuai KTP', 'Alamat KTP', 'Kota sesuai KTP'])
      expect(reason(label), label).toBeNull();
  });

  it('hands over the sensitive questions of Indonesian forms', () => {
    for (const label of [
      'Agama',
      'Suku',
      'Status pernikahan',
      'Tanggal lahir',
      'Tempat lahir',
      'Tempat, tanggal lahir',
      'TTL',
      'Jenis kelamin',
      'Tinggi badan',
      'Berat badan',
      'Golongan darah',
      'Nama ibu kandung',
      'Nama ayah',
      'Kewarganegaraan',
      'Status perkawinan',
      'Tempat/tanggal lahir',
      'Suku bangsa',
      'Usia',
      'Umur',
      'Nama ibu',
    ])
      expect(reason(label), label).toBe('sensitive');
    for (const label of ['Religion', 'Blood type', "Mother's maiden name", 'Place of birth'])
      expect(reason(label, 'en'), label).toBe('sensitive');
  });

  it('never takes an ordinary field for a sensitive question', () => {
    for (const label of [
      'Nama lengkap',
      'Nama depan',
      'Nama belakang',
      'Email',
      'Nomor HP',
      'Alamat domisili',
      'Tempat kerja saat ini',
      'Tempat',
      'Lokasi tempat tinggal',
      'Kota',
      'Provinsi',
      'Kode pos',
      'Gaji yang diharapkan',
      'Pengalaman di bidang suku cadang',
      'Pendidikan terakhir',
      'Nama perusahaan',
      'Bahasa',
    ])
      expect(reason(label), label).toBeNull();
  });

  it('lists an ID label for every ID item and a sensitive label for every sensitive item in each form language', () => {
    const pack = packFor('ID')!;
    for (const language of pack.formLanguages)
      for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
        expect(
          (labels[language]?.length ?? 0) + (exact?.[language]?.length ?? 0),
          `${id} in ${language}`,
        ).toBeGreaterThan(0);
  });

  it('never keeps a sensitive answer, an ID or a date of birth', () => {
    for (const label of ['Agama', 'Suku', 'Golongan darah', 'Nama ibu kandung', 'TTL'])
      expect(mayKeep(label, 'X'), label).toBe(false);
    expect(isSensitiveLabel('Status pernikahan')).toBe(true);
    expect(isNeverKept('Tanggal lahir', '')).toBe(true);
    expect(isNeverKept('NIK', '')).toBe(true);
    expect(isNeverKept('NPWP', '')).toBe(true);
  });

  it('refuses an NIK of the shape the ID check knows', () => {
    // Detik's example from Dukcapil: 31 71 05 120398 0003, a man born 12 March 1998 in Jakarta.
    expect(isNeverKept('Catatan', '3171051203980003')).toBe(true);
    // A woman: 40 added to the day.
    expect(isNeverKept('Catatan', '3171055203980003')).toBe(true);
  });

  it('never fills a sensitive question from Your details', () => {
    const profile = {
      items: fullProfile,
      bank: () => null,
      language: 'id' as const,
      now: new Date('2026-12-17T12:00:00Z'),
      jobCountry: 'ID',
    };
    for (const label of ['Jenis kelamin', 'Suku', 'Agama'])
      expect(resolveField({ label, type: 'text' }, profile), label).toEqual({
        kind: 'yourself',
        reason: 'sensitive',
      });
    expect(
      checkFill(
        {
          field: { label: 'Agama', type: 'select', options: ['Islam', 'Kristen'] },
          value: 'Islam',
          source: { kind: 'user' },
        },
        { items: fullProfile, answers: [], jobCountry: 'ID', language: 'id' },
      ),
    ).toEqual({ ok: false, reason: 'left_to_person' });
  });

  it('still answers the US equal-opportunity questions on US forms, with the Indonesia pack loaded', () => {
    expect(Object.keys(COUNTRY_PACKS)).toContain('ID');
    const profile = {
      items: fullProfile,
      bank: () => null,
      language: 'en' as const,
      now: new Date('2026-12-17T12:00:00Z'),
      jobCountry: 'US',
    };
    const eeo = commonFields.filter(({ key }) =>
      ['gender', 'ethnicity', 'disability', 'veteran'].includes(key ?? ''),
    );
    expect(eeo).toHaveLength(4);
    for (const field of eeo) {
      const result = resolveField(field, profile);
      expect(result.kind, field.label).toBe('fill');
      if (result.kind !== 'fill') continue;
      expect(
        checkFill(
          { field, value: result.value, source: result.source },
          { items: fullProfile, answers: [], jobCountry: 'US', language: 'en' },
        ),
        field.label,
      ).toEqual({ ok: true });
    }
  });
});

describe('Indonesian form fields Alex fills', () => {
  it('reads the domicile address as the street and the KTP address as the registered one', () => {
    expect(labelKey('Alamat domisili', 'id')).toBe('street');
    expect(labelKey('Alamat tempat tinggal', 'id')).toBe('street');
    expect(labelKey('Alamat sesuai KTP', 'id')).toBe('registeredAddress');
    expect(labelKey('Alamat KTP', 'id')).toBe('registeredAddress');
    expect(asksRegisteredAddress('Alamat domisili', 'id')).toBe(false);
    expect(asksRegisteredAddress('Kota sesuai KTP', 'id')).toBe(true);
  });

  it('reads the ordinary fields', () => {
    const expected: [string, string][] = [
      ['Kode pos', 'postalCode'],
      ['Nama lengkap', 'fullName'],
      ['Nama depan', 'firstName'],
      ['Nama belakang', 'lastName'],
      ['Email', 'email'],
      ['Surel', 'email'],
      ['Alamat email', 'email'],
      ['Nomor HP', 'phone'],
      ['No. HP', 'phone'],
      ['Nomor handphone', 'phone'],
      ['Nomor telepon', 'phone'],
      ['Nomor WhatsApp', 'phone'],
      ['Kota', 'city'],
      ['Kota/Kabupaten', 'city'],
      ['Kabupaten/Kota', 'city'],
      ['Provinsi', 'region'],
      ['Kecamatan', 'area'],
      ['Kelurahan', 'area'],
      ['Gaji yang diharapkan', 'salary'],
      ['Ekspektasi gaji', 'salary'],
    ];
    for (const [label, key] of expected) expect(labelKey(label, 'id'), label).toBe(key);
  });

  it('reads an Indonesian label on a job posted in English in Indonesian', () => {
    expect(labelLanguage('Kode pos', 'en', 'ID')).toBe('id');
  });
});

describe('Indonesian labels in text before a model reads it', () => {
  it('takes out the labels', () => {
    for (const line of [
      'NIK: 3171234567890001',
      'No. KTP: 3171051203980003',
      'NPWP: 09.254.294.3-407.000',
      'Agama: Islam',
      'Suku: Jawa',
      'TTL: Jakarta, 1 Januari 1990',
      'Tempat, tanggal lahir: Jakarta, 1 Januari 1990',
      'Tempat/Tgl. Lahir: Bandung, 2 Februari 1992',
      'Golongan darah: O',
      'Nama ibu kandung: Siti Aminah',
      'Status pernikahan: Belum menikah',
      'Jenis kelamin: Laki-laki',
      'Tinggi badan: 170 cm',
      'Berat badan: 65 kg',
      'Kewarganegaraan: Indonesia',
    ])
      expect(removed(line), line).toBe(true);
  });

  it('keeps ordinary Indonesian resume lines', () => {
    for (const line of [
      'Pengalaman: 5 tahun',
      'Keahlian: Python',
      'Pendidikan: S1 Teknik Informatika',
      'Bahasa: Indonesia, Inggris',
      'Posisi: Insinyur perangkat lunak',
      'Tempat kerja: PT Telkom Indonesia',
      'Proyek: Sistem suku cadang otomotif',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe('Indonesia, fix round 1: nationality, mother, blood type, ID and names', () => {
  const sensitive = [
    'Warga Negara',
    'Warganegara',
    'Kewarganegaraan',
    'Status kewarganegaraan',
    'Nama Gadis Ibu Kandung',
    'Nama gadis ibu',
    'Nama ibu',
    'Ibu kandung',
    'Gol. Darah',
    'Gol Darah',
    'Golongan darah',
    'Suku / Ras',
    'Usia (tahun)',
    'Umur (tahun)',
  ];
  const ids = [
    'Nomor identitas',
    'No. identitas',
    'No identitas',
    'Nomor kartu identitas',
    'No. kartu identitas',
    'Nomor tanda pengenal',
    'No. e-KTP',
    'No e-KTP',
    'Nomor Kartu BPJS',
    'No. Kartu BPJS',
  ];

  it('hands over, takes out and never keeps them', () => {
    for (const label of sensitive) {
      expect(reason(label), label).toBe('sensitive');
      expect(mayKeep(label, 'X'), label).toBe(false);
      expect(removed(`${label}: X`), label).toBe(true);
    }
    for (const label of ids) {
      expect(reason(label), label).toBe('id');
      expect(mayKeep(label, 'X'), label).toBe(false);
      expect(removed(`${label}: X`), label).toBe(true);
    }
  });

  it('takes out an identity number of a passport shape and never keeps it', () => {
    expect(removed('Nomor identitas: B1234567')).toBe(true);
    expect(removed('No. kartu identitas: X9876543')).toBe(true);
    expect(isNeverKept('Nomor identitas', 'B1234567')).toBe(true);
  });

  it('never fills nationality or the mother’s name from Your details', () => {
    const profile = {
      items: fullProfile,
      bank: () => null,
      language: 'id' as const,
      now: new Date('2026-12-17T12:00:00Z'),
      jobCountry: 'ID',
    };
    for (const label of ['Warga Negara', 'Nama Gadis Ibu Kandung'])
      expect(resolveField({ label, type: 'text' }, profile), label).toEqual({
        kind: 'yourself',
        reason: 'sensitive',
      });
  });

  it('reads a bare "Nama" as the name only when it is the whole label', () => {
    expect(labelKey('Nama', 'id')).toBe('fullName');
    expect(labelKey('Nama:', 'id')).toBe('fullName');
    expect(labelKey('Nama lengkap', 'id')).toBe('fullName');
    expect(labelKey('Nama sesuai KTP', 'id')).toBe('fullName');
    expect(reason('Nama sesuai KTP')).toBeNull();
    expect(labelKey('Nama depan', 'id')).toBe('firstName');
    expect(labelKey('Nama belakang', 'id')).toBe('lastName');
    expect(labelKey('Nama sekolah', 'id')).toBe('school');
    expect(labelKey('Nama universitas', 'id')).toBe('school');
    for (const label of ['Nama perusahaan', 'Nama atasan', 'Nama referensi'])
      expect(labelKey(label, 'id'), label).toBeNull();
  });
});
