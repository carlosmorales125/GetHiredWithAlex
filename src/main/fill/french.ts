import type { FieldKey } from './field-labels';

/**
 * French labels that hold a word of a field Alex fills but ask for something else. Every function
 * takes a normalized label (`normalizeLabel`), with or without its accents.
 */
const words = (list: string) =>
  new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])(?:${list})(?![\\p{L}\\p{M}\\p{N}])`, 'u');

/** The same words, unless one of the others is there too. */
const wordsWithout = (others: string, list: string) =>
  new RegExp(`^(?!.*(?<!\\p{L})(?:${others}))(?:.*)${words(list).source}`, 'u');

/**
 * A family or given name that may differ from the one Your details keep: the birth name ("Nom de
 * naissance", "Nom de jeune fille", "Nom patronymique"), the one used besides it ("Nom d'usage", "Nom
 * marital", "Nom d'épouse"), and "Prénom d'usage", also the name a transgender person has chosen.
 */
const OTHER_NAME = words(
  "de naissance|[àa] la naissance|de jeune fille|de fille|d'usage|usage|nom usuel|marital|marié|mariée|marie|mariee|d'[ée]pou(?:x|se)|d'alliance|d'artiste|de sc[èe]ne|patronymique|de plume|autre pr[ée]nom|commercial|de l[a'] ?(?:entreprise|soci[ée]t[ée])",
);

/** "Nom du poste", "Nom d'utilisateur", "Nom et prénom du responsable": the name of another. */
const NAME_OF =
  /(?<![\p{L}\p{M}\p{N}])(?:pr[ée])?noms?(?: s)? (?:de|du|des|du\/de) |(?<![\p{L}\p{M}\p{N}])(?:pr[ée])?noms?(?: s)? d'/u;
/** Unless it is the applicant's, or the family name itself. */
const OWN_NAME =
  /(?<![\p{L}\p{M}\p{N}])(?:pr[ée])?noms?(?: s)? (?:de |du |des |du\/de )?(?:la |l')?(?:famille|candidate?|postulante?|demandeu(?:r|se)|int[ée]ress[ée]e?|signataire)(?![\p{L}\p{M}\p{N}])/u;

/** Whether a label asks for the name of a thing or of another person. */
export const namesFrenchThing = (text: string): boolean =>
  NAME_OF.test(text) && !OWN_NAME.test(text);

/** Whether a name field asks for a name Your details don't keep. */
export const asksOtherFrenchName = (text: string): boolean =>
  OTHER_NAME.test(text) || namesFrenchThing(text);

const OF_ANOTHER =
  "(?:du|de la|de votre|de ton|d'une?|de l') ?(?:personne|garante?|caution|parrain|marraine|recruteu(?:r|se)|r[ée]f[ée]rente?|r[ée]f[ée]rence|manage(?:r|use)|responsable|coll[èe]gue|sup[ée]rieure?|tut(?:eur|rice))";
const OF_JOB =
  "natale?s?|souhait[ée]e?s?|d[ée]sir[ée]e?s?|pr[ée]f[ée]r[ée]e?s?|recherch[ée]e?s?|(?:du|de) (?:poste|travail|stage|mission)|de l'(?:emploi|entreprise|employeur|offre)";

/** What a label holding a field's word asks for instead, which is asked. */
const ANOTHER: Partial<Record<FieldKey, RegExp>> = {
  // "Adresse IP", "Adresse du site"; "Adresse de votre e-mail" has no label of its own.
  street: words('ip|mac|url|web|site|e-mails?|emails?|mails?|courriels?|github|' + OF_ANOTHER),
  // "Êtes-vous mobile ?", "Avez-vous un ordinateur portable ?", "Développement mobile", and the
  // country's code or kind of phone.
  phone: words(
    '(?:[êe]tes-vous|es-tu|[êe]tre) (?:\\S+ )?mobile|personne à (?:joindre|contacter|pr[ée]venir)|avaliste|domicile|g[ée]ographique(?:ment)?|d[ée]veloppement|d[ée]veloppeur|applications?|applis?|ordinateur|pc|indicatif|type de|op[ée]rateur|syst[èe]me|' +
      OF_ANOTHER,
  ),
  // "Téléphone du parrain", "E-mail de votre recruteur": of the person who recommends or hires.
  email: words(OF_ANOTHER),
  // The place wanted, the job's or where the person was born, not where the person lives.
  city: words(OF_JOB),
  postalCode: words(OF_JOB),
  // "Date de début du poste actuel", "de la formation": a date of the past.
  startDate: words(
    '(?:poste|emploi|contrat|travail) (?:actuel|pr[ée]c[ée]dent|occup[ée])|dernier (?:poste|emploi)|formation|[ée]tudes|scolarit[ée]',
  ),
  // "Parrainage" is also a colleague's recommendation.
  sponsorship: wordsWithout(
    'visa|permis|travailler|titre|immigration',
    'nom|salari[ée]e?|collaborat\\p{L}*|coll[èe]gue|code|ami|amie|coopt\\p{L}*|programme|employ[ée]e?',
  ),
  country: words('indicatif|code (?:du )?pays|pr[ée]fixe|hors du pays'),
  // "État d'avancement", "État actuel de vos études", "Mobilité en province", "En région parisienne".
  region: words(
    "natale?s?|souhait[ée]e?s?|[ée]tat (?:d'|(?:de|du|des) (?!r[ée]sidence)|actuel)[^ ]*|en province|en r[ée]gion|r[ée]gion parisienne",
  ),
  // "Date d'établissement de la CNIB": when a document was issued.
  school: words("(?:date|lieu|pays) d'[ée]tablissement"),
  degree: words(
    "(?:date|ann[ée]e|lieu|pays|mention|copie|num[ée]ro) (?:d'|de |du |des |de votre )?(?:obtention|dipl[ôo]mes?)|copie",
  ),
  // "Avez-vous besoin d'une autorisation de travail ?" is the other way round.
  authorized: words(
    "besoin|pays o[ùu]|quels? pays|n[ée]cessit(?:é|e|ez|erez|erait)|num[ée]ro|n|date|expiration|expire|type d[e']|valable jusqu.*",
  ),
};

/**
 * "Êtes-vous mobile ?", "Développement mobile" read as English, where "mobile" is a phone: a French form
 * for a job posted in English.
 */
export const asksFrenchMobility = (text: string): boolean =>
  words('[êe]tes-vous|es-tu|g[ée]ographique(?:ment)?|d[ée]veloppement|d[ée]veloppeur').test(text);

/** Whether a French label holding a field's word asks for something else (`ANOTHER`). */
export const asksAnotherInFrench = (key: FieldKey, text: string): boolean =>
  ANOTHER[key]?.test(text) ?? false;

/** French words that make a pay field ask what the person earns now or earned last. */
export const FRENCH_NOW_OR_BEFORE: readonly string[] = [
  'actuel',
  'actuelle',
  'actuels',
  'actuelles',
  'actuellement',
  'précédent',
  'précédente',
  'précédents',
  'précédentes',
  'precedent',
  'precedente',
  'dernier',
  'dernière',
  'derniers',
  'dernières',
  'derniere',
  'dernieres',
  'antérieur',
  'antérieure',
  'anterieur',
  'anterieure',
  'perçu',
  'perçue',
  'percu',
  'percue',
  'gagnez-vous',
  'touchez-vous',
  'en cours',
];

/** French words for the period of a pay field. */
export const FRENCH_MONTHLY: readonly string[] = [
  'mensuel',
  'mensuelle',
  'mensuels',
  'mensuelles',
  'par mois',
  '/mois',
  '/ mois',
];
export const FRENCH_YEARLY: readonly string[] = [
  'annuel',
  'annuelle',
  'annuels',
  'annuelles',
  'par an',
  '/an',
  '/ an',
];

/** "Type de pièce d'identité", "Type de document": the kind of an ID, whose number comes next. */
export const asksFrenchDocumentKind = (label: string): boolean =>
  /(?<!\p{L})(?:type|nature) (?:de |du |de la )?(?:pi[èe]ce|document|titre|justificatif)/iu.test(
    label,
  );
/** "Numéro de la pièce", "N° de document": an ID's number by its name. */
export const asksFrenchDocumentNumber = (label: string): boolean =>
  /(?:num[ée]ro|n\.?[º°]) (?:de |du |de la )?(?:pi[èe]ce|document|titre)/iu.test(label);
