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

const reason = (label: string, language: LanguageCode = 'vi') =>
  yourselfReason(label, language, 'VN');
const removed = (line: string) => removeForbidden(`Keep\n${line}\nAnd this`) === 'Keep\nAnd this';
const profile = (language: LanguageCode, jobCountry: string | null = 'VN') => ({
  items: fullProfile,
  bank: () => null,
  language,
  now: new Date('2026-12-17T12:00:00Z'),
  jobCountry,
});

describe('the Vietnam pack', () => {
  it('is registered, unchecked, with its languages and conventions', () => {
    const pack = packFor('VN')!;
    expect(pack.code).toBe('VN');
    expect(pack.languages).toEqual(['vi']);
    expect(pack.formLanguages).toEqual(['vi', 'en']);
    expect(pack.familyFirstLanguages).toEqual(['vi']);
    expect(pack.nameReading).toBe(false);
    expect(pack.address).toEqual({ splitNumber: false, registered: true });
    expect(pack.usEqualOpportunity).toBe(false);
    expect(pack.resume.pageSize).toBe('A4');
    expect(pack.verified).toBe(false);
    expect(pack.sources.length).toBeGreaterThanOrEqual(5);
  });

  it('hands over Vietnamese ID numbers, on any form', () => {
    for (const label of [
      'Số CCCD',
      'CCCD',
      'CMND',
      'Số căn cước',
      'Mã số thuế',
      'Số sổ BHXH',
      'Số hộ chiếu',
      'Số giấy phép lái xe',
      'Số CMND/CCCD',
      'Số CCCD/CMND',
      'CCCD/CMND',
      'Căn cước công dân',
      'Số căn cước công dân',
      'Số chứng minh nhân dân',
      'Số định danh cá nhân',
      'Mã số BHXH',
      'Số sổ bảo hiểm xã hội',
      'Số GPLX',
      'Hộ chiếu',
      'Ngày cấp CCCD',
      'Nơi cấp CCCD',
      'Số CCCD của bạn',
      // Unaccented, as forms sometimes write them.
      'So CCCD',
      'So can cuoc',
      'Ma so thue',
      'So ho chieu',
    ])
      expect(reason(label), label).toBe('id');
    for (const label of ['CCCD number', 'Citizen ID number', 'Personal tax code'])
      expect(reason(label, 'en'), label).toBe('id');
    expect(yourselfReason('Số CCCD', 'vi', 'US')).toBe('id');
    expect(yourselfReason('CCCD', 'vi', null)).toBe('id');
  });

  it('leaves a yes or no question about an ID to Alex, and an address on the ID card to the address', () => {
    const field = { type: 'radio' as const, options: ['Có', 'Không'] };
    expect(yourselfReason('Bạn có hộ chiếu không?', 'vi', 'VN', { field })).toBeNull();
    for (const label of ['Bạn có hộ chiếu không?', 'Hạng GPLX', 'Bằng lái xe hạng'])
      expect(reason(label), label).toBeNull();
    for (const label of [
      'Địa chỉ theo CCCD',
      'Địa chỉ thường trú',
      'Địa chỉ thường trú theo CCCD',
      'Địa chỉ theo căn cước công dân',
      'Phường/Xã theo CCCD',
    ])
      expect(reason(label), label).toBeNull();
  });

  it('hands over the sensitive questions of Vietnamese forms', () => {
    for (const label of [
      'Dân tộc',
      'Tôn giáo',
      'Quê quán',
      'Nơi sinh',
      'Ngày sinh',
      'Giới tính',
      'Tình trạng hôn nhân',
      'Đảng viên',
      'Đoàn viên',
      'Tình trạng sức khỏe',
      'Tình trạng sức khoẻ',
      'Chiều cao',
      'Cân nặng',
      'Quốc tịch',
      'Nguyên quán',
      'Sinh ngày',
      'Ngày tháng năm sinh',
      'Năm sinh',
      'Tuổi',
      'Ngày vào Đảng',
      'Ngày vào Đoàn',
      'Kết nạp Đảng',
      'Họ và tên cha',
      'Họ tên mẹ',
      'Tôn giáo của bạn',
      // Unaccented.
      'Dan toc',
      'Ton giao',
      'Que quan',
      'Ngay sinh',
      'Gioi tinh',
      'Dang vien',
      'Doan vien',
      'Quoc tich',
    ])
      expect(reason(label), label).toBe('sensitive');
    for (const label of ['Ethnic group', 'Religion', 'Hometown', 'Party membership'])
      expect(reason(label, 'en'), label).toBe('sensitive');
  });

  it('never takes an ordinary field for a sensitive question', () => {
    for (const label of [
      'Họ và tên',
      'Họ',
      'Tên',
      'Tên đệm',
      'Email',
      'Số điện thoại',
      'Địa chỉ',
      'Nơi ở hiện tại',
      'Địa chỉ tạm trú',
      'Tỉnh/Thành phố',
      'Phường/Xã',
      'Mức lương mong muốn',
      'Kinh nghiệm làm việc',
      'Tên công ty',
      'Dân cư',
      'Quận',
      'Quan hệ khách hàng',
      'Chức danh',
      'Trình độ học vấn',
      'Ngoại ngữ',
      'Mạng xã hội',
    ])
      expect(reason(label), label).toBeNull();
  });

  it('lists an ID label for every ID item and a sensitive label for every sensitive item in each form language', () => {
    const pack = packFor('VN')!;
    for (const language of pack.formLanguages)
      for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
        expect(
          (labels[language]?.length ?? 0) + (exact?.[language]?.length ?? 0),
          `${id} in ${language}`,
        ).toBeGreaterThan(0);
  });

  it('never keeps a sensitive answer, an ID or a date of birth', () => {
    for (const label of ['Dân tộc', 'Tôn giáo', 'Quê quán', 'Đảng viên', 'Chiều cao', 'Họ tên mẹ'])
      expect(mayKeep(label, 'X'), label).toBe(false);
    expect(isSensitiveLabel('Tình trạng hôn nhân')).toBe(true);
    expect(isNeverKept('Ngày sinh', '')).toBe(true);
    expect(isNeverKept('Sinh ngày', '')).toBe(true);
    expect(isNeverKept('Số CCCD', '')).toBe(true);
    expect(isNeverKept('Mã số thuế', '')).toBe(true);
  });

  it('refuses a CCCD of the shape the ID check knows', () => {
    // luatvietnam's example: 037 (Ninh Bình), 1 (a woman born 1900–1999), 53, then six digits.
    expect(isNeverKept('Ghi chú', '037153000257')).toBe(true);
  });

  it('never fills a sensitive question from Your details', () => {
    for (const label of ['Giới tính', 'Dân tộc', 'Tôn giáo', 'Quốc tịch'])
      expect(resolveField({ label, type: 'text' }, profile('vi')), label).toEqual({
        kind: 'yourself',
        reason: 'sensitive',
      });
    expect(
      checkFill(
        {
          field: { label: 'Tôn giáo', type: 'select', options: ['Không', 'Phật giáo'] },
          value: 'Không',
          source: { kind: 'user' },
        },
        { items: fullProfile, answers: [], jobCountry: 'VN', language: 'vi' },
      ),
    ).toEqual({ ok: false, reason: 'left_to_person' });
  });

  it('still answers the US equal-opportunity questions on US forms, with the Vietnam pack loaded', () => {
    expect(Object.keys(COUNTRY_PACKS)).toContain('VN');
    const eeo = commonFields.filter(({ key }) =>
      ['gender', 'ethnicity', 'disability', 'veteran'].includes(key ?? ''),
    );
    expect(eeo).toHaveLength(4);
    for (const field of eeo) {
      const result = resolveField(field, profile('en', 'US'));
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

describe('Vietnamese form fields Alex fills', () => {
  it('reads "Họ và tên" as the full name, family name first on a Vietnamese form for a job in Vietnam', () => {
    expect(labelKey('Họ và tên', 'vi')).toBe('fullName');
    const result = resolveField({ label: 'Họ và tên', type: 'text' }, profile('vi'));
    expect(result.kind).toBe('fill');
    if (result.kind === 'fill') expect(result.value).toBe('Okafor Maya');
    const english = resolveField({ label: 'Full name', type: 'text' }, profile('en'));
    if (english.kind === 'fill') expect(english.value).toBe('Maya Okafor');
  });

  it('reads the current address as the street and the permanent one as the registered address', () => {
    for (const label of [
      'Nơi ở hiện tại',
      'Chỗ ở hiện nay',
      'Địa chỉ tạm trú',
      'Địa chỉ liên hệ',
      'Địa chỉ hiện tại',
    ]) {
      expect(labelKey(label, 'vi'), label).toBe('street');
      expect(asksRegisteredAddress(label, 'vi'), label).toBe(false);
    }
    for (const label of [
      'Địa chỉ thường trú',
      'Nơi đăng ký thường trú',
      'Nơi đăng ký hộ khẩu thường trú',
      'Địa chỉ theo CCCD',
    ])
      expect(labelKey(label, 'vi'), label).toBe('registeredAddress');
  });

  it('reads the ordinary fields', () => {
    const expected: [string, string | null][] = [
      ['Họ tên', 'fullName'],
      ['Họ', 'lastName'],
      ['Tên', 'firstName'],
      ['Tên đệm', 'middleName'],
      ['Tên lót', 'middleName'],
      ['Tên công ty', null],
      ['Email', 'email'],
      ['Địa chỉ email', 'email'],
      ['Số điện thoại', 'phone'],
      ['Số di động', 'phone'],
      ['SĐT', 'phone'],
      ['Địa chỉ', 'street'],
      ['Tỉnh', 'region'],
      ['Phường/Xã', 'area'],
      ['Xã/Phường/Đặc khu', 'area'],
      ['Xã', 'area'],
      ['Đặc khu', 'area'],
      ['Mạng xã hội', null],
      ['Mức lương mong muốn', 'salary'],
      ['Mức lương kỳ vọng', 'salary'],
    ];
    for (const [label, key] of expected) expect(labelKey(label, 'vi'), label).toBe(key);
  });

  it('reads a Vietnamese label on a job posted in English in Vietnamese', () => {
    expect(labelLanguage('Mức lương mong muốn', 'en', 'VN')).toBe('vi');
  });
});

describe('Vietnamese labels in text before a model reads it', () => {
  it('takes out the labels', () => {
    for (const line of [
      'Số CCCD: 001090012345',
      'CCCD: 001090012345',
      'CMND: 012345678',
      'Mã số thuế: 8012345678',
      'Dân tộc: Kinh',
      'Tôn giáo: Không',
      'Quê quán: Hà Nội',
      'Nguyên quán: Nam Định',
      'Đảng viên: Có',
      'Ngày vào Đoàn: 26/03/2008',
      'Ngày sinh: 01/01/1990',
      'Sinh ngày: 01/01/1990',
      'Giới tính: Nam',
      'Tình trạng hôn nhân: Độc thân',
      'Chiều cao: 170 cm',
      'Cân nặng: 60 kg',
      'Quốc tịch: Việt Nam',
      'So CCCD: 001090012345',
      'Dan toc: Kinh',
      'Ton giao: Khong',
      'Que quan: Ha Noi',
      'Ngay sinh: 01/01/1990',
      'Dang vien: Co',
    ])
      expect(removed(line), line).toBe(true);
  });

  it('keeps ordinary Vietnamese resume lines', () => {
    for (const line of [
      'Kinh nghiệm: 5 năm',
      'Kỹ năng: Python',
      'Học vấn: Đại học Bách khoa',
      'Họ và tên: Nguyễn Văn An',
      'Tên: An',
      'Ngoại ngữ: Tiếng Anh',
      'Vị trí: Kỹ sư phần mềm',
      'Dự án: Hệ thống quản lý dân cư',
      'Quan hệ khách hàng: 3 năm',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe('Vietnam, fix round 1: blood type, military service, dependants and photos', () => {
  const sensitive = [
    'Nhóm máu',
    'Nhom mau',
    'Nghĩa vụ quân sự',
    'Nghia vu quan su',
    'Tình trạng nghĩa vụ quân sự',
    'Tinh trang nghia vu quan su',
    'Đã hoàn thành nghĩa vụ quân sự',
    'NVQS',
    'Số con',
    'So con',
    'Con cái',
    'Con cai',
    'Số người phụ thuộc',
    'So nguoi phu thuoc',
    'Người phụ thuộc',
    'Ảnh 4x6',
    'Anh 4x6',
    'Ảnh chân dung',
    'Ảnh thẻ',
    'Ảnh',
    'Tuổi',
    'Tuổi của bạn',
  ];

  it('hands over, takes out and never keeps them', () => {
    for (const label of sensitive) {
      expect(reason(label), label).toBe('sensitive');
      expect(mayKeep(label, 'X'), label).toBe(false);
      expect(removed(`${label}: X`), label).toBe(true);
    }
    for (const label of [
      'Blood type',
      'Blood group',
      'Military service status',
      'Number of children',
    ])
      expect(reason(label, 'en'), label).toBe('sensitive');
  });

  it('hands over a personal tax code written with MST', () => {
    for (const label of ['MST cá nhân', 'MST ca nhan']) {
      expect(reason(label), label).toBe('id');
      expect(mayKeep(label, 'X'), label).toBe(false);
      expect(removed(`${label}: 8012345678`), label).toBe(true);
    }
  });

  it('never takes an ordinary field for one of them', () => {
    for (const label of [
      'Số con dấu',
      'Số điện thoại',
      'Kinh nghiệm quản lý nhóm',
      'Ảnh hưởng',
      'Ảnh hưởng của dự án',
      'Kỹ năng chỉnh sửa ảnh',
      'Quân sự hóa',
      'Giảm trừ gia cảnh',
    ])
      expect(reason(label), label).toBeNull();
    for (const line of ['Kỹ năng: chỉnh sửa ảnh', 'Số con dấu: 12', 'Ảnh hưởng: lớn'])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe('whole labels with a note in brackets', () => {
  it.each(['Số con (nếu có)', 'Số con (if any)', 'NVQS (nếu có)', 'Ảnh [bắt buộc]'])(
    '%s is left to the person and never kept',
    (label) => {
      expect(yourselfReason(label, 'vi', 'VN')).toBe('sensitive');
      expect(mayKeep(label)).toBe(false);
    },
  );
  it('a note alone is not a label', () => {
    expect(yourselfReason('(nếu có)', 'vi', 'VN')).toBeNull();
  });
});

describe('province-level fields', () => {
  it.each(['Tỉnh/Thành phố', 'Tỉnh / Thành phố', 'Tỉnh/TP', 'Tỉnh, thành phố', 'Tỉnh'])(
    '"%s" asks for the province, not the city',
    (label) => {
      expect(labelKey(label, 'vi')).toBe('region');
    },
  );
  it('"Thành phố" alone is still the city', () => {
    expect(labelKey('Thành phố', 'vi')).toBe('city');
  });
});
