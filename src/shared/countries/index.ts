import type { LanguageCode } from '../languages';
import { countryPackSchema, type CountryCode, type CountryPack } from './schema';
import { LANGUAGE_COUNTRIES } from './targets';
import { AE_PACK } from './ae';
import { AO_PACK } from './ao';
import { BB_PACK } from './bb';
import { GD_PACK } from './gd';
import { TT_PACK } from './tt';
import { VC_PACK } from './vc';
import { AR_PACK } from './ar';
import { AT_PACK } from './at';
import { AU_PACK } from './au';
import { BD_PACK } from './bd';
import { BE_PACK } from './be';
import { BF_PACK } from './bf';
import { BI_PACK } from './bi';
import { BJ_PACK } from './bj';
import { BO_PACK } from './bo';
import { BR_PACK } from './br';
import { BY_PACK } from './by';
import { CD_PACK } from './cd';
import { CF_PACK } from './cf';
import { CG_PACK } from './cg';
import { CH_PACK } from './ch';
import { CI_PACK } from './ci';
import { CL_PACK } from './cl';
import { CM_PACK } from './cm';
import { CN_PACK } from './cn';
import { CO_PACK } from './co';
import { CR_PACK } from './cr';
import { CV_PACK } from './cv';
import { DE_PACK } from './de';
import { DO_PACK } from './do';
import { EC_PACK } from './ec';
import { EG_PACK } from './eg';
import { ES_PACK } from './es';
import { FR_PACK } from './fr';
import { GA_PACK } from './ga';
import { GH_PACK } from './gh';
import { GN_PACK } from './gn';
import { GB_PACK } from './gb';
import { GQ_PACK } from './gq';
import { GT_PACK } from './gt';
import { GW_PACK } from './gw';
import { HN_PACK } from './hn';
import { ID_PACK } from './id';
import { IE_PACK } from './ie';
import { IN_PACK } from './in';
import { JP_PACK } from './jp';
import { KE_PACK } from './ke';
import { WS_PACK } from './ws';
import { TO_PACK } from './to';
import { TV_PACK } from './tv';
import { KI_PACK } from './ki';
import { AG_PACK } from './ag';
import { DM_PACK } from './dm';
import { KN_PACK } from './kn';
import { LC_PACK } from './lc';
import { FJ_PACK } from './fj';
import { PG_PACK } from './pg';
import { SB_PACK } from './sb';
import { NR_PACK } from './nr';
import { MH_PACK } from './mh';
import { FM_PACK } from './fm';
import { PW_PACK } from './pw';
import { MT_PACK } from './mt';
import { BS_PACK } from './bs';
import { BZ_PACK } from './bz';
import { GY_PACK } from './gy';
import { JM_PACK } from './jm';
import { GM_PACK } from './gm';
import { SL_PACK } from './sl';
import { LR_PACK } from './lr';
import { KG_PACK } from './kg';
import { KZ_PACK } from './kz';
import { LI_PACK } from './li';
import { LS_PACK } from './ls';
import { LU_PACK } from './lu';
import { MC_PACK } from './mc';
import { MG_PACK } from './mg';
import { ML_PACK } from './ml';
import { MX_PACK } from './mx';
import { MZ_PACK } from './mz';
import { NE_PACK } from './ne';
import { NG_PACK } from './ng';
import { NI_PACK } from './ni';
import { NZ_PACK } from './nz';
import { PA_PACK } from './pa';
import { PE_PACK } from './pe';
import { CA_PACK } from './ca';
import { HT_PACK } from './ht';
import { PH_PACK } from './ph';
import { PK_PACK } from './pk';
import { PT_PACK } from './pt';
import { PY_PACK } from './py';
import { QA_PACK } from './qa';
import { RU_PACK } from './ru';
import { RW_PACK } from './rw';
import { SC_PACK } from './sc';
import { KW_PACK } from './kw';
import { BH_PACK } from './bh';
import { OM_PACK } from './om';
import { withGulfNumbers, withLevantQuestions } from './gulf-all';
import { SA_PACK } from './sa';
import { SD_PACK } from './sd';
import { YE_PACK } from './ye';
import { IQ_PACK } from './iq';
import { SY_PACK } from './sy';
import { JO_PACK } from './jo';
import { PS_PACK } from './ps';
import { LB_PACK } from './lb';
import { MA_PACK } from './ma';
import { DZ_PACK } from './dz';
import { TN_PACK } from './tn';
import { LY_PACK } from './ly';
import { MR_PACK } from './mr';
import { SO_PACK } from './so';
import { SG_PACK } from './sg';
import { SN_PACK } from './sn';
import { SS_PACK } from './ss';
import { ST_PACK } from './st';
import { SV_PACK } from './sv';
import { SZ_PACK } from './sz';
import { TG_PACK } from './tg';
import { DJ_PACK } from './dj';
import { KM_PACK } from './km';
import { TD_PACK } from './td';
import { TL_PACK } from './tl';
import { TZ_PACK } from './tz';
import { UG_PACK } from './ug';
import { US_PACK } from './us';
import { UY_PACK } from './uy';
import { VE_PACK } from './ve';
import { VN_PACK } from './vn';
import { VU_PACK } from './vu';
import { ZM_PACK } from './zm';
import { ZW_PACK } from './zw';
import { MW_PACK } from './mw';
import { MU_PACK } from './mu';
import { ZA_PACK } from './za';
import { NA_PACK } from './na';
import { BW_PACK } from './bw';

