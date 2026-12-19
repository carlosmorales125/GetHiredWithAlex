import { expect, test } from './app';
import { packFor } from '@shared/countries';
import { showTheme, violationsOn } from './layout';

test('Your details says when a country is not supported yet', async ({ launch }) => {
  const { page } = await launch();
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Your details' })
    .click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your details');

  await page.evaluate(() => window.api.settings.set({ home_country: 'DE' }));
  const note = page.getByTestId('country-note');
  await expect(note).toContainText("Alex doesn't fully support job applications in Germany yet.");
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), `${theme}`).toEqual([]);
  }

  // Japan has a pack, not yet checked by someone who lives there.
  await page.evaluate(() => window.api.settings.set({ home_country: 'JP' }));
  await expect(note).toContainText(
    "These details for Japan haven't been checked by someone who lives there yet.",
  );

  await page.evaluate(() => window.api.settings.set({ home_country: 'US' }));
  await expect(note).toHaveCount(0);
});

test('the country note and the country select pass axe right to left', async ({ launch }) => {
  const { page } = await launch({ ALEX_PSEUDO_RTL: '1' });
  await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
  await page.evaluate(() => window.api.settings.set({ home_country: 'DE' }));
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Your details' })
    .click();
  await expect(page.getByTestId('country-note')).toBeVisible();
  expect(await violationsOn(page)).toEqual([]);

  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Settings' })
    .click();
  const select = page.getByRole('combobox', { name: 'Your country' });
  await expect(select).toBeVisible();
  await select.selectOption('IN');
  await expect
    .poll(() => page.evaluate(() => window.api.settings.get().then((a) => a.homeCountry)))
    .toBe('IN');
  expect(await violationsOn(page)).toEqual([]);
});

test('address fields follow the country', async ({ launch }) => {
  const { page } = await launch();
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Your details' })
    .click();
  const country = page.getByRole('combobox', { name: 'Country', exact: true });
  const order = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('#details-page ~ section [id]')]
        .filter(
          (el) =>
            el.matches('input,select') && el.closest('section[aria-labelledby="kind-address"]'),
        )
        .map((el) => document.querySelector(`label[for="${el.id}"]`)?.textContent ?? ''),
    );

  await country.selectOption('IN');
  await expect(page.getByRole('textbox', { name: 'State', exact: true })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'PIN code' })).toBeVisible();
  await page.getByRole('textbox', { name: 'PIN code' }).fill('560001');
  await expect
    .poll(() => page.evaluate(() => window.api.personal.list()))
    .toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: 'address',
          data: expect.objectContaining({ country: 'IN', postalCode: '560001' }),
        }),
      ]),
    );
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), `${theme}`).toEqual([]);
  }

  await country.selectOption('JP');
  await expect(page.getByRole('textbox', { name: 'Prefecture' })).toBeVisible();
  const labels = await order();
  expect(labels.indexOf('Postal code')).toBeGreaterThan(-1);
  expect(labels.indexOf('Postal code')).toBeLessThan(labels.indexOf('Prefecture'));
  expect(labels.indexOf('Prefecture')).toBeLessThan(labels.indexOf('City'));
  // What the layout hides stays saved.
  await expect
    .poll(() => page.evaluate(() => window.api.personal.list()))
    .toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: 'address',
          data: expect.objectContaining({ country: 'JP', postalCode: '560001' }),
        }),
      ]),
    );
  expect(await violationsOn(page)).toEqual([]);
});

test('name readings show only where they are used or already filled', async ({ launch }) => {
  const { page } = await launch();
  await page.evaluate(() => window.api.settings.set({ home_country: 'US' }));
  await page.evaluate(() =>
    window.api.personal.add({
      kind: 'person',
      data: { firstName: 'Maya', lastName: 'Okafor' },
    } as never),
  );
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Your details' })
    .click();
  await expect(page.getByRole('textbox', { name: 'First name', exact: true })).toHaveValue('Maya');
  await expect(page.getByRole('textbox', { name: 'First name (pronunciation)' })).toHaveCount(0);

  const [person] = await page.evaluate(() =>
    window.api.personal.list().then((items) => items.filter(({ kind }) => kind === 'person')),
  );
  await page.evaluate(
    (id) =>
      window.api.personal.update({
        id,
        data: { firstName: '太郎', lastName: '山田', firstNameReading: 'タロウ' },
      }),
    person!.id,
  );
  await page.reload();
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Your details' })
    .click();
  await expect(page.getByRole('textbox', { name: 'First name (pronunciation)' })).toHaveValue(
    'タロウ',
  );
  await expect(page.getByRole('textbox', { name: 'Last name (pronunciation)' })).toHaveValue('');
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), `${theme}`).toEqual([]);
  }
});

