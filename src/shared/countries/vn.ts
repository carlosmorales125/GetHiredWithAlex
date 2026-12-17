import type { CountryPack } from './schema';

/**
 * Vietnam. Forms are in Vietnamese, often in English. Labels are matched as whole words, and the
 * accents and đ are folded (`withoutLatinAccents`), so a form written without them ("So CCCD",
 * "Dan toc", "Dang vien") still counts. A short or general word an ordinary label also uses counts
 * only as the whole label: "CCCD" alone asks for the number, while "Địa chỉ theo CCCD" asks for
 * the address on the card, which Alex fills from the address marked as registered; "Hộ chiếu"
 * alone is the passport number, "Bạn có hộ chiếu không?" a question Alex answers.
 *
 * Decree 13/2023 (art. 2) counted political and religious views, health, racial and ethnic origin
 * and physical attributes as sensitive data, and birth date, sex, birthplace and hometown, marital
 * status, nationality, family relations and ID numbers as basic data; Decree 356/2025, under the
 * Personal Data Protection Law (91/2025), replaced it on 1 January 2026. Job applications in
 * Vietnam (the sơ yếu lý lịch) ask for most of them, and for the dates the person joined the
 * Communist Youth Union and the Party; the plan leaves all of them to the person. Blood type,
 * military service status, dependants and the photo are left to the person too, by Alex's own
 * rule for every country, although Decree 13 excludes blood type from sensitive data.
 */
