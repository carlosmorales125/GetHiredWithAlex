import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { within } from '../speed';

// One rule for the ID names of Spain, Mexico, Argentina, Chile, Colombia and Peru. Every number is
// made up to fit the shape; none is a real person's.
const never = (answer: string, question = 'Anything') => isNeverKept(question, answer);
/** Refused as an answer, and its last line dropped from a resume. */
const refused = (text: string) => {
  expect(never(text), `kept: ${text}`).toBe(true);
  const last = text.split('\n').at(-1)!;
  expect(removeForbidden(`${text}\nFin`).split('\n'), `imported: ${text}`).not.toContain(last);
};
const kept = (text: string) => {
  expect(never(text), `refused: ${text}`).toBe(false);
  expect(removeForbidden(text), `dropped: ${text}`).toBe(text);
};

describe('a number near an ID name', () => {
  it('is refused in any grouping', () => {
    for (const text of [
      'Pasaporte PAB 123456',
      'Pasaporte: PAB 123456',
      'RFC GODE 561231',
      'DNI (2020) 5436-2315',
      'DNI 5436 2315',
      'DNI en vigor, 5 436 231 5',
      'NIE en vigor, X 2 482 300',
      'INE vigente 1234 5678 90123',
      'DNI vigente 45-678-912',
      'DNI vigente 45/678/912',
      'Cédula vigente de Bogotá 1-012-345-678',
      'CUIL del titular: 20 1234 5678 9',
      'RUT de la persona: 12 531 909',
      'CC+1012345678',
      '45678912DNI',
      'Nro.DNI 45678912',
      'N.DNI 45678912',
      'Doc.NIT 900123456',
      'Núm.Pasaporte AB123456',
      'TI 12 1.012.345.678',
      "DNI vigente 45'678'912",
      'Ced.Ciudadania, cédula:52123456',
    ])
      refused(text);
  });

  it('is refused with the name before or after it, however they are joined', () => {
    for (const joiner of [' | ', '\t', ' - ', ' – ', ': ', ' es ', ' es el ', ' n.º ', ' Nro. '])
      for (const [name, number] of [
        ['DNI', '5436-2315'],
        ['NIE', 'X 2482300'],
        ['Cédula', '1012345678'],
        ['RUC', '20 512 333 797'],
        // Written as a phone is, but right beside the name.
        ['NIT', '900 123 456'],
        ['Cédula', '98765 43210'],
      ])
        refused(`${name}${joiner}${number}`);
    for (const text of ['30123456 (DNI)', '3012-3456 (DNI)', '900 123 456 (NIT)', '45678912 | DNI'])
      refused(text);
  });

  it('is refused under a heading, or with the name alone on a line above', () => {
    for (const text of [
      'Documento\tCiudad\n30.123.456\tRosario',
      'DNI | Ciudad\n30.123.456 | Rosario',
      'DNI | Ciudad\n30-123-456 | Rosario',
      'DNI\n45-678-912',
      'DNI\n45/678/912',
      'Ana Ruiz, DNI\nLima\n45-678-912',
      'NIT\n900 123 456',
      'Name | Account number\nAna | 12345678901',
      'Account number\n12345678901',
      'Nombre | Pasaporte\nAna | PAB 123456',
    ])
      refused(text);
  });

  it('is kept only when it is written as a phone, not right beside the name', () => {
    for (const phone of [
      '(85) 98765-4322',
      '98765 43210',
      '11 3456-7890',
      '912 345 678',
      '912-345-678',
      '912 34 56 78',
      '55 1234 5678',
      '+91 98765 43210',
      '+44 7700 900123',
      '+1 (404) 555-0142',
      'Tel. 612345678',
    ]) {
      kept(`DNI, NIT y RUC en vigor, ${phone}`);
      kept(`Contador, NIT y RUC\n${phone} | ana@example.com`);
      // The phone lets off only itself.
      refused(`DNI en vigor, ${phone} 54362315`);
      refused(`DNI en vigor, ${phone}, 54 362 315`);
    }
    for (const text of [
      'DNI 912 345 678',
      'DNI: 912 34 56 78',
      'DNI / Teléfono: 612345678',
      'DNI, cel. 612345678',
      'DNI en vigor +54362315',
      'Nombre, CC+1012345678',
    ])
      refused(text);
  });

  it('keeps every country’s phones near a name that is also a word', () => {
    for (const name of [
      'Word, Excel, PPT',
      'Fortaleza - CE',
      'B.Tech, NIT Trichy',
      'Analista de TI',
    ])
      for (const phone of [
        '404 555 0142',
        '404-555-0142',
        '404.555.0142',
        '020 7946 0958',
        '06 12 34 56 78',
        '030 1234 5678',
        '9123 4567',
        '85 98765-4322',
        '98765-4322',
        '9876543210',
        '080 2345 6789',
      ])
        kept(`${name}\n${phone} | ana@example.com`);
    // Right beside the name, or written as an ID, it is one.
    for (const text of ['PPT: 1234567', 'PPT vigente 1.234.567', 'NIT del titular 1012345678'])
      refused(text);
    for (const text of [
      'NIT: 98765 43210',
      'CC vigente 1-012-345-678',
      'NIT del titular\n52.123.456',
    ])
      refused(text);
  });

  it('keeps ordinary lines near a name that is also a word, a place or a college', () => {
    for (const text of [
      'Fortaleza - CE\n(85) 98765-4322 | joao@example.com',
      'Fortaleza - CE\n85987654322',
      'Fortaleza - CE\n60115170',
      'Fortaleza - CE, 85987654322',
      'Fortaleza - CE, 60115170',
      'B.Tech, NIT Trichy\n+91 98765 43210',
      'Analista de TI\n11 3456-7890',
      'Actualicé el RUC de 250000 contribuyentes',
      'Implemented RFC 7231 for 2500000 users',
    ])
      kept(text);
    const lines = 'CC: Maria Silva\nBuilt BI dashboards for 250000 users';
    expect(removeForbidden(lines)).toBe(lines);
  });

  it('ignores the digits of a real email address or link, not of what only looks like one', () => {
    kept('DNI en vigor\nana45678912@example.com');
    kept('DNI en vigor\nlinkedin.com/in/ana-45678912');
    kept('DNI en vigor\nhttps://example.com/ana/45678912');
    for (const text of [
      'Ced.Ciudadania/cédula:52123456',
      'DNI vigente, Nro.Doc/45678912',
      'DNI vigente, 45678912/ana@example.com',
      'DNI:45678912@example.com',
    ])
      refused(text);
  });

  it('lets off a count of things, but not right after the name', () => {
    for (const text of [
      'Emails with 12000000 people in CC',
      'Trámites de DNI para 12000000 personas',
      'Trámites de DNI para 1.200.000 usuarios',
    ])
      expect(never(text), text).toBe(false);
    refused('DNI 45678912 personas');
    refused('DNI vigente 45678912, personas a cargo: 2');
  });
});