test('the house number and complement show where the country asks for them', async ({ launch }) => {
  const { page } = await launch();
  await page.evaluate(() => window.api.settings.set({ home_country: 'US' }));
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Your details' })
    .click();
  const country = page.getByRole('combobox', { name: 'Country', exact: true });
  const number = page.getByRole('textbox', { name: 'House number' });
  const unit = page.getByRole('textbox', { name: 'Apartment, suite, etc.' });
  const registered = page.getByRole('checkbox', { name: 'This is the address on my ID card' });

  await country.selectOption('US');
  await expect(page.getByRole('textbox', { name: 'ZIP code' })).toBeVisible();
  await expect(number).toHaveCount(0);
  await expect(unit).toHaveCount(0);
  await expect(registered).toHaveCount(0);

  // Brazil's forms ask for the number and the complement apart from the street (its pack).
  if (packFor('BR')?.address.splitNumber) {
    await country.selectOption('BR');
    await expect(number).toBeVisible();
    await expect(unit).toBeVisible();
    await number.fill('123');
    await expect
      .poll(() => page.evaluate(() => window.api.personal.list()))
      .toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: 'address',
            data: expect.objectContaining({ country: 'BR', number: '123' }),
          }),
        ]),
      );
  }

  // Saved before, they show whatever the country, and so does the registered mark.
  const addresses = () =>
    page.evaluate(() =>
      window.api.personal.list().then((items) => items.filter(({ kind }) => kind === 'address')),
    );
  await expect.poll(async () => (await addresses()).length).toBe(1);
  const [address] = await addresses();
  await page.evaluate(
    (id) =>
      window.api.personal.update({
        id,
        data: {
          street: 'Rua das Flores',
          number: '123',
          unit: 'Apto 45',
          country: 'US',
          registered: true,
        },
      }),
    address!.id,
  );
  await page.reload();
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Your details' })
    .click();
  await expect(number).toHaveValue('123');
  await expect(unit).toHaveValue('Apto 45');
  await expect(registered).toBeChecked();
  await number.fill('');
  await expect(number).toBeVisible();
  await registered.uncheck();
  await expect
    .poll(() => page.evaluate(() => window.api.personal.list()))
    .toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: 'address',
          data: expect.objectContaining({ number: '', registered: false }),
        }),
      ]),
    );
  await expect(registered).toBeVisible();
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), `${theme}`).toEqual([]);
  }
});

test('the parts of an address pass axe right to left', async ({ launch }) => {
  const { page } = await launch({ ALEX_PSEUDO_RTL: '1' });
  await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
  await page.evaluate(() =>
    window.api.personal.add({
      kind: 'address',
      data: { street: 'Rua das Flores', number: '123', unit: 'Apto 45', registered: true },
    } as never),
  );
  await page.evaluate(() => window.api.settings.set({ home_country: 'US' }));
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Your details' })
    .click();
  await expect(page.getByRole('textbox', { name: 'House number' })).toHaveValue('123');
  await expect(
    page.getByRole('checkbox', { name: 'This is the address on my ID card' }),
  ).toBeChecked();
  expect(await violationsOn(page)).toEqual([]);
});

test('the address on the ID card has its own form where it differs', async ({ launch }) => {
  const { page } = await launch();
  await page.evaluate(() => window.api.settings.set({ home_country: 'ID' }));
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Your details' })
    .click();
  const home = page.getByRole('region', { name: 'Home address' });
  const card = page.getByRole('region', { name: 'Address on your ID card' });
  await expect(card).toBeVisible();
  const addresses = () =>
    page.evaluate(() =>
      window.api.personal
        .list()
        .then((items) =>
          items
            .filter(({ kind }) => kind === 'address')
            .map(({ data }) => [
              (data as { city: string }).city,
              (data as { registered: boolean }).registered,
            ]),
        ),
    );

  // Typed in the ID card's form first, it never moves to the home address.
  await card.getByRole('textbox', { name: 'City' }).fill('Bandung');
  await expect.poll(addresses).toEqual([['Bandung', true]]);
  await expect(card).toBeVisible();
  await home.getByRole('textbox', { name: 'City' }).fill('Jakarta Selatan');
  await expect.poll(addresses).toEqual(
    expect.arrayContaining([
      ['Bandung', true],
      ['Jakarta Selatan', false],
    ]),
  );
  // With an ID card address of its own, the home address can't be marked as the one on the card.
  await expect(
    page.getByRole('checkbox', { name: 'This is the address on my ID card' }),
  ).toHaveCount(0);
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), `${theme}`).toEqual([]);
  }

  // Both stay where they are after a reload.
  await page.reload();
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Your details' })
    .click();
  await expect(home.getByRole('textbox', { name: 'City' })).toHaveValue('Jakarta Selatan');
  await expect(card.getByRole('textbox', { name: 'City' })).toHaveValue('Bandung');

  // Deleted, the ID card's address is gone, its form starts empty, and the home address can be
  // marked as the one on the card again.
  await card.getByRole('button', { name: 'Delete Address on your ID card' }).click();
  const dialog = page.getByRole('dialog', { name: 'Delete this item?' });
  expect(await violationsOn(page)).toEqual([]);
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await expect.poll(addresses).toEqual([['Jakarta Selatan', false]]);
  await expect(card.getByRole('heading', { name: 'Address on your ID card' })).toBeFocused();
  await expect(card.getByRole('textbox', { name: 'City' })).toHaveValue('');
  await expect(card.getByRole('button', { name: /^Delete/ })).toHaveCount(0);
  const mark = home.getByRole('checkbox', { name: 'This is the address on my ID card' });
  await expect(mark).toBeVisible();
  expect(await violationsOn(page)).toEqual([]);
  await page.reload();
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Your details' })
    .click();
  await expect(card.getByRole('textbox', { name: 'City' })).toHaveValue('');
  await expect(mark).toBeVisible();
  await expect.poll(addresses).toEqual([['Jakarta Selatan', false]]);
});