export const VN_PACK: CountryPack = {
  code: 'VN',
  languages: ['vi'],
  formLanguages: ['vi', 'en'],
  idFields: [
    {
      // The personal identification number (số định danh cá nhân), twelve digits, on the căn
      // cước card (Identity Law 2023, from 1 July 2024), the CCCD before it, and the nine- or
      // twelve-digit CMND before that (valid to 31 December 2024). The shape check in
      // guards/private-details.ts (cccd) reads the same parts. Since 1 July 2025 it is a resident
      // individual's tax code too (Circular 86/2024/TT-BTC). The date and place of issue go with it.
      id: 'cccd',
      labels: {
        vi: [
          'Số CCCD',
          'Số CMND',
          'Số CCCD/CMND',
          'Số CMND/CCCD',
          'Số căn cước',
          'Số thẻ căn cước',
          'Số căn cước công dân',
          'Số thẻ căn cước công dân',
          'Số chứng minh nhân dân',
          'Số chứng minh thư',
          'Số định danh cá nhân',
          'Số định danh',
          'Mã định danh',
          'Mã định danh cá nhân',
          'Ngày cấp CCCD',
          'Nơi cấp CCCD',
          'Ngày cấp CMND',
          'Nơi cấp CMND',
          'Ngày cấp căn cước',
          'Nơi cấp căn cước',
        ],
        en: [
          'CCCD number',
          'CMND number',
          'Citizen ID number',
          'Citizen identity card number',
          'Vietnamese ID number',
          'Personal identification number',
        ],
      },
      exact: {
        vi: [
          'CCCD',
          'CMND',
          'CCCD/CMND',
          'CMND/CCCD',
          'Căn cước',
          'Căn cước công dân',
          'Thẻ căn cước',
          'Chứng minh nhân dân',
        ],
        en: ['CCCD', 'CMND'],
      },
    },
    {
      id: 'tax-code',
      labels: {
        vi: ['Mã số thuế', 'Mã số thuế cá nhân', 'Mã số thuế thu nhập cá nhân', 'MST cá nhân'],
        en: ['Personal tax code', 'Tax code', 'Tax identification number'],
      },
      exact: { vi: ['MST'] },
    },
    {
      // Social insurance (BHXH) and health insurance (BHYT) numbers.
      id: 'social-insurance',
      labels: {
        vi: [
          'Số sổ BHXH',
          'Số BHXH',
          'Mã số BHXH',
          'Mã BHXH',
          'Số sổ bảo hiểm xã hội',
          'Mã số bảo hiểm xã hội',
          'Số thẻ BHYT',
          'Mã số BHYT',
          'Số thẻ bảo hiểm y tế',
        ],
        en: ['Social insurance number', 'Social insurance book number', 'Health insurance number'],
      },
    },
    {
      // Number forms only: "Hạng GPLX" and "Bằng lái xe hạng" ask for the class.
      id: 'driving-licence',
      labels: {
        vi: ['Số giấy phép lái xe', 'Số GPLX', 'Số bằng lái xe', 'Số bằng lái'],
        en: ["Driver's license number", 'Driving licence number'],
      },
    },
    {
      id: 'passport',
      labels: {
        vi: ['Số hộ chiếu'],
        en: ['Passport number'],
      },
      exact: { vi: ['Hộ chiếu'] },
    },
  ],
  sensitiveQuestions: [
    {
      // The US id, so a US form's "Race/Ethnicity" still fills from the US answers there.
      // Vietnam's 54 ethnic groups (Kinh, Tày…); racial and ethnic origin are sensitive data.
      id: 'ethnicity',
      labels: {
        vi: ['Dân tộc', 'Chủng tộc'],
        en: ['Ethnic group'],
      },
    },
    {
      id: 'religion',
      labels: {
        vi: ['Tôn giáo', 'Tín ngưỡng'],
        en: ['Religion'],
      },
    },
    {
      // Membership of the Communist Party and the Ho Chi Minh Communist Youth Union, and the dates
      // the person joined: political views are sensitive data (plan ruling: left to the person).
      id: 'party',
      labels: {
        vi: [
          'Đảng viên',
          'Đoàn viên',
          'Ngày vào Đảng',
          'Ngày vào Đoàn',
          'Kết nạp Đảng',
          'Kết nạp Đoàn',
          'Ngày kết nạp Đảng',
          'Ngày kết nạp Đoàn',
          'Quan điểm chính trị',
        ],
        en: ['Party membership', 'Party member', 'Youth Union member', 'Political views'],
      },
    },
    {
      // The hometown (quê quán, nguyên quán), on the CCCD and left off the căn cước card.
      id: 'hometown',
      labels: {
        vi: ['Quê quán', 'Nguyên quán'],
        en: ['Hometown', 'Home town', 'Place of origin'],
      },
    },
    {
      id: 'birthplace',
      labels: {
        vi: ['Nơi sinh', 'Nơi đăng ký khai sinh'],
        en: ['Place of birth', 'Birthplace'],
      },
    },
    {
      id: 'date-of-birth',
      labels: {
        vi: [
          'Ngày sinh',
          'Sinh ngày',
          'Ngày tháng năm sinh',
          'Ngày, tháng, năm sinh',
          'Ngày/tháng/năm sinh',
        ],
        en: ['Date of birth', 'Birth date'],
      },
      exact: { en: ['DOB'] },
    },
    {
      id: 'age',
      labels: { vi: ['Năm sinh', 'Độ tuổi', 'Tuổi của bạn'] },
      exact: { vi: ['Tuổi'], en: ['Age'] },
    },
    {
      // The US id, as above. The sơ yếu lý lịch asks it as "Nam/Nữ".
      id: 'gender',
      labels: {
        vi: ['Giới tính'],
        en: ['Gender', 'Sex'],
      },
      exact: { vi: ['Nam/Nữ'] },
    },
    {
      id: 'marital-status',
      labels: {
        vi: ['Tình trạng hôn nhân'],
        en: ['Marital status'],
      },
      exact: { vi: ['Hôn nhân'] },
    },
    {
      // Health and physical attributes are sensitive data; blood type is left to the person by
      // Alex's own rule, although Decree 13 excludes it.
      id: 'body',
      labels: {
        vi: ['Tình trạng sức khỏe', 'Chiều cao', 'Cân nặng', 'Nhóm máu'],
        en: ['Health status', 'Height (cm)', 'Weight (kg)', 'Blood type', 'Blood group'],
      },
      // "Sức khỏe" alone: "Bảo hiểm sức khỏe" is a benefit.
      exact: { vi: ['Sức khỏe'], en: ['Height', 'Weight'] },
    },
    {
      // Vietnam has compulsory military service (NVQS); left to the person, as in Egypt.
      id: 'military-service',
      labels: {
        vi: [
          'Nghĩa vụ quân sự',
          'Tình trạng nghĩa vụ quân sự',
          'Đã hoàn thành nghĩa vụ quân sự',
          'Đã đi nghĩa vụ quân sự',
        ],
        // Not the bare English "Military service": a resume line about a veteran's service.
        en: ['Military service status', 'Military status'],
      },
      exact: { vi: ['NVQS'] },
    },
    {
      // Children and other dependants. "Số con" and "Người phụ thuộc" only as the whole label:
      // "Số con dấu" is a seal's number, "Giảm trừ người phụ thuộc" a tax allowance.
      id: 'dependants',
      labels: {
        vi: ['Con cái', 'Số người phụ thuộc', 'Số con hiện có'],
        en: ['Number of children', 'Dependants', 'Dependents', 'Number of dependants'],
      },
      exact: { vi: ['Số con', 'Người phụ thuộc'] },
    },
    {
      // The sơ yếu lý lịch has a 4×6 photo; Alex has none to give. A bare "Ảnh" only as the whole
      // label ("Ảnh hưởng" is influence, "chỉnh sửa ảnh" photo editing).
      id: 'photo',
      labels: {
        vi: ['Ảnh 4x6', 'Ảnh 3x4', 'Ảnh chân dung', 'Ảnh thẻ', 'Ảnh đại diện'],
        en: ['ID photo', 'Passport photo'],
      },
      exact: { vi: ['Ảnh', 'Hình ảnh'], en: ['Photo', 'Photograph'] },
    },
    {
      // The sơ yếu lý lịch's family section: the parents' names, years of birth and work.
      id: 'parents',
      labels: {
        vi: [
          'Họ và tên cha',
          'Họ tên cha',
          'Họ và tên mẹ',
          'Họ tên mẹ',
          'Họ và tên bố',
          'Họ tên bố',
          'Tên cha',
          'Tên mẹ',
          'Tên bố',
        ],
        en: ["Father's name", "Mother's name", "Parents' names"],
      },
    },
    {
      id: 'nationality',
      labels: {
        vi: ['Quốc tịch'],
        en: ['Nationality'],
      },
      // Only the whole label: "Citizenship status" on a US form asks about work authorization.
      exact: { en: ['Citizenship'] },
    },
  ],
  familyFirstLanguages: ['vi'],
  nameReading: false,
  // Forms ask for the permanent registered residence (thường trú, on the CCCD) apart from where
  // the person lives now (nơi ở hiện tại, tạm trú). Since 1 July 2025 addresses have two levels:
  // the province or city, then the commune, ward or special zone.
  address: { splitNumber: false, registered: true },
  usEqualOpportunity: false,
  // CareerLink: a photo is the norm for Vietnamese (and Japanese) companies; VietnamWorks lists
  // the date of birth in a CV's personal information (CareerLink: the year alone, or leave it out).
  // Only the review's note; no spot is left. A4.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://luatvietnam.vn/tin-phap-luat/y-nghia-12-chu-so-tren-the-can-cuoc-cong-dan-230-17670-article.html',
      read: '2026-12-17',
      covers:
        'The twelve-digit personal identification number (Decree 137/2015 art. 13, Circular 07/2016/TT-BCA art. 7 and appendix 1): province code (001–096), century and sex digit, two digits of the birth year, six random digits; example 037153000257. The Ministry of Public Security (bocongan.gov.vn) was read but has nothing on the card or the Identity Law',
    },
    {
      url: 'https://lsvn.vn/nhung-diem-moi-cua-luat-can-cuoc-co-hieu-luc-thi-hanh-tu-ngay-01-7-2024-1717141027-a144149.html',
      read: '2026-12-17',
      covers:
        "The Vietnam Bar Federation's journal on the Identity Law 2023 (in force 1 July 2024): the căn cước card drops the hometown, permanent residence and fingerprints and shows the place of birth registration and residence (art. 18); CCCD cards stay valid to their expiry, CMND to 31 December 2024 (art. 46). The law's text on thuvienphapluat.vn (403) and binhphuoc.gov.vn (refused) could not be read",
    },
    {
      url: 'https://thoibaotaichinhvietnam.vn/tu-172024-bo-thong-tin-que-quan-van-tay-tren-the-can-cuoc-142275.html',
      read: '2026-12-17',
      covers:
        'The căn cước card shows the personal identification number, place of birth registration and residence instead of the hometown and permanent residence; cards already issued stay valid',
    },
    {
      url: 'https://hatinh.gov.vn/vi/bai-viet/tu-172025-su-dung-so-dinh-danh-ca-nhan-thay-cho-ma-so-thue',
      read: '2026-12-17',
      covers:
        'Hà Tĩnh province: from 1 July 2025 taxpayers and the tax authority use the personal identification number instead of the tax code. That this is Circular 86/2024/TT-BTC is from search results',
    },
    {
      url: 'https://luatvietnam.vn/hanh-chinh/nghi-quyet-202-2025-qh15-cua-quoc-hoi-ve-viec-sap-xep-don-vi-hanh-chinh-cap-tinh-402728-d1.html',
      read: '2026-12-17',
      covers:
        'Resolution 202/2025/QH15: after the arrangement Vietnam has 34 provincial units, 28 provinces and 6 cities; the new provinces operate from 1 July 2025',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Subdivisions_of_Vietnam',
      read: '2026-12-17',
      covers:
        'Two levels since 1 July 2025, provinces (and centrally governed cities) and communes: 3,321 communal units, 687 wards (phường), 2,621 communes (xã) and 13 special zones (đặc khu); all district-level units ceased to exist. The Local Government Law 72/2025 (chinhphu.vn PDF) could not be read as text',
    },
    {
      url: 'https://viettimes.vn/11-thong-tin-du-lieu-ca-nhan-co-ban-va-10-thong-tin-du-lieu-ca-nhan-nhay-cam-can-bao-ve-post168361.html',
      read: '2026-12-17',
      covers:
        "Decree 13/2023 art. 2 as quoted by VietTimes: basic data (name, birth date, sex, birthplace, residence and hometown, nationality, photo, phone, CMND, personal ID, passport, driving licence, tax, social and health insurance numbers, marital status, family relations) and sensitive data (political and religious views, health in medical records except blood type, racial and ethnic origin, genetic data, physical attributes, sexual life, crimes, bank customer data, location). The decree's own text (hethongphapluat.com) could not be read",
    },
    {
      url: 'https://luatvietnam.vn/legal-updates/the-latest-law-on-personal-data-protection-and-the-guiding-documents-892-106778-article.html',
      read: '2026-12-17',
      covers:
        'The Personal Data Protection Law 91/2025/QH15 took effect on 1 January 2026, with Decree 356/2025/ND-CP, which supersedes Decree 13/2023 and adjusts the lists of basic and sensitive data. Its lists could not be read (thuvienphapluat.vn 403; EY: health status in general, images of ID cards and bank data are now sensitive)',
    },
    {
      url: 'https://luatvietnam.vn/bieu-mau/mau-so-yeu-ly-lich-571-19437-article.html',
      read: '2026-12-17',
      covers:
        "The sơ yếu lý lịch (personal history) of Vietnamese job applications: a 4×6 photo, name, Nam/Nữ, date and place of birth, hometown (nguyên quán), permanent registered residence, current residence, phone, ethnic group, religion, ID number with date and place of issue, joining the Youth Union and the Party, and the parents' names, years of birth and work",
    },
    {
      url: 'https://www.careerlink.vn/cam-nang-viec-lam/viet-cv-resume/cach-viet-thong-tin-ca-nhan-trong-cv',
      read: '2026-12-17',
      covers:
        "CareerLink (a Vietnamese job board) on a CV's personal information: a photo is the norm for Vietnamese and Japanese companies, not for British, American or Australian ones; never the CCCD/CMND number; the year of birth or no birth date; no ethnic group or religion; marital status only when asked; the address as district and city",
    },
    {
      url: 'https://www.vietnamworks.com/wowcv',
      read: '2026-12-17',
      covers:
        "VietnamWorks' CV guide: personal information holds the full name, date of birth, phone, current address, email and social profiles. Neither VietnamWorks' nor TopCV's application forms could be read (sign-in, 403); TopCV's CV guide and privacy policy returned 403",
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
