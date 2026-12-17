import { describe, expect, it } from 'vitest';
import { personalKinds } from '@shared/personal';
import { addressLine } from '@shared/countries/address-line';

describe('the parts of an address', () => {
  it('reads an address saved before the house number, complement and registered mark', () => {
    const old = personalKinds.address.parse({ street: '18 Magnolia Lane', country: 'US' });
    expect(old).toMatchObject({ number: '', unit: '', registered: false });
  });

  it('writes an address on one line in the order its country uses', () => {
    expect(
      addressLine({
        street: 'Rua das Flores',
        number: '123',
        unit: 'Apto 45',
        area: 'Centro',
        city: 'São Paulo',
        region: 'SP',
        postalCode: '01001-000',
        country: 'BR',
      }),
    ).toBe('Rua das Flores, 123, Apto 45, Centro, São Paulo-SP, 01001-000');
    expect(
      addressLine({
        street: 'Magnolia Lane',
        number: '18',
        unit: 'Apt 2',
        area: '',
        city: 'Roswell',
        region: 'GA',
        postalCode: '30075',
        country: 'US',
      }),
    ).toBe('18 Magnolia Lane, Apt 2, Roswell, GA 30075');
    expect(
      addressLine({
        street: '千代田1-1',
        number: '',
        unit: 'パレス101',
        area: '',
        city: '千代田区',
        region: '東京都',
        postalCode: '100-0001',
        country: 'JP',
      }),
    ).toBe('〒100-0001 東京都 千代田区 千代田1-1 パレス101');
  });

  it('keeps a part the country does not write in its own place, after the street', () => {
    expect(
      addressLine({
        street: 'Jl. Melati',
        number: '7',
        unit: '',
        area: 'Cempaka Putih',
        city: 'Bandung',
        region: 'Jawa Barat',
        postalCode: '40115',
        country: 'ID',
      }),
    ).toBe('Jl. Melati, 7, Cempaka Putih, Bandung, Jawa Barat 40115');
  });

  it('leaves out what is empty', () => {
    expect(
      addressLine({
        street: 'Rua das Flores',
        number: '',
        unit: '',
        area: '',
        city: 'São Paulo',
        region: '',
        postalCode: '',
        country: 'BR',
      }),
    ).toBe('Rua das Flores, São Paulo');
  });
});