test('a home address marked as on the ID card needs no second form', async ({ launch }) => {
  const { page } = await launch({ ALEX_PSEUDO_RTL: '1' });
  await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
  await page.evaluate(() => window.api.settings.set({ home_country: 'ID' }));
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Your details' })
    .click();
  const card = page.getByRole('region', { name: 'Address on your ID card' });
  await expect(card).toBeVisible();
  expect(await violationsOn(page)).toEqual([]);
  await page.getByRole('checkbox', { name: 'This is the address on my ID card' }).check();
  await expect(card).toHaveCount(0);
  await expect
    .poll(() => page.evaluate(() => window.api.personal.list()))
    .toEqual([
      expect.objectContaining({
        kind: 'address',
        data: expect.objectContaining({ registered: true }),
      }),
    ]);
});

test('the middle name and a Russian address’s building have fields of their own', async ({
  launch,
}) => {
  const { page } = await launch();
  // The middle name is for everyone; the building follows the address's own country.
  await page.evaluate(() => window.api.settings.set({ home_country: 'US' }));
  await page.evaluate(() =>
    window.api.personal.add({
      kind: 'person',
      data: { firstName: 'Иван', lastName: 'Иванов' },
    } as never),
  );
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Your details' })
    .click();
  const middle = page.getByRole('textbox', { name: 'Middle name or patronymic' });
  await expect(middle).toHaveValue('');
  await middle.fill('Иванович');
  await expect
    .poll(() => page.evaluate(() => window.api.personal.list()))
    .toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: 'person',
          data: expect.objectContaining({ middleName: 'Иванович' }),
        }),
      ]),
    );

  // Russian forms ask for the house, the building (корпус, строение) and the flat apart.
  const country = page.getByRole('combobox', { name: 'Country', exact: true });
  const building = page.getByRole('textbox', { name: 'Building (korpus or stroenie)' });
  await country.selectOption('US');
  await expect(building).toHaveCount(0);
  await country.selectOption('RU');
  await expect(page.getByRole('textbox', { name: 'House number' })).toBeVisible();
  // With the house number apart, the street field holds the street alone.
  await expect(page.getByRole('textbox', { name: 'Street', exact: true })).toBeVisible();
  await building.fill('корп. 2');
  await expect
    .poll(() => page.evaluate(() => window.api.personal.list()))
    .toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: 'address',
          data: expect.objectContaining({ country: 'RU', building: 'корп. 2' }),
        }),
      ]),
    );
  // Saved before, the building shows whatever the country.
  await page.reload();
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Your details' })
    .click();
  await country.selectOption('US');
  await expect(building).toHaveValue('корп. 2');
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), `${theme}`).toEqual([]);
  }
});

test('the middle name and the building pass axe right to left', async ({ launch }) => {
  const { page } = await launch({ ALEX_PSEUDO_RTL: '1' });
  await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
  await page.evaluate(() => window.api.settings.set({ home_country: 'RU' }));
  await page.evaluate(() =>
    window.api.personal.add({
      kind: 'person',
      data: { firstName: 'Иван', middleName: 'Иванович', lastName: 'Иванов' },
    } as never),
  );
  await page.evaluate(() =>
    window.api.personal.add({
      kind: 'address',
      data: { street: 'ул. Ленина', number: '12', building: 'корп. 3', country: 'RU' },
    } as never),
  );
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Your details' })
    .click();
  await expect(page.getByRole('textbox', { name: 'Middle name or patronymic' })).toHaveValue(
    'Иванович',
  );
  await expect(
    page.getByRole('textbox', { name: 'Building (korpus or stroenie)' }).first(),
  ).toHaveValue('корп. 3');
  expect(await violationsOn(page)).toEqual([]);
});