describe('numbers with a check digit', () => {
  it('a CLABE in groups of three is refused only near its name', () => {
    // Starts 646 and its tenth digit is 6 to 9, so each half looks like a Spanish phone.
    const seventeen = '64618011060000124';
    const sum = [...seventeen].reduce(
      (total, digit, at) => total + ((Number(digit) * [3, 7, 1][at % 3]!) % 10),
      0,
    );
    const clabe = seventeen + String((10 - (sum % 10)) % 10);
    const threes = clabe.match(/\d{3}/g)!;
    for (const joiner of [' ', '-', '.'])
      for (const name of ['CLABE interbancaria: ', 'CLABE vigente '])
        refused(`${name}${threes.join(joiner)}`);
    // Two phones clearly apart stay.
    const [one, two] = [threes.slice(0, 3).join(' '), threes.slice(3).join(' ')];
    for (const text of [`${one} / ${two}`, `${one}/${two}`, `${one} - ${two}`])
      expect(never(text), text).toBe(false);
    const unbroken = `${clabe.slice(0, 9)} ${clabe.slice(9)}`;
    expect(removeForbidden(unbroken)).toBe(unbroken);
  });

  it('two Mexican phones never pass for an old Spanish account', () => {
    for (let n = 0; n < 500; n++) {
      const four = (seed: number) => String((n * 7919 * seed + 104729) % 10000).padStart(4, '0');
      const text = `55 ${four(1)} ${four(2)} / 55 ${four(3)} ${four(5)}`;
      expect(never(text, 'Teléfono'), text).toBe(false);
    }
  });

  it('a UUID made of digits is no account', () => {
    const uuid = '12345678-0000-4000-8000-000000000000';
    expect(removeForbidden(uuid)).toBe(uuid);
  });

  it('keeps pay ranges with spaces, only in a field for pay', () => {
    for (const range of ['1 500 000-1 800 000', '2 500 000 - 3 000 000'])
      expect(never(range, 'Pretensión salarial'), range).toBe(false);
    refused('CC 1 500 000');
  });
});

