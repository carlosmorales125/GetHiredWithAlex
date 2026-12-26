import { describe, expect, it } from 'vitest';
import { FIELD_LABELS, labelKey } from '../../src/main/fill/field-labels';
import { mayPlace, resolveField, type Profile } from '../../src/main/fill/resolve';
import { labelLanguage } from '../../src/main/fill/yourself';
import { clickKind } from '../../src/main/harness/guards/submit';
import { item } from '../fixtures/forms/common-fields';

const items = (availability: Record<string, unknown> = {}) => [
  item('person', { firstName: 'Camille', middleName: 'Louise', lastName: 'Moreau', country: 'FR' }),
  item('phone', { number: '+33 6 12 34 56 78', primary: true }),
  item('email', { address: 'camille@example.com', primary: true }),
  item('address', {
    street: 'rue de Rivoli',
    number: '12 bis',
    unit: 'Bâtiment B',
    city: 'Paris',
    postalCode: '75004',
    country: 'FR',
  }),
  item('authorization', { country: 'FR', authorized: 'yes' }),
  item('school', { school: 'Université de Lille', degree: 'Master', field: 'Informatique' }),
  item('availability', { salaryAmount: 48000, salaryPeriod: 'year', ...availability }),
];
const read = (label: string, more: Partial<Profile> = {}) => {
  const result = resolveField(
    { label, type: 'text' },
    { items: items(), bank: () => null, language: 'fr', jobCountry: null, ...more },
  );
  return result.kind === 'fill' ? result.value : result.kind;
};

describe('French names', () => {
  it('fills the whole name in the order of the label', () => {
    expect(read('Nom et prénom')).toBe('Moreau Camille');
    expect(read('NOM Prénom')).toBe('Moreau Camille');
    expect(read('Prénom / Nom')).toBe('Camille Moreau');
    expect(read('Nom et prénoms')).toBe('Moreau Camille Louise');
    expect(read('Noms et prénoms')).toBe('Moreau Camille Louise');
    expect(read('Nom complet')).toBe('Camille Louise Moreau');
    expect(read('Nom et prénom du candidat')).toBe('Moreau Camille');
  });
  it('fills each part, with or without its accents', () => {
    expect(read('Nom')).toBe('Moreau');
    expect(read('Nom de famille *')).toBe('Moreau');
    expect(read('Nom du/de la candidat(e)')).toBe('Moreau');
    expect(read('Prénom')).toBe('Camille');
    expect(read('PRENOM')).toBe('Camille');
    expect(read('Prénom(s)')).toBe('Camille');
    expect(read('Prénoms')).toBe('Camille Louise');
    expect(read('Autres prénoms')).toBe('Louise');
    expect(read('Prénom usuel')).toBe('Camille');
  });
  it('asks the birth name and the name in use, never filling the family name', () => {
    for (const label of [
      'Nom de naissance',
      'Nom de naissance (si différent)',
      'Nom de jeune fille',
      "Nom d'usage",
      'Nom d’usage',
      'Nom usuel',
      'Nom marital',
      'Nom patronymique',
      "Prénom d'usage",
    ]) {
      expect(read(label), label).toBe('ask');
      const language = labelLanguage(label, 'en', 'FR');
      expect(mayPlace(label, language, 'FR'), label).toBe(false);
    }
  });
  it('never fills the name of a thing or of another person', () => {
    for (const label of [
      "Nom de l'employeur",
      'Nom du poste',
      "Nom d'utilisateur",
      'Nom de l’entreprise',
      'Nom et prénom du responsable',
      'Prénom du responsable',
      'Prénom et nom de votre contact',
      'Nom du site',
      'Nom du recommandataire',
    ]) {
      expect(read(label), label).toBe('ask');
      expect(mayPlace(label, 'fr', 'FR'), label).toBe(false);
    }
  });
});

