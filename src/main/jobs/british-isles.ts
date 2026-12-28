import type { CountryCode } from '@shared/countries/schema';

const normalize = (text: string) =>
  text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[.,;:/|()[\]\-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const namesOf = (names: string): ReadonlySet<string> => new Set(names.split('|').map(normalize));

/**
 * Cities that name the United Kingdom or Ireland as the whole location, though most have namesakes in the
 * United States, where a posting writes the state after the name ("Dublin, OH", "Manchester, NH"):
 *
 * - London, Glasgow, Edinburgh, Cardiff, Belfast, Leeds, Sheffield, Liverpool, Leicester, Nottingham,
 *   Southampton, Coventry, Swansea, Dundee, Sunderland and Bristol have ten times the people of any
 *   namesake, and postings there often give the name alone. London in Ontario is the exception with
 *   400,000 people: on a Canadian site, or in a posting tagged as Canadian, it is read as before.
 * - Manchester is also a parish of Jamaica and the largest city of New Hampshire (115,000 people).
 * - Dublin is a capital; Dublin in Ohio and in California are suburbs. Cork, Galway, Limerick, Kilkenny
 *   and Sligo have no namesake of any size.
 *
 * Left out, since a namesake is as large or as often advertised with its name alone: Birmingham
 * (Alabama), Cambridge (Massachusetts), Newcastle (Australia), Perth (Australia), Aberdeen, Oxford,
 * Reading, Plymouth, Portsmouth, York, Bath, Durham, Lincoln, Worcester, Waterford and Wexford. They
 * count with a county, a nation or the country beside them, or on a `.uk` or `.ie` site (`TOWNS`).
 */
const WHOLE_CITIES = {
  GB: namesOf(
    'London|Greater London|Central London|Inner London|City of London|North London|South London|' +
      'West London|South East London|South West London|North West London|Manchester|Greater Manchester|' +
      'Edinburgh|Glasgow|Cardiff|Belfast|Liverpool|Leeds|Sheffield|Bristol|Leicester|Nottingham|' +
      'Southampton|Coventry|Swansea|Dundee|Sunderland|Londonderry|Newcastle upon Tyne',
  ),
  IE: namesOf(
    'Dublin|Dublin City|Cork|Cork City|Galway|Galway City|Limerick|Limerick City|Kilkenny|Sligo',
  ),
} as const;

/** Names no other country has, found inside a longer location too. */
export const BRITISH_CITIES = [
  ...['Milton Keynes', 'Wolverhampton', 'Stoke-on-Trent', 'Newcastle upon Tyne', 'Southend-on-Sea'],
  ...['Kingston upon Hull', 'Kingston upon Thames', 'Huddersfield', 'Middlesbrough', 'Basingstoke'],
  ...['Bournemouth', 'Llandudno', 'Aberystwyth', 'Merthyr Tydfil', 'Wrexham', 'Swindon', 'Luton'],
  ...['Bracknell', 'Guildford', 'Woking', 'Gateshead', 'Stevenage', 'Maidenhead', 'Loughborough'],
  ...['Hemel Hempstead', 'Welwyn Garden City', 'Canary Wharf'],
  ...['Lisburn', 'Ballymena', 'Enniskillen', 'Omagh', 'Craigavon', 'Newtownabbey', 'Coleraine'],
];
export const IRISH_CITIES = [
  ...['Letterkenny', 'Drogheda', 'Tralee', 'Mullingar', 'Tullamore', 'Portlaoise', 'Castlebar'],
  ...['Clonmel', 'Ballinasloe', 'Dún Laoghaire', 'Dun Laoghaire', 'Leixlip', 'Naas', 'Carlow'],
  ...['Carrick-on-Shannon', 'Ringaskiddy', 'Sandyford', 'Blanchardstown', 'Tallaght'],
];

/** Towns of Northern Ireland, which are in the United Kingdom also where "Ireland" follows. */
const NORTHERN_TOWNS = namesOf(
  'Belfast|Derry|Londonderry|Derry Londonderry|Lisburn|Newry|Bangor|Ballymena|Enniskillen|Omagh|' +
    'Craigavon|Newtownabbey|Coleraine|Antrim|Armagh|Portadown|Lurgan|Dungannon|Cookstown|Larne',
);

/** Towns that other countries have too: only on the country's own site, or before a county below. */
const TOWNS = {
  GB: namesOf(
    'Birmingham|Cambridge|Newcastle|Perth|Aberdeen|Oxford|Reading|Plymouth|Portsmouth|York|Bath|Durham|' +
      'Lincoln|Worcester|Norwich|Exeter|Derby|Bradford|Hull|Brighton|Brighton and Hove|Hove|Northampton|' +
      'Peterborough|Ipswich|Colchester|Chelmsford|Canterbury|Chester|Lancaster|Preston|Blackpool|Bolton|' +
      'Stockport|Rochdale|Wigan|Warrington|Crewe|Stafford|Shrewsbury|Telford|Gloucester|Cheltenham|' +
      'Salisbury|Winchester|Poole|Weymouth|Truro|Torquay|Taunton|Bath and Wells|Dover|Folkestone|Ashford|' +
      'Maidstone|Tonbridge|Tunbridge Wells|Royal Tunbridge Wells|Dartford|Rochester|Chatham|Gillingham|' +
      'Margate|Hastings|Eastbourne|Lewes|Worthing|Crawley|Horsham|Redhill|Reigate|Epsom|Camberley|' +
      'Farnborough|Aldershot|Fareham|Andover|Newbury|Slough|Windsor|Watford|St Albans|Hertford|Harlow|' +
      'Basildon|Brentwood|Romford|Southend|Clacton|Bury St Edmunds|Lowestoft|Great Yarmouth|' +
      "King's Lynn|Kings Lynn|Thetford|Boston|Grantham|Scunthorpe|Grimsby|Doncaster|Rotherham|Barnsley|" +
      'Wakefield|Halifax|Harrogate|Scarborough|Middlesbrough|Hartlepool|Darlington|Carlisle|Kendal|' +
      'Barrow-in-Furness|Hereford|Kidderminster|Redditch|Solihull|Walsall|Dudley|Nuneaton|Rugby|Warwick|' +
      'Leamington Spa|Stratford-upon-Avon|Kettering|Corby|Bedford|Banbury|Bicester|Abingdon|Newport|' +
      'Bangor|Barry|Bridgend|Stirling|Falkirk|Inverness|Paisley|Ayr|Dunfermline|Livingston|Hamilton|' +
      'Motherwell|Newry|Derry|Falmouth|Penzance|Barnstaple|Yeovil|Bridgwater|Weston-super-Mare|Dorchester',
  ),
  IE: namesOf(
    'Waterford|Waterford City|Wexford|Dundalk|Athlone|Ennis|Shannon|Navan|Kildare|Newbridge|Bray|' +
      'Greystones|Swords|Balbriggan|Maynooth|Celbridge|Ballina|Westport|Killarney|Mallow|Cobh|Thurles|' +
      'Nenagh|Cashel|Tuam|Longford|Cavan|Monaghan|Roscommon|Trim|Arklow|Wicklow|Bantry|Donegal|Clare|' +
      'Kerry|Mayo|Meath|Louth|Laois|Offaly|Leitrim|Tipperary|Westmeath',
  ),
} as const;

/** Counties and areas that only the United Kingdom has. */
const BRITISH_COUNTIES = namesOf(
  'Bedfordshire|Berkshire|Buckinghamshire|Cambridgeshire|Cheshire|Cumbria|Derbyshire|East Sussex|' +
    'West Sussex|East Yorkshire|East Riding of Yorkshire|North Yorkshire|South Yorkshire|West Yorkshire|' +
    'Yorkshire|Gloucestershire|Hertfordshire|Herefordshire|Huntingdonshire|Lancashire|Leicestershire|' +
    'Lincolnshire|Merseyside|Northamptonshire|Nottinghamshire|Oxfordshire|' +
    'Shropshire|Staffordshire|Tyne and Wear|Warwickshire|West Midlands|East Midlands|Wiltshire|' +
    'Worcestershire|Isle of Wight|Teesside|Humberside|East Anglia|Thames Valley|Aberdeenshire|Ayrshire|' +
    'Lanarkshire|North Lanarkshire|South Lanarkshire|West Lothian|East Lothian|' +
    'Perth and Kinross|Dumfries and Galloway|Scottish Borders|Scottish Highlands|Gwynedd|Powys|' +
    'Ceredigion|Carmarthenshire|Pembrokeshire|Glamorgan|Vale of Glamorgan|Rhondda Cynon Taf|Caerphilly|' +
    'Monmouthshire|Flintshire|Denbighshire|Conwy|Anglesey|County Antrim|Co Antrim|County Armagh|Co Armagh|' +
    'County Down|Co Down|County Fermanagh|Co Fermanagh|County Londonderry|Co Londonderry|County Derry|' +
    'Co Derry|County Tyrone|Co Tyrone|County Durham|Co Durham',
);
/** Counties other countries have too ("Kent, WA", "Norfolk, VA"): only after a town of `TOWNS`. */
const SHARED_COUNTIES = namesOf(
  'Kent|Essex|Surrey|Sussex|Norfolk|Suffolk|Somerset|Dorset|Devon|Cornwall|Hampshire|Durham|Fife|' +
    'Northumberland|Middlesex|Highland|Highlands',
);

const IRISH_COUNTY =
  /^(?:co|county) (?:carlow|cavan|clare|cork|donegal|dublin|galway|kerry|kildare|kilkenny|laois|leitrim|limerick|longford|louth|mayo|meath|monaghan|offaly|roscommon|sligo|tipperary|waterford|westmeath|wexford|wicklow)$/u;
const IRISH_PROVINCES = namesOf('Leinster|Munster|Connacht|Connaught');

/** Whole names of the two countries and of the four nations of the United Kingdom. */
const NATIONS: Readonly<Record<'GB' | 'IE', ReadonlySet<string>>> = {
  GB: namesOf(
    'UK|U K|GB|GBR|United Kingdom|Great Britain|Britain|England|Scotland|Wales|Northern Ireland|' +
      'North East England|North West England|South East England|South West England|East of England|' +
      'Central Scotland|North Wales|South Wales|Mainland UK|The UK',
  ),
  IE: namesOf('IE|IRL|Ireland|Republic of Ireland|Rep of Ireland|ROI|Éire|Eire'),
};

/**
 * The Crown Dependencies and Gibraltar, whole: they have their own laws and codes, so they are never the
 * United Kingdom, whatever follows ("Douglas, Isle of Man, UK"). "Channel Islands" is two of them.
 */
const APART: Readonly<Record<string, CountryCode | null>> = {
  jersey: 'JE',
  'st helier': 'JE',
  'saint helier': 'JE',
  guernsey: 'GG',
  alderney: 'GG',
  sark: 'GG',
  'st peter port': 'GG',
  'saint peter port': 'GG',
  'isle of man': 'IM',
  gibraltar: 'GI',
  'channel islands': null,
};

/** Districts of London whose names are towns elsewhere. */
const LONDON_DISTRICTS = namesOf(
  'Victoria|Waterloo|Paddington|Richmond|Hammersmith|Angel|Barking|Stratford|Kingston|Greenwich|Croydon|' +
    'Westminster|Chelsea|Kensington|Camden|Holborn|Woolwich|Wembley|Hackney|Bromley|Harrow|Enfield|Sutton',
);
/** Cities a posting lists beside London or Dublin, which no other list here holds. */
const CITIES_ELSEWHERE = namesOf(
  'San Francisco|Los Angeles|Chicago|Boston|Austin|Seattle|Denver|Atlanta|Miami|Dallas|Houston|NYC|SF|' +
    'Sydney|Melbourne|Brisbane|Perth|Auckland|Wellington|Tokyo|Hong Kong|Seoul|Bangkok|Dubai|Abu Dhabi|' +
    'Riyadh|Tel Aviv|Istanbul|Athens|Rome|Milan|Turin|Amsterdam|Rotterdam|Utrecht|The Hague|Stockholm|' +
    'Gothenburg|Malmo|Malmö|Copenhagen|Oslo|Helsinki|Reykjavik|Warsaw|Krakow|Kraków|Wroclaw|Wrocław|Gdansk|' +
    'Prague|Brno|Bratislava|Budapest|Bucharest|Cluj-Napoca|Sofia|Belgrade|Zagreb|Ljubljana|Vilnius|Riga|' +
    'Tallinn|Kyiv|Cape Town|Johannesburg|Nairobi|Lagos|Accra|Cairo|Kuala Lumpur|Manila|Taipei',
);
/** Parts of the world: a job there is in no one country, whatever city stands beside. */
const WORLD =
  /(?<![\p{L}\p{N}])(?:emea|apac|anz|amer|americas|europe|eu|eea|global|international|nordics|dach|benelux)(?![\p{L}\p{N}])/iu;

/** Words about how a job is worked or what kind of place it is, which name none. */
const AROUND =
  /(?<![\p{L}\p{N}])(?:remote|remotely|hybrid|on site|onsite|in office|work from home|home based|homeworking|wfh|flexible|working|based|area|region|office|offices|hq|headquarters|metropolitan|anywhere in|within|in|or|the)(?![\p{L}\p{N}])/gu;
/** "Dublin 4", "Dublin 6W", "London EC2A", "Manchester M1": a postal district after the city. */
const DISTRICT =
  /^(?:(dublin) (?:[1-9]|1\d|2[0-4]|6w|d\d{2}|d6w)|(\p{L}[\p{L} ]+?) (?:[a-z]{1,2}\d[a-z\d]?))$/u;

/** A postcode, whole and in capitals: "BS1 4DJ", "EC1A 1HQ". Its area tells Jersey, Guernsey and Man. */
const POSTCODE = /(?<![\p{L}\p{N}])([A-Z]{1,2})\d[A-Z\d]? \d[A-Z]{2}(?![\p{L}\p{N}])/u;
const POSTCODE_AREAS: Readonly<Record<string, CountryCode>> = { JE: 'JE', GY: 'GG', IM: 'IM' };
/** An Eircode: a letter, a digit and a digit or W, then four with a letter among them ("D02 AF30"). */
const EIRCODE =
  /(?<![\p{L}\p{N}])[AC-FHKNPRTV-Y]\d[\dW] (?=\d*[A-Z])[\dAC-FHKNPRTV-Y]{4}(?![\p{L}\p{N}])/u;

/** The states whose codes are Australia's alone, with a postcode or not. */
const AUSTRALIAN_STATE = /^(?:NSW|VIC|QLD|TAS)(?: \d{4})?$/u;

/** Names with an "and" or a stroke of their own, so that they aren't read as two places. */
const JOINED_NAMES =
  /(tyne|brighton|perth|dumfries|bath|great britain|england|hammersmith|kensington) (?:and|&) (wear|hove|kinross|galloway|wells|northern ireland|wales|fulham|chelsea)(?!\p{L})/giu;
const DERRY = /(?<!\p{L})(?:derry ?\/ ?londonderry|londonderry ?\/ ?derry)(?!\p{L})/giu;
/** Where a list goes on to another place. */
const NEXT = /[;|/+\n]|,?\s(?:or|and|&)\s/iu;
/** Where a place goes on to what holds it, or the other way round. */
const WITHIN = /,|[()]|\s[-–—]\s/u;

export interface Reading {
  /** One of the two alone, or Jersey and the others; null when several countries or none are certain. */
  place: (location: string) => CountryCode | null;
  /** A country's name or code, whole. */
  named: (text: string) => CountryCode | null;
  /** Whether a text is a listed city of a country other than these two. */
  isCity: (text: string) => boolean;
  /** Whether a text is a state of the United States or a province of Canada, by its name or code. */
  isState: (text: string) => boolean;
  /** Whether a text is a town of Canada that others have too ("London", "Cambridge"). */
  isCanadianTown: (text: string) => boolean;
  /** The country of the job's site. */
  host: CountryCode | null;
  /** Whether the site or the posting's language says Canada. */
  canadian: boolean;
}

const bare = (text: string) => normalize(normalize(text).replace(AROUND, ' '));

/** What one part of a location says on its own. */
function partOf(text: string, read: Reading): 'GB' | 'IE' | null {
  const name = bare(text);
  const [, dublin, town] = DISTRICT.exec(name) ?? [];
  const city = dublin ?? town ?? name;
  if (WHOLE_CITIES.GB.has(city)) return read.canadian && read.isCanadianTown(city) ? null : 'GB';
  if (WHOLE_CITIES.IE.has(city)) return 'IE';
  if (BRITISH_COUNTIES.has(name)) return 'GB';
  if (IRISH_COUNTY.test(name)) return 'IE';
  return null;
}

/** Whether a part on its own is a place of another country ("Paris"). */
const isElsewhere = (text: string, read: Reading): boolean => {
  const code = read.place(text);
  // "Hamilton" may be Canada's or Scotland's.
  if (code === 'CA' && read.isCanadianTown(bare(text))) return false;
  return code !== null && code !== 'GB' && code !== 'IE';
};

const nationOf = (text: string): 'GB' | 'IE' | null => {
  const name = bare(text);
  return NATIONS.GB.has(name) ? 'GB' : NATIONS.IE.has(name) ? 'IE' : null;
};

/**
 * Whether a location is in the United Kingdom or Ireland, or in one of the islands beside them (`APART`):
 * the country; null where it names one of the two and another country too ("London or Dublin"), or a
 * part of the world; `beside-us` for a list that names one of them and the United States, which is read
 * as it was before; and undefined where it says nothing of either and is read as any other.
 */
export function fromBritishIsles(location: string, read: Reading): CountryCode | null | undefined {
  // Long texts are no place names.
  if (location.length > 400) return undefined;
  // Manchester is a parish of Jamaica, whose sites mean their own.
  if (read.host === 'JM') return undefined;
  const text = location
    .normalize('NFKC')
    .replace(JOINED_NAMES, '$1-and-$2')
    .replace(DERRY, 'Londonderry');
  const places = text.split(NEXT).filter((place) => bare(place) !== '');
  if (places.length > 1) {
    const found = places.map(read.place);
    const codes = new Set(found.filter((code) => code !== null));
    if (!codes.has('GB') && !codes.has('IE')) return undefined;
    if (codes.size === 1) return found.every((code) => code !== null) ? [...codes][0] : null;
    if (codes.has('US')) return 'beside-us';
    // "Toronto or London": London in Ontario as likely as the other.
    const canadianToo =
      codes.size === 2 &&
      codes.has('CA') &&
      places.every((place, at) => found[at] === 'CA' || read.isCanadianTown(bare(place)));
    return canadianToo ? undefined : null;
  }

  const [only] = places;
  if (!only) return undefined;
  // In New Jersey: "City" would be dropped, as from "Cork City", and leave the island.
  if (/^jersey city$/u.test(normalize(only))) return 'US';
  const parts = only
    .replace(POSTCODE, ' ')
    .replace(EIRCODE, ' ')
    .split(WITHIN)
    .map((part) => part.trim())
    // "IN" is a code here, not the word.
    .filter((part) => bare(part) !== '' || /^[A-Z]{2}$/u.test(part));
  // "Liverpool, NSW", "Swansea, TAS", "Mandeville, Manchester", "Edinburgh IN": read elsewhere.
  if (parts.length > 1 && AUSTRALIAN_STATE.test(parts.at(-1)!)) return undefined;
  if (parts.length > 1 && /^mandeville$/iu.test(parts[0]!)) return undefined;
  if (/\p{Ll} IN$/u.test(only)) return undefined;
  // "Birmingham, AL", "Dublin, OH 43017", "London, Ontario", "Kent, WA".
  if (/(?<!\d)\d{5}(?!\d)/u.test(only)) return undefined;
  if (parts.slice(1).some(read.isState) || (parts.length > 1 && read.isState(parts[0]!)))
    return undefined;
  // "Edinburgh, IN", "London, DE": any other code is read with its own rules.
  if (parts.length > 1 && /^[A-Z]{2}$/u.test(parts.at(-1)!) && nationOf(parts.at(-1)!) === null)
    return undefined;

  const postcode = POSTCODE.exec(only)?.[1];
  const nations = parts.map(nationOf);
  const others = parts.filter(
    (part, at) =>
      nations[at] === null &&
      partOf(part, read) === null &&
      read.named(part) !== null &&
      !Object.hasOwn(APART, bare(part)),
  );
  // "Manchester, Jamaica", "Dublin, Canada": a country named last is the place's own.
  if (nations.every((code) => code === null) && others.includes(parts.at(-1)!)) return undefined;
  const own = parts.map((part) => partOf(part, read));
  const says = new Set([...nations, ...own].filter((code) => code !== null));
  const apart = parts.map(bare).find((part) => Object.hasOwn(APART, part));
  if (apart !== undefined) return others.length > 0 || says.has('IE') ? null : APART[apart];
  if (postcode && Object.hasOwn(POSTCODE_AREAS, postcode)) return POSTCODE_AREAS[postcode];

  if (WORLD.test(only) && says.size > 0) return null;
  if (postcode) says.add('GB');
  else if (EIRCODE.test(only)) says.add('IE');
  if (/(?<!\p{L})northern ireland(?!\p{L})/iu.test(only)) says.add('GB');
  if (says.has('IE') && parts.some((part) => NORTHERN_TOWNS.has(bare(part)))) {
    // "Belfast, Ireland" and "Enniskillen, Co. Fermanagh, Ireland" are in the north.
    if (!own.includes('IE')) return 'GB';
  }
  if (says.size > 0) {
    const elsewhere = parts.some(
      (part, at) =>
        nations[at] === null &&
        own[at] === null &&
        !LONDON_DISTRICTS.has(bare(part)) &&
        !TOWNS.GB.has(bare(part)) &&
        !TOWNS.IE.has(bare(part)) &&
        ((read.isCity(part) && !read.isCanadianTown(bare(part))) ||
          CITIES_ELSEWHERE.has(bare(part)) ||
          (parts.length > 1 && isElsewhere(part, read))),
    );
    if (elsewhere || others.length > 0 || says.size > 1) return null;
    const last = parts.at(-1);
    // "London, Shoreditch" ends in a place Alex doesn't know: it may be in another country.
    const certain =
      last === undefined ||
      postcode !== undefined ||
      EIRCODE.test(only) ||
      nations.some((code) => code !== null) ||
      own.at(-1) != null ||
      // "London, Manchester, Birmingham": a town others have too, after two of this country.
      (says.has('GB') && TOWNS.GB.has(bare(last)) && !read.isCanadianTown(bare(last))) ||
      (says.has('GB') && LONDON_DISTRICTS.has(bare(last))) ||
      (says.has('IE') && IRISH_PROVINCES.has(bare(last))) ||
      /northern ireland/iu.test(only);
    return certain ? [...says][0] : undefined;
  }

  const names = parts.map(bare);
  if (names.length > 1 && SHARED_COUNTIES.has(names.at(-1)!) && TOWNS.GB.has(names.at(-2)!))
    return 'GB';
  if (read.host === 'GB' || read.host === 'IE') {
    const { host } = read;
    if (
      names.every((name) => TOWNS[host].has(name) || (host === 'GB' && SHARED_COUNTIES.has(name)))
    )
      return host;
  }
  return undefined;
}