export { countryPackSchema, type CountryCode, type CountryPack } from './schema';
export { LANGUAGE_COUNTRIES } from './targets';

const GULF_PACKS = [SA_PACK, YE_PACK, AE_PACK, QA_PACK, KW_PACK, BH_PACK, OM_PACK];
/** Iraq to Lebanon hold the Gulf's number names and each other's, never the reverse. */
const LEVANT_PACKS = [IQ_PACK, SY_PACK, JO_PACK, PS_PACK, LB_PACK];
const LEVANT_NUMBERS = [...LEVANT_PACKS, ...GULF_PACKS];
const builtByLevant = new Set<CountryCode>();
const levant = (pack: CountryPack): CountryPack => {
  builtByLevant.add(pack.code);
  return countryPackSchema.parse(
    withLevantQuestions(withGulfNumbers(pack, LEVANT_NUMBERS), LEVANT_PACKS),
  );
};
export const COUNTRY_PACKS: Readonly<Record<CountryCode, CountryPack>> = Object.freeze({
  AE: countryPackSchema.parse(withGulfNumbers(AE_PACK, GULF_PACKS)),
  AO: countryPackSchema.parse(AO_PACK),
  AR: countryPackSchema.parse(AR_PACK),
  AT: countryPackSchema.parse(AT_PACK),
  AU: countryPackSchema.parse(AU_PACK),
  BD: countryPackSchema.parse(BD_PACK),
  BE: countryPackSchema.parse(BE_PACK),
  BF: countryPackSchema.parse(BF_PACK),
  BI: countryPackSchema.parse(BI_PACK),
  BJ: countryPackSchema.parse(BJ_PACK),
  BO: countryPackSchema.parse(BO_PACK),
  BR: countryPackSchema.parse(BR_PACK),
  BY: countryPackSchema.parse(BY_PACK),
  CD: countryPackSchema.parse(CD_PACK),
  CF: countryPackSchema.parse(CF_PACK),
  CG: countryPackSchema.parse(CG_PACK),
  CH: countryPackSchema.parse(CH_PACK),
  CI: countryPackSchema.parse(CI_PACK),
  CL: countryPackSchema.parse(CL_PACK),
  CM: countryPackSchema.parse(CM_PACK),
  CN: countryPackSchema.parse(CN_PACK),
  CO: countryPackSchema.parse(CO_PACK),
  CR: countryPackSchema.parse(CR_PACK),
  CV: countryPackSchema.parse(CV_PACK),
  DE: countryPackSchema.parse(DE_PACK),
  DO: countryPackSchema.parse(DO_PACK),
  EC: countryPackSchema.parse(EC_PACK),
  EG: countryPackSchema.parse(EG_PACK),
  ES: countryPackSchema.parse(ES_PACK),
  FR: countryPackSchema.parse(FR_PACK),
  GA: countryPackSchema.parse(GA_PACK),
  GH: countryPackSchema.parse(GH_PACK),
  GN: countryPackSchema.parse(GN_PACK),
  GB: countryPackSchema.parse(GB_PACK),
  GQ: countryPackSchema.parse(GQ_PACK),
  GT: countryPackSchema.parse(GT_PACK),
  GW: countryPackSchema.parse(GW_PACK),
  HN: countryPackSchema.parse(HN_PACK),
  ID: countryPackSchema.parse(ID_PACK),
  IE: countryPackSchema.parse(IE_PACK),
  IN: countryPackSchema.parse(IN_PACK),
  JP: countryPackSchema.parse(JP_PACK),
  KE: countryPackSchema.parse(KE_PACK),
  WS: countryPackSchema.parse(WS_PACK),
  TO: countryPackSchema.parse(TO_PACK),
  TV: countryPackSchema.parse(TV_PACK),
  KI: countryPackSchema.parse(KI_PACK),
  AG: countryPackSchema.parse(AG_PACK),
  DM: countryPackSchema.parse(DM_PACK),
  KN: countryPackSchema.parse(KN_PACK),
  LC: countryPackSchema.parse(LC_PACK),
  FJ: countryPackSchema.parse(FJ_PACK),
  PG: countryPackSchema.parse(PG_PACK),
  SB: countryPackSchema.parse(SB_PACK),
  NR: countryPackSchema.parse(NR_PACK),
  MH: countryPackSchema.parse(MH_PACK),
  FM: countryPackSchema.parse(FM_PACK),
  PW: countryPackSchema.parse(PW_PACK),
  MT: countryPackSchema.parse(MT_PACK),
  JM: countryPackSchema.parse(JM_PACK),
  BS: countryPackSchema.parse(BS_PACK),
  BZ: countryPackSchema.parse(BZ_PACK),
  GY: countryPackSchema.parse(GY_PACK),
  TT: countryPackSchema.parse(TT_PACK),
  BB: countryPackSchema.parse(BB_PACK),
  GD: countryPackSchema.parse(GD_PACK),
  VC: countryPackSchema.parse(VC_PACK),
  GM: countryPackSchema.parse(GM_PACK),
  SL: countryPackSchema.parse(SL_PACK),
  LR: countryPackSchema.parse(LR_PACK),
  KG: countryPackSchema.parse(KG_PACK),
  KZ: countryPackSchema.parse(KZ_PACK),
  LI: countryPackSchema.parse(LI_PACK),
  LU: countryPackSchema.parse(LU_PACK),
  MC: countryPackSchema.parse(MC_PACK),
  MG: countryPackSchema.parse(MG_PACK),
  ML: countryPackSchema.parse(ML_PACK),
  MX: countryPackSchema.parse(MX_PACK),
  MZ: countryPackSchema.parse(MZ_PACK),
  NE: countryPackSchema.parse(NE_PACK),
  NG: countryPackSchema.parse(NG_PACK),
  NI: countryPackSchema.parse(NI_PACK),
  NZ: countryPackSchema.parse(NZ_PACK),
  PA: countryPackSchema.parse(PA_PACK),
  PE: countryPackSchema.parse(PE_PACK),
  CA: countryPackSchema.parse(CA_PACK),
  HT: countryPackSchema.parse(HT_PACK),
  PH: countryPackSchema.parse(PH_PACK),
  PK: countryPackSchema.parse(PK_PACK),
  PT: countryPackSchema.parse(PT_PACK),
  PY: countryPackSchema.parse(PY_PACK),
  QA: countryPackSchema.parse(withGulfNumbers(QA_PACK, GULF_PACKS)),
  RU: countryPackSchema.parse(RU_PACK),
  RW: countryPackSchema.parse(RW_PACK),
  SC: countryPackSchema.parse(SC_PACK),
  SG: countryPackSchema.parse(SG_PACK),
  SN: countryPackSchema.parse(SN_PACK),
  ST: countryPackSchema.parse(ST_PACK),
  SV: countryPackSchema.parse(SV_PACK),
  TG: countryPackSchema.parse(TG_PACK),
  TD: countryPackSchema.parse(TD_PACK),
  DJ: countryPackSchema.parse(DJ_PACK),
  KM: countryPackSchema.parse(KM_PACK),
  TL: countryPackSchema.parse(TL_PACK),
  TZ: countryPackSchema.parse(TZ_PACK),
  UG: countryPackSchema.parse(UG_PACK),
  US: countryPackSchema.parse(US_PACK),
  UY: countryPackSchema.parse(UY_PACK),
  VE: countryPackSchema.parse(VE_PACK),
  VN: countryPackSchema.parse(VN_PACK),
  VU: countryPackSchema.parse(VU_PACK),
  ZM: countryPackSchema.parse(ZM_PACK),
  ZW: countryPackSchema.parse(ZW_PACK),
  MW: countryPackSchema.parse(MW_PACK),
  MU: countryPackSchema.parse(MU_PACK),
  ZA: countryPackSchema.parse(ZA_PACK),
  NA: countryPackSchema.parse(NA_PACK),
  BW: countryPackSchema.parse(BW_PACK),
  LS: countryPackSchema.parse(LS_PACK),
  SZ: countryPackSchema.parse(SZ_PACK),
  SS: countryPackSchema.parse(SS_PACK),
  SD: countryPackSchema.parse(SD_PACK),
  KW: countryPackSchema.parse(withGulfNumbers(KW_PACK, GULF_PACKS)),
  BH: countryPackSchema.parse(withGulfNumbers(BH_PACK, GULF_PACKS)),
  OM: countryPackSchema.parse(withGulfNumbers(OM_PACK, GULF_PACKS)),
  SA: countryPackSchema.parse(withGulfNumbers(SA_PACK, GULF_PACKS)),
  YE: countryPackSchema.parse(withGulfNumbers(YE_PACK, GULF_PACKS)),
  IQ: levant(IQ_PACK),
  SY: levant(SY_PACK),
  JO: levant(JO_PACK),
  PS: levant(PS_PACK),
  LB: levant(LB_PACK),
  MA: levant(MA_PACK),
  DZ: levant(DZ_PACK),
  TN: levant(TN_PACK),
  LY: levant(LY_PACK),
  MR: levant(MR_PACK),
  SO: levant(SO_PACK),
});