describe('long lines', () => {
  it('are read in well under a second', () => {
    for (const line of [
      ' '.repeat(30_000),
      `DNI${' '.repeat(30_000)}x`,
      '1'.repeat(30_000),
      'a'.repeat(30_000),
      '1 '.repeat(15_000),
      `DNI ${'1 '.repeat(15_000)}`,
      `DNI vigente ${'912 345 678 '.repeat(2_500)}`,
      `DNI ${'2019 '.repeat(6_000)}`,
      `DNI ${'1.'.repeat(15_000)}`,
      `DNI ${'a.'.repeat(15_000)}`,
      `DNI ${'a-'.repeat(15_000)}`,
      `DNI ${'a1-'.repeat(10_000)}`,
      `DNI ${'- '.repeat(15_000)}`,
      `DNI ${'$ '.repeat(15_000)}`,
      `DNI vigente${'\t'.repeat(30_000)}`,
      'DNI | 912 345 678\n'.repeat(3_000),
      `DNI 12345678 | ${'1/1/2019 '.repeat(40)}x`,
      `DNI vigente ${'1/1/2019 '.repeat(3_000)}x`,
    ]) {
      const started = performance.now();
      removeForbidden(line);
      expect(performance.now() - started, `${line.slice(0, 20)}…`).toBeLessThan(within(1000));
    }
  });
});

/** Runs of digits that look random and are the same every time. */
let seed = 7;
const digitsFor = (shape: string) =>
  shape.replace(/#/g, () => {
    seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648;
    return String(Math.floor((seed / 2_147_483_648) * 10));
  });

describe('ordinary lines', () => {
  it('of 22 short resumes from many countries stay', () => {
    const resumes = readFileSync(
      new URL('../fixtures/resumes/ordinary-lines.txt', import.meta.url),
      'utf8',
    )
      .split(/^====$/m)
      .map((resume) => resume.trim());
    expect(resumes).toHaveLength(22);
    const lost = resumes.flatMap((resume) => {
      const left = removeForbidden(resume).split('\n');
      return resume.split('\n').filter((line) => {
        const at = left.indexOf(line);
        if (at >= 0) left.splice(at, 1);
        return at < 0;
      });
    });
    // These went before the six countries' IDs were read too.
    expect(lost).toEqual([
      // A British criminal record certificate's number, an ID since the United Kingdom's pack.
      'DBS certificate 001234567890',
      'NIT, Warangal - 506004',
      'NIT - 620015',
      'Contador, RFC y facturación, 02/2015 - 08/2019',
    ]);
  });

  it('with one or two phones of any country stay, by no chance of a check digit', () => {
    const lost: string[] = [];
    for (const phone of [
      '06 ## ## ## ##',
      '06.##.##.##.##',
      '404-555-####',
      '1-404-555-####',
      '404555####',
      '020 7### ####',
      '0171 #######',
      '030 #######',
      '98### #####',
      '85 9####-####',
      '0917 ### ####',
      '6## ### ###',
      '55 #### ####',
      '300 ### ####',
      '0300-#######',
      '090-####-####',
      '138 #### ####',
      '138########',
      '8-9##-###-##-##',
      '27 82 ### ####',
    ])
      for (const joiner of [null, ' / ', ' - ', ', ', ' '])
        for (let n = 0; n < 60; n++) {
          const line =
            joiner === null ? digitsFor(phone) : `${digitsFor(phone)}${joiner}${digitsFor(phone)}`;
          if (removeForbidden(line) !== line) lost.push(line);
        }
    expect(lost).toEqual([]);
  });

  it('with dates, pay or a number of another kind stay', () => {
    for (const text of [
      'Engineer, Acme, 03/2006 - 11/2017',
      'Nurse, 04/2010 - 04/2016',
      '0917 262 5794 / 0917 410 4809',
      '1 800 000 - 7 100 000',
      '0692626524 - 6 rue Victor Hugo',
      'License 1079017-4',
      'linkedin.com/in/ana-ruiz-40917739a',
      'Kitchen work: pain cuit, 350000 pièces',
      'Certificação CREA-CE 061234567-8',
      'Hindu College, C.C. Road, Delhi 110007',
      'Graphic Designer | Adobe CC | 4045550142 | james@example.com',
      'California Baptist University (CBU)\n404-555-0142',
      'Crown Castle (CCI)\n4045550142',
      'ILE-IFE\n612345678',
      'NSS volunteer\n0803 123 4567',
      'Office of the DNI\n4045550142',
      'Licencia de conducir B1\n300 123 4567',
      'Cuenta con coche propio\n5512345678',
      'Unterricht nie ausgefallen, 2482300',
      'Geburtshilfe seit 01.03.2019',
      'Newborn unit, 12/03/2019',
      'DNI en vigor 5436 2315',
    ])
      kept(text);
    // Near its name each is one.
    for (const text of ['RUT o licencia 1079017-4', '1079017-4', 'NIE X2482300', 'Nie: X2482300'])
      refused(text);
  });
});

