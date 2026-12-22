import type { PhraseTable } from './index';

/**
 * French, as people say it to an app (tu, and vous where it is as common). "Annuler" is both
 * cancel and undo in French; alone it cancels, and undo has its own words.
 */
export default {
  YES: [
    'oui',
    'ouais',
    "d'accord",
    'ok',
    'vas-y',
    'allez-y',
    'fais-le',
    'bien sûr',
    'continue',
    'continuer',
  ],
  NO: ['non', 'pas maintenant', 'non merci'],
  CANCEL: ['annule', 'annuler', 'arrête', 'stop', 'laisse tomber', 'oublie'],
  CANCEL_EDIT: [
    'arrête la modification',
    'annule la modification',
    'annule cette modification',
    'arrête de modifier',
  ],
  UNDO: ['défaire', 'défais ça', 'annule la dernière modification', 'reviens en arrière'],
  REDO: ['rétablir', 'rétablis', 'rétablis ça', 'refais', 'refais-le'],
  PAUSE: ['pause', 'mets en pause', "mets la file d'attente en pause", 'mets la file en pause'],
  RESUME: [
    'reprends',
    'reprendre',
    "reprends la file d'attente",
    "relance la file d'attente",
    'relance la file',
  ],
  NEXT: ['suivant', 'page suivante', 'passe à la page suivante', 'va à la page suivante'],
  LIST_REMAINING: [
    "qu'est-ce qui reste",
    'que reste-t-il',
    'il reste quoi',
    "qu'est-ce qu'il me reste à remplir",
  ],
  WHERE_IS_SUBMIT: [
    'où est le bouton envoyer',
    "où est le bouton d'envoi",
    'où est le bouton pour envoyer',
    'montre-moi le bouton envoyer',
  ],
  TAKE_OVER: [
    "je m'occupe de cette partie",
    'laisse-moi faire cette partie',
    'je prends le relais',
    "arrête je m'en occupe",
    "je continue à partir d'ici",
  ],
  SKIP_OPTIONAL: [
    'passe les questions facultatives',
    'saute les questions facultatives',
    'ignore les questions facultatives',
    'passe les champs facultatifs',
    'ignore les champs facultatifs',
  ],
  RESUME_FILL: ['continue', 'continuer', 'vas-y', 'poursuis', 'on continue'],
  FILL_REST: ['remplis le reste', 'remplis le reste pour moi', 'fais le reste'],
  FILL_CONTACT: [
    'remplis mes coordonnées',
    'mets mes coordonnées',
    'ajoute mes coordonnées',
    'remplis mes informations de contact',
  ],
  READ_ALOUD: ['répète', 'redis-le', 'lis-le', 'lis-le-moi', 'relis-le', 'lis ça'],
  SHOW_CHANGES: [
    'montre les modifications',
    'montre-moi les modifications',
    "qu'est-ce qui a changé",
    'montre les changements',
  ],
  APPROVE_DOCUMENTS: [
    'approuve-les',
    'approuve les deux',
    'approuve les documents',
    'approuve mes documents',
  ],
  HELP: ['aide', 'que puis-je dire', "qu'est-ce que je peux dire", 'que peux-tu faire'],
  STOP_LISTENING: [
    "arrête d'écouter",
    'désactive le mode vocal',
    'mode vocal désactivé',
    'coupe le mode vocal',
  ],
  POLITE: ["s'il te plaît", "s'il vous plaît"],
} satisfies PhraseTable;
