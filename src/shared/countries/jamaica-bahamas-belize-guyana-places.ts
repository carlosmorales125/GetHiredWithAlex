/** The regions of Jamaica, the Bahamas, Belize and Guyana, each with the names lists and people give it. */
type Names = readonly (readonly string[])[];

/** "St. Andrew", "St Andrew" and "Saint Andrew". */
const saint = (name: string) => [`St. ${name}`, `St ${name}`, `Saint ${name}`];

/** Jamaica's fourteen parishes (UPU). Most of the city of Kingston is in St. Andrew: neither is the other. */
export const JAMAICAN_PARISHES: Names = [
  ...[['Clarendon'], ['Hanover'], ['Kingston'], ['Manchester'], ['Portland']],
  saint('Andrew'),
  saint('Ann'),
  saint('Catherine'),
  saint('Elizabeth'),
  saint('James'),
  saint('Mary'),
  saint('Thomas'),
  ...[['Trelawny', 'Trelawney'], ['Westmoreland']],
];

/**
 * The Bahamas' islands, as the bundled address data lists them. Andros in a list that has its parts
 * ("North Andros") names none of them.
 */
export const BAHAMIAN_ISLANDS: Names = [
  ['Abaco', 'The Abacos', 'Abacos', 'Abaco Islands', 'Great Abaco'],
  ['Acklins', 'Acklins Island'],
  ['Andros', 'Andros Island'],
  ['Berry Islands', 'The Berry Islands', 'Berry Island'],
  ['Bimini', 'Bimini Islands', 'The Biminis'],
  ['Cat Island'],
  ['Crooked Island'],
  ['Eleuthera'],
  ['Exuma', 'The Exumas', 'Exumas', 'Exuma and Cays', 'Exuma & Cays', 'Exuma Cays', 'Great Exuma'],
  ['Grand Bahama', 'Grand Bahama Island', 'G.B.', 'GB'],
  ['Harbour Island', 'Harbor Island'],
  ['Inagua', 'Great Inagua'],
  ['Long Island'],
  ['Mayaguana'],
  ['New Providence', 'New Providence Island', 'N.P.', 'NP'],
  ['Ragged Island'],
  ['Rum Cay'],
  ['San Salvador', 'San Salvador Island'],
  ['Spanish Wells'],
];
/** The town a list puts beside its island ("New Providence (Nassau)"). */
export const BAHAMIAN_ISLANDS_IN_LISTS: Names = BAHAMIAN_ISLANDS.map((names) => {
  if (names[0] === 'New Providence') return [...names, 'Nassau'];
  return names[0] === 'Grand Bahama' ? [...names, 'Freeport'] : names;
});

/** Belize's six districts. */
export const BELIZEAN_DISTRICTS: Names = [
  ...[['Belize'], ['Cayo'], ['Corozal'], ['Orange Walk'], ['Stann Creek'], ['Toledo']],
];

const GUYANESE = [
  ...['Barima-Waini', 'Pomeroon-Supenaam', 'Essequibo Islands-West Demerara', 'Demerara-Mahaica'],
  ...['Mahaica-Berbice', 'East Berbice-Corentyne', 'Cuyuni-Mazaruni', 'Potaro-Siparuni'],
  ...['Upper Takutu-Upper Essequibo', 'Upper Demerara-Berbice'],
];
const NUMBERS = 'One Two Three Four Five Six Seven Eight Nine Ten'.split(' ');
/** Guyana's ten regions, by their number and name: people say "Region 4". */
export const GUYANESE_REGIONS: Names = GUYANESE.map((name, at) => [
  `Region ${at + 1} (${name})`,
  `Region ${at + 1}`,
  name,
]);
/** The same in every way a list writes them: "Region No. 4", "4 - Demerara-Mahaica", "Region Four". */
export const GUYANESE_REGIONS_IN_LISTS: Names = GUYANESE.map((name, at) => {
  const number = at + 1;
  const numbers = ['', 'No. ', 'No ', '# ', '#'].map((before) => `${before}${number}`);
  return [
    `Region ${number} (${name})`,
    name,
    ...numbers,
    NUMBERS[at]!,
    ...[...numbers, NUMBERS[at]!].flatMap((one) =>
      [' ', ' – ', ' — ', ': '].map((between) => `${one}${between}${name}`),
    ),
  ];
});