describe('the other names of an ID', () => {
  it('are read right beside the number', () => {
    for (const text of [
      ...[
        'Documento 30123456',
        'Doc. 30.123.456',
        'Nro. Doc. 30123456',
        'Tipo y Nro Doc: 30.123.456',
      ],
      ...['DOC. IDENTIDAD 45678912', 'Documento Identidad: 45678912', 'Mi documento es 30123456'],
      ...[
        'Identificación 1012345678',
        'Identificada con 52.123.456 de Bogotá',
        'Identidad: 45678912',
      ],
      ...['cc 1012345678', 'cc. 52.123.456', 'Céd. 52.123.456', 'Ced: 1012345678'],
      ...['Cta Cte Nº 0012345678', 'Cta. corriente 123456789', 'CuentaRUT 12345678'],
      ...['Cta. BCP 193-12345678-0-12', 'Caja de ahorro 4012345-6 001-2', 'Cuenta BBVA 0118359719'],
      ...['Código interbancario: 00219300123456789012', 'Bancolombia ahorros 123-456789-01'],
      ...['Licencia nacional de conducir B1 30123456', 'Permiso de conducción: 45678912'],
      ...[
        'Registro de conducir 30.123.456',
        'Pase de conducir 52123456',
        'Lic. conducir A-I Q45678912',
      ],
      ...['Licencia federal de conductor LFD01234567', 'Licencia: Q45678912', 'Carnet B: 45678912'],
      ...['N.S.S. 12345678901', 'No. S.S. 12345678901', 'SS: 28/12345678/99'],
      ...['Núm. Seg. Social: 28/1234567899', 'Número de afiliación: 28 12345678 99'],
      ...['IDMEX 1234567890', 'L.E. 7.123.456', 'LE 7123456', 'Libreta cívica 5123456'],
      ...['C.I. 8.123.456', 'Carnet 12.345.678', 'Carnet Ext. 001234567', 'CPP 123456789'],
      ...[
        'C.U.S.P.P. 582461MCGVR5',
        'CUSPP 582461 MCGVR 5',
        'Autogenerado EsSalud: 8506150RFAAM001',
      ],
      ...['Tarjeta sanitaria: BBBBBBBBQR648597', 'Número de soporte: BAA000589', 'TIE: E12345678'],
      ...[
        'D . N . I . 30 . 123 . 456',
        'C . C . 52 . 123 . 456',
        'Obra social N.º afiliado 301234560012',
        '45678912-s',
      ],
      ...['12 345 678-5', 'Mi run es 12345678', 'IBAN ES9121000418450200051332'],
      'Tarjeta de débito 4152 3133 1234 5676',
    ])
      refused(text);
  });

  it('are read when all labels come first and all values later, as in a PDF', () => {
    refused('Nombre\nDNI\nDomicilio\nTeléfono\nEmail\n\nAna Ruiz\n30.123.456');
    refused(
      'Nombre\nDNI\nFecha de alta\nDirección\nTeléfono\nCorreo\nAna Ruiz\nCalle 1\n612345678\n45678912',
    );
    // A phone, a number in a line of text, and one with no such label stay.
    kept('DNI\nCiudad\nCorreo\nTeléfono\nAna Ruiz\n9123 4567');
    kept('DNI\nCiudad\nCorreo\nTeléfono\nAna Ruiz\nCertificado 45678912');
    kept('Office of the DNI\nCiudad\nCorreo\nTeléfono\nAna Ruiz\n45678912');
  });
});