describe('French contact details', () => {
  it('reads the email however it is written, never the street', () => {
    for (const label of [
      'Mail',
      'Mél.',
      'Courriel',
      'Adresse mail',
      'Adresse email',
      'Adresse e-mail',
    ])
      expect(read(label), label).toBe('camille@example.com');
    for (const label of ['Adresse IP', 'Adresse du site web de votre projet'])
      expect(labelKey(label, 'fr'), label).not.toBe('street');
  });
  it('reads the phone, and no other thing that is mobile or portable', () => {
    for (const label of ['Tél.', 'Téléphone', 'N° de téléphone', 'Téléphone portable', 'Mobile'])
      expect(read(label), label).toBe('+33 6 12 34 56 78');
    expect(read('À quel numéro de téléphone êtes-vous joignable ?')).toBe('+33 6 12 34 56 78');
    for (const label of [
      'Êtes-vous mobile ?',
      'Êtes-vous mobile géographiquement ?',
      'Avez-vous un ordinateur portable ?',
      'Expérience en développement mobile',
      'Type de téléphone',
    ])
      for (const language of ['fr', 'en'] as const)
        expect(read(label, { language }), `${language} ${label}`).toBe('ask');
  });
  it('puts the number before the street and the complement in its own field', () => {
    expect(read('Adresse')).toBe('12 bis rue de Rivoli, Bâtiment B');
    expect(read('N° et nom de la rue')).toBe('12 bis rue de Rivoli');
    expect(read('Numéro et rue')).toBe('12 bis rue de Rivoli');
    for (const label of ['Rue', 'Voie', 'Nom de la voie', 'Nom de la rue'])
      expect(read(label), label).toBe('rue de Rivoli');
    for (const label of ['N°', 'Numéro', 'Numéro de voie'])
      expect(read(label), label).toBe('12 bis');
    for (const label of ["Complément d'adresse", 'Complement d’adresse', 'Adresse ligne 2'])
      expect(read(label), label).toBe('Bâtiment B');
    for (const label of ['Code postal', 'CP']) expect(read(label), label).toBe('75004');
  });
  it('reads the country, not its phone code', () => {
    for (const label of ['Pays', 'Pays/Région', 'Pays / Région de résidence'])
      expect(read(label), label).toBe('France');
    for (const label of ['Indicatif pays', 'Code pays']) expect(read(label), label).toBe('ask');
  });
  it('takes no state of something for a region', () => {
    const at = {
      items: [
        ...items().filter(({ kind }) => kind !== 'address'),
        item('address', { street: 'Rue 1', city: 'Lausanne', region: 'Vaud', country: 'CH' }),
      ],
    };
    expect(read('Canton', at)).toBe('Vaud');
    expect(read('État de résidence', at)).toBe('Vaud');
    for (const label of [
      "État d'avancement de votre projet",
      'Habitez-vous en région parisienne ?',
    ])
      expect(read(label, at), label).toBe('ask');
  });
});

describe('French work questions', () => {
  it('fills the pay wanted for the period saved, and asks the pay now or before', () => {
    for (const label of [
      'Prétentions',
      'Prétention salariale',
      'Salaire souhaité',
      'Rémunération annuelle brute souhaitée',
    ])
      expect(read(label), label).toBe('48000');
    expect(read('Salaire mensuel souhaité')).toBe('ask');
    const monthly = { items: items({ salaryAmount: 3000, salaryPeriod: 'month' }) };
    expect(read('Salaire mensuel souhaité', monthly)).toBe('3000');
    expect(read('Salaire annuel souhaité', monthly)).toBe('ask');
    for (const label of [
      'Salaire actuel',
      'Prétentions et salaires actuels',
      'Dernière rémunération',
      'Rémunération précédente',
      'Salaire perçu',
    ])
      expect(read(label), label).toBe('ask');
  });
  it('answers the work permission, not the need of one or where', () => {
    expect(read('Êtes-vous autorisé(e) à travailler en France ?')).toBe('oui');
    expect(labelKey("Avez-vous besoin d'une autorisation de travail ?", 'fr')).toBeNull();
    expect(read('Pays où vous êtes autorisé à travailler')).toBe('ask');
  });
  it('fills the degree, not its date', () => {
    expect(read('Dernier diplôme obtenu')).toBe('Master');
    expect(read("Date d'obtention du diplôme")).toBe('ask');
  });
  it('knows every French label with and without its accents', () => {
    for (const [key, labels] of Object.entries(FIELD_LABELS.fr))
      for (const label of labels ?? [])
        expect(labels, key).toContain(label.normalize('NFD').replace(/\p{M}/gu, ''));
  });
});

describe('French buttons', () => {
  const button = (name: string, filledOnPage = true) =>
    clickKind({ role: 'button', name, href: null, filledOnPage });

  it('stops on every way to send', () => {
    for (const name of [
      'Postuler',
      'Je postule',
      'Postulez maintenant',
      'Envoyer',
      'Envoyez votre CV',
      "J'envoie ma candidature",
      'Valider',
      'Valider ma candidature',
      'Valider et continuer',
      'Déposer ma candidature',
      'Deposer ma candidature',
      'Déposer mon CV',
      'Transmettre',
      'Transmettre mon dossier',
      'Soumission',
      'Soumettre',
      'Enregistrer et envoyer',
      'Sauvegarder et postuler',
      'Vérifier et envoyer',
    ])
      expect(button(name), name).toBe('submit');
    for (const name of ['Postuler en un clic', 'Candidature simplifiée', 'Candidature en 1 clic']) {
      expect(button(name, false), name).toBe('submit');
      expect(
        clickKind({ role: 'link', name, href: 'https://a.example/1', filledOnPage: false }),
        name,
      ).toBe('submit');
    }
  });

  it('never clicks a sign-up button, which is not read', () => {
    for (const name of ["S'inscrire", "Je m'inscris", 'Créer un compte'])
      expect(button(name), name).not.toBe('go_on');
  });

  it('goes on through the form', () => {
    for (const name of [
      'Sauvegarder',
      'Enregistrer',
      'Enregistrer comme brouillon',
      'Enregistrer et continuer',
      'Sauvegarder et continuer',
      'Suivant',
      'Étape suivante',
      'Poursuivre',
      'Précédent',
      'Étape précédente',
      'Déposer un fichier',
      'Glissez-déposez un fichier',
      'Sélectionner un fichier',
      'Tout refuser',
    ])
      expect(button(name), name).toBe('go_on');
  });
});
