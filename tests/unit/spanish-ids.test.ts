import { describe, expect, it } from 'vitest';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';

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
      'DNI en vigor 5436 2315',
      'DNI en vigor, 5 436 231 5',
      'NIE en vigor, 2 482 300',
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
  it('a CLABE in groups of three is no pair of phones', () => {
    // Starts 646 and its tenth digit is 6 to 9, so each half looks like a Spanish phone.
    const seventeen = '64618011060000124';
    const sum = [...seventeen].reduce(
      (total, digit, at) => total + ((Number(digit) * [3, 7, 1][at % 3]!) % 10),
      0,
    );
    const clabe = seventeen + String((10 - (sum % 10)) % 10);
    const threes = clabe.match(/\d{3}/g)!;
    for (const joiner of [' ', '-', '.'])
      for (const text of [threes.join(joiner), `CLABE interbancaria: ${threes.join(joiner)}`])
        refused(text);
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
      expect(performance.now() - started, `${line.slice(0, 20)}…`).toBeLessThan(1000);
    }
  });
});