describe('a birth date', () => {
  it('is refused beside its label, with or without a colon', () => {
    for (const text of [
      'Fecha de nacimiento: 12/03/1990',
      'Fecha de Nacimiento 12/03/1983',
      'Fecha Nacimiento 12-3-83',
      'F. Nac. 12/03/1985',
      'F.N. 12/03/1990',
      'Nac.: 12/03/1983',
      'Nací el 31 de diciembre de 1956',
      'Nacida el 12/03/1990 en Madrid',
      'DOB 12/03/1990',
      'Date of birth: March 12, 1990',
      'Data de nascimento 12/03/1990',
      'Née le 12 mars 1990',
      'Geburtsdatum 12.03.1990',
      'Дата рождения 12.03.1990',
    ])
      refused(text);
    // Only its own part of the line goes.
    expect(removeForbidden('Jane | Born: 1988-03-14 | Austin')).toBe('Jane | Austin');
  });

  it('is no other date near a word for birth', () => {
    for (const text of [
      'Geburtshilfe, 01.03.2019 - 31.12.2020',
      'Birthday party planner, 12/03/2019',
      'Taught the parents of 40 newborns, 12/03/2019',
    ])
      expect(never(text), text).toBe(false);
  });
});

describe('A certificate number that looks like a DNI', () => {
  it('stays, while a DNI with its letter is still found', () => {
    for (const line of [
      'Certificate 13491658L',
      'AWS Solutions Architect, Certificate No. 13491658L, 2021',
      'RN License #13491658L',
      'Credential ID 13491658L',
    ]) {
      expect(removeForbidden(line), line).toBe(line);
      expect(isNeverKept('Certifications', line), line).toBe(false);
    }
    for (const line of [
      'Ana Ruiz 13491658L',
      'Ana Ruiz | 13491658L | ana@example.com',
      'DNI 13491658L',
      'Permiso de conducir 13491658L',
      '13491658-L',
    ])
      expect(removeForbidden(line), line).toBe('');
  });
});