/**
 * The countries whose packs `levant` builds, and the ids of the entries only they hold.
 * What keeps, reuses and drafts an answer (`fill/yourself.ts`) reads these, so a new country needs no list of its own.
 */
export const BUILT_BY_LEVANT: ReadonlySet<CountryCode> = builtByLevant;
const entryIds = (built: boolean): string[] =>
  Object.values(COUNTRY_PACKS)
    .filter(({ code }) => builtByLevant.has(code) === built)
    .flatMap(({ idFields, sensitiveQuestions }) => [...idFields, ...sensitiveQuestions])
    .map(({ id }) => id);
const elsewhere = new Set(entryIds(false));
export const LEVANT_ENTRIES: ReadonlySet<string> = new Set(
  entryIds(true).filter((id) => !elsewhere.has(id)),
);

export function packFor(code: CountryCode): CountryPack | null {
  return Object.hasOwn(COUNTRY_PACKS, code) ? COUNTRY_PACKS[code]! : null;
}

/** Which of a language's countries have a pack, and which are still missing. */
export function coverage(language: LanguageCode): {
  covered: CountryCode[];
  missing: CountryCode[];
} {
  const all = LANGUAGE_COUNTRIES[language];
  return {
    covered: all.filter((c) => packFor(c) !== null),
    missing: all.filter((c) => packFor(c) === null),
  };
}