describe('IDs beside other text (security review of the merge)', () => {
  it('are found', () => {
    for (const line of [
      'Date of birth: 12/03/1990 - Madrid',
      'Fecha de nacimiento: 12/03/1990 - 612 345 678',
      'Mi número es 12531909-2',
      'Juan Soto, 12531909-2, Santiago',
      'Juan Soto (12531909-2)',
      'ana@example.com,54362315K',
      'ana@example.com/54362315K',
      'ana@example.com;12.531.909-2',
      'linkedin.com/in/ana,54362315K',
    ]) {
      expect(removeForbidden(line), line).toBe('');
      expect(never(line), line).toBe(true);
    }
    expect(removeForbidden('DNI\nMi número: 30123456\n30123457\nMesero')).toBe('DNI\nMesero');
  });
  it('and ordinary lines stay', () => {
    for (const line of [
      'Hebamme, 01.03.2019 - 31.12.2020',
      'License 1079017-4, issued 2021',
      'linkedin.com/in/ana-ruiz-40917739a',
      'https://example.com/a-b/40917739a',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });
});

it(
  'reads rows of repeated signs and words quickly, wherever an ID name is',
  () => {
    const parts = [
      ...[
        '$',
        '€',
        '£',
        'S/',
        'S/.',
        '(2020)',
        '(',
        ')',
        '#',
        '.',
        '-',
        '–',
        '_',
        '=',
        '*',
        '/',
        '|',
        '° ',
      ],
      ...[
        'n° ',
        'n.º ',
        'n o ',
        'no ',
        'es ',
        'el ',
        'mi ',
        'tel. ',
        'cel ',
        'US$',
        'Bs. ',
        'Bs',
        'USD ',
        'COP $',
        'pesos ',
      ],
      ...[
        '1/1/2019 ',
        '$ 1.000 ',
        '1 ',
        '12.',
        '+57 ',
        'DNI ',
        'CC ',
        'a@b.',
        'x.co/',
        'Número ',
        'de ',
      ],
    ];
    const slow: string[] = [];
    for (const part of parts)
      for (const name of [
        'DNI',
        'Tarjeta de identidad',
        'CC',
        'DPI',
        'CUI',
        'NIT',
        'No. de afiliación al IGSS',
        'Cédula',
        'Ced.',
        'DIMEX',
        'NITE',
        'Número de asegurado',
        'Cuenta monetaria',
        'C.I.',
        'CI',
        'RNC',
        'NUA',
        'Libreta de servicio militar',
        'Date of birth',
        'Certificate',
        ...['RUC', 'RUT', 'Credencial cívica', 'Libreta de conducir'],
        ...[
          'DUI',
          'Número de identidad',
          'RTN',
          'INSS',
          'Seguro social',
          'RIF',
          'V-',
          'Pago móvil',
        ],
        ...['Carnet de la Patria', 'C.I.C.', 'IHSS', 'NUP'],
      ])
        for (const line of [
          `${name} ${part.repeat(300)} x 12345678`,
          `12345678 x ${part.repeat(300)} ${name}`,
        ]) {
          const time = () => {
            const start = performance.now();
            removeForbidden(line);
            never(line);
            return performance.now() - start;
          };
          let took = time();
          // A slow line is slow every time; a busy CI machine is slow once.
          for (let again = 0; again < 2 && took > 500; again++) took = Math.min(took, time());
          if (took > 500) slow.push(`${name}, ${part}: ${Math.round(took)} ms`);
        }
    expect(slow).toEqual([]);
  },
  within(120_000),
);

describe('A phone below an ID that has its number (resume headers)', () => {
  const phones = [
    ...['71234567', '7123-4567', '22223344', '3001234567', '912345678', '987654321', '612345678'],
    ...['099123456', '0991234567', '8095550142', '(829) 555-0142', '+591 71234567'],
  ];
  it('stays, on its own line, after its word or beside an email address', () => {
    for (const id of [
      ...[
        'DNI: 45678912',
        'DNI\n45678912',
        'C.I.: 4567890 LP',
        'C.I.\n4567890',
        'Cédula: 1012345678',
      ],
      ...[
        'Cédula 1-1234-5678',
        'Cédula de identidad: 4567890',
        'C.C. 1012345678',
        'CI: 1.234.567-8',
      ],
      ...[
        'Documento de identidad: 45678912',
        'Documento de identidad\n45678912',
        'DPI: 1234 56789 0101',
      ],
    ])
      for (const phone of phones)
        for (const contact of [phone, `Tel. ${phone}`, `${phone} | ana@example.com`]) {
          const kept = removeForbidden(`Ana Ruiz\n${id}\n${contact}\nVendedora`).split('\n');
          expect(kept, `${id} / ${contact}`).toContain(contact);
          expect(kept.join(' '), id).not.toMatch(/45678912|4567890|1012345678|1-1234-5678|1\.234/);
        }
  });
  it('stays after its word below a bare name too', () => {
    for (const name of ['DNI', 'C.I.', 'CI', 'Cédula', 'Documento de identidad', 'DPI'])
      for (const phone of phones)
        expect(removeForbidden(`${name}\nTel. ${phone}`), name).toContain(phone);
  });
});

it('reads codes and cédulas in spaces below their names (security review)', () => {
  for (const id of [
    'Autogenerado\n8506150RFAAM001',
    'C.I.\n1 234 567 2',
    'C.I.\nAna Ruiz\n1 234 567 2',
  ])
    expect(removeForbidden(id), id).not.toMatch(/8506150|1 234 567/);
  expect(never('Autogenerado\n8506150RFAAM001')).toBe(true);
});

describe('the 2.1.0 review', () => {
  it.each([
    ['DNI o pasaporte\n45678912\n', 'Tel. 01 873 1326'],
    ['Cédula / Pasaporte\n1714307103\n', 'Tel. 02 237 9499'],
    ['C.I. / Pasaporte\n4567890 LP\n', 'Tel. 2 2712345'],
  ])('keeps the landline below %j', (text, phone) => {
    expect(removeForbidden(text + phone)).toContain(phone);
  });

  it('takes one number for a name in brackets', () => {
    const text = 'Documento de identidad (DNI)\n45678912\n01 234 5678';
    expect(removeForbidden(text)).toContain('01 234 5678');
  });

  const kept = (text: string) => removeForbidden(text) === text;
  it.each([
    'Found an odds ratio of 1.45 (95% CI 1.12-1.88) in 12,400 patients',
    'RR 2.10, 95% CI: 1.45-3.02',
    'Incidence 3.45 (CI: 2.95 - 4.05)',
    'GitLab CI 16.11.2',
    'Jenkins CI 2.401.3',
    'CI 45,000 jobs a month',
    'CI for 12,000,000 builds',
    'CI, 1,200,000 tests per day',
    'CI-12345 fix flaky tests',
    'Pigments: CI 77491, CI 77492',
    'Abidjan CI 22445566',
    'Abidjan CI, tél. 07070707',
    'Abidjan, CI | 07070707',
    'Abidjan CI 07 07 07 07',
    'Grant No. 001-1234567-8',
    'Case No. 001-1234567-8',
    'Auxiliar administrativa, Seguridad Social, 912 345 678',
    'Referencia: Ana Gil, Seguridad Social, 612 345 678',
    'Licencia B | 612 345 678',
    'Licencia B, Tel. 612345678',
    'Licencia clase B - 912345678',
    'Ana Ruiz | Licencia B | 912345678 | ana@example.com',
    'Permiso de conducir B\n612 345 678',
    'Licencia de conducir A2\n987654321',
    'Brevete A-I\n987654321',
    'Referencia | Carnet | Teléfono\nLuis | B | 71234567',
    'Nombre | CI | Tel.\nAna | en trámite | 71234567',
    'Nombre | Tel. | CI\nAna | 71234567 | sí',
    'Referencia | RNC | Teléfono\nLuis | - | 212555018',
    'Enfermera, IESS, 0962345678',
    'Ejecutiva de cuenta Banco Unión, 71234567',
    'CI 250000 tests',
    'CI (1234567 builds)',
    'Daloa, CI 32445566',
    'Abidjan 01 CI 22445566',
    'Referencia: Ana Gil, Seguro Social, tel. 01 234 5678',
    'Referencia: Ana Gil, Seguridad Social, 022345678',
  ])('keeps %s', (line) => {
    expect(kept(line)).toBe(true);
    expect(never(line)).toBe(false);
  });

  it.each([
    ['DNI: 45678912 - RUC:\n20512333797', '20512333797'],
    ['DNI: 45678912, Pasaporte:\n123456789', '123456789'],
    ['C.C. 1.012.345.678 de Bogotá, libreta militar\n1012345679', '1012345679'],
    ['CC 1012345678, cuenta de ahorros Bancolombia\n12345678901', '12345678901'],
    ['RUT: 12.345.678-5 - Cuenta vista:\n1234567890', '1234567890'],
    ['C.I. 4567890 LP, pasaporte\nA123456', 'A123456'],
    ['Cédula: 001-1234567-8 Pasaporte:\nRD1234567', 'RD1234567'],
    ['Cel. 987654321 - DNI\n45678912', '45678912'],
    ['Celular: 3001234567 - C.C.\n1012345678', '1012345678'],
    ['Cel. 71234567, carnet de identidad\n4567890', '4567890'],
    ['DNI\nPasaporte\n45678912\nAAB123456', 'AAB123456'],
    ['C.C.\nLibreta militar\n1012345678\n1012345679', '1012345679'],
    ['Cédula\nNIT\n1012345678\n900123456', '900123456'],
    ['RUT\nCuenta corriente\n12.345.678-5\n001234567890', '001234567890'],
    ['DNI / Pasaporte:\n45678912\nAAB123456', 'AAB123456'],
    ['Cédula\nPasaporte\n1714307103\nA1234567', 'A1234567'],
    ['C.I.\nPasaporte\n1.234.567-2\nC123456', 'C123456'],
    ['Nombre | CI | Celular\nAna | 4567890 | 71234567', '4567890'],
    ['Nombre | CI | Tel.\nAna | 12345672 | 099123456', '12345672'],
    ['Nº | CI | Nombre\n1 | 4567890 | Ana', '4567890'],
    ['Nombre | NIT | Tel.\nAna | 1234567-9 | 5123-4567', '1234567-9'],
    ['Nombre | DPI | Tel.\nAna | 2345 67890 1401 | 5123-4567', '67890'],
    ['Nombre | NSS | Tel.\nAna | 123456789 | 8095551234', '123456789'],
    ['IESS 1714307103', '1714307103'],
    ['Carnet de discapacidad 1714307103', '1714307103'],
    ['Certificado de votación No. 1714307103', '1714307103'],
    ['Licencia profesional tipo E 1714307103', '1714307103'],
    ['Nº afiliado BPS 1234567', '1234567'],
    ['C.I. 112340567', '112340567'],
    ['Identificación\n112340567', '112340567'],
    ['Licencia B1 1-1234-0567', '0567'],
    ['Licencia B1: 112340567', '112340567'],
    ['Ced. jurídica 3-101-123456', '123456'],
    ['Carnet\n4567890 LP', '4567890'],
    ['Número de carnet\n4567890', '4567890'],
    ['Licencia categoría B No. 4567890', '4567890'],
    ['CED. 00112345678', '00112345678'],
    ['CED 40212345678', '40212345678'],
    ['C.I. 00112345678', '00112345678'],
    ['Documento de identidad\n00112345678', '00112345678'],
    ['Registro Nacional de Contribuyentes 131246796', '131246796'],
    ['NSS\n123456789', '123456789'],
    ['Seguridad Social 123456789', '123456789'],
    ['Licencia de conducir\n00112345678', '00112345678'],
    ['IGSS\n234567890', '234567890'],
    ['Número de afiliado IGSS 12345678', '12345678'],
    ['Documento\n2345678901401', '2345678901401'],
    ['Cuenta Banco Guayaquil 0012345678', '0012345678'],
    ['Cuenta Itaú 1234567', '1234567'],
    ['Cuenta Banreservas 2001234567', '2001234567'],
    ['Tarjeta de identidad\n99010112345', '99010112345'],
    ['C.C.: 1012345678\nLicencia de conducción\n1012345676', '1012345676'],
    [
      'Nombre\nCédula de identidad\nPasaporte\nCiudad\nAna Ruiz\n12.345.678-5\nP12345678',
      'P12345678',
    ],
    ['Nombre\nCédula\nPasaporte\nCiudad\nAna Ruiz\n001-1234567-8\nRD1234567', 'RD1234567'],
    ['Nombre\nC.I.\nPasaporte\nCiudad\nAna Ruiz\n4567890 LP\nA123456', 'A123456'],
    ['IGSS\nPasaporte\n234567890\n234567891', '234567891'],
    ['Pasaporte RD1234567 - RNC:\n131246796', '131246796'],
    ['Pasaporte A123456 - NUA:\n36984512', '36984512'],
    ['Cédula: 1012345678 - RUT:\n52123456', '52123456'],
    ['C.I. 1-1234-0567', '0567'],
    ['Cédula | Número\nBogotá | 1012345678', '1012345678'],
    ['Celular\nC.I.\n71234567\n4567890', '4567890'],
    ['Teléfono\nDNI\nCorreo\n12345678\n45678912\na@b.com', '45678912'],
    ['Celular\nCédula\n0991234567\n1714307103', '1714307103'],
    ['Celular\nDPI\n51234567\n2345678901401', '2345678901401'],
    ['DNI: 45678912 - Pasaporte (vence 2030)\nAAB123456', 'AAB123456'],
    ['DNI: 45678912, Pasaporte vigente hasta 2030:\n123456789', '123456789'],
    ['CC 1012345678 - Pasaporte 2019\nAB123456', 'AB123456'],
    ['DNI 45678912, brevete A-I\nQ45678912', 'Q45678912'],
    ['DNI 45678912, licencia de conducir A2\nQ45678912', 'Q45678912'],
    ['Pasaporte vigente 987654321', '987654321'],
    ['Documento: 2345678901401', '2345678901401'],
    ['Identificación: 00112345678', '00112345678'],
    ['CI: 112340567', '112340567'],
    ['CI: 40212345678', '40212345678'],
    // A date, or a second phone, between the labels and the ID's number.
    ['Fecha de nacimiento\nCelular\nDNI\n12/03/1990\n987654321\n45678912', '45678912'],
    ['Fecha\nCelular\nC.I.\n12/03/2019\n71234567\n4567890', '4567890'],
    ['Celular\nTeléfono\nC.I.\n71234567\n71234568\n4567890', '4567890'],
    ['Celular\nTeléfono\nCédula\n88123456\n88123457\n112340567', '112340567'],
    ['Mi pasaporte americano es 678901234', '678901234'],
    ['Documento de identidad de Ana 987654321', '987654321'],
    ['DNI | Fecha de emisión\n12/03/2019 | 45678912', '45678912'],
    ['Pasaporte | Vence | Emisor\n12/2030 | PAB123456 | España', 'PAB123456'],
    ['C.C. 1012345678 - Licencia de conducción:\n1012345676', '1012345676'],
    ['Pasaporte: RD1234567 - NSS:\n123456789', '123456789'],
    ['Pasaporte: 234567891 - IGSS:\n234567890', '234567890'],
  ])('leaves out %j', (text, id) => {
    expect(removeForbidden(text)).not.toContain(id);
    expect(never(text)).toBe(true);
  });
});
