import type { PhraseTable } from './index';

/**
 * German, as people say it to an app (du). A bare "weiter" is the next page, as on a form's own
 * button; "mach weiter" goes on with what Alex does. "Wiederholen" reads again while
 * "wiederherstellen" redoes.
 */
export default {
  YES: [
    'ja',
    'okay',
    'ok',
    'klar',
    'gerne',
    'mach das',
    'mach es',
    'los',
    'in ordnung',
    'fortfahren',
  ],
  NO: ['nein', 'jetzt nicht', 'lieber nicht', 'nö'],
  CANCEL: ['abbrechen', 'brich ab', 'stopp', 'stop', 'halt', 'vergiss es'],
  CANCEL_EDIT: [
    'änderung abbrechen',
    'brich die änderung ab',
    'hör auf zu bearbeiten',
    'bearbeitung abbrechen',
  ],
  UNDO: ['rückgängig', 'mach das rückgängig', 'mach es rückgängig', 'rückgängig machen'],
  REDO: ['wiederherstellen', 'stell das wieder her', 'stell es wieder her'],
  PAUSE: [
    'pause',
    'pausieren',
    'pausiere die warteschlange',
    'warteschlange pausieren',
    'halte die warteschlange an',
  ],
  RESUME: [
    'fortsetzen',
    'setze die warteschlange fort',
    'warteschlange fortsetzen',
    'mach mit der warteschlange weiter',
  ],
  NEXT: ['weiter', 'nächste seite', 'zur nächsten seite', 'geh zur nächsten seite', 'nächste'],
  LIST_REMAINING: [
    'was fehlt noch',
    'was ist noch übrig',
    'was muss ich noch ausfüllen',
    'was bleibt noch',
  ],
  WHERE_IS_SUBMIT: [
    'wo ist der absenden-button',
    'wo ist der button zum absenden',
    'wo ist absenden',
    'zeig mir den absenden-button',
    'wo ist die schaltfläche absenden',
  ],
  TAKE_OVER: [
    'ich mache diesen teil',
    'lass mich diesen teil machen',
    'ab hier mache ich das',
    'stopp ich mach das selbst',
    'ich übernehme',
  ],
  SKIP_OPTIONAL: [
    'überspring die optionalen fragen',
    'überspringe die optionalen fragen',
    'optionale fragen überspringen',
    'überspring die optionalen felder',
    'optionale felder überspringen',
  ],
  RESUME_FILL: ['mach weiter', 'weitermachen', 'fortfahren'],
  FILL_REST: [
    'füll den rest aus',
    'fülle den rest aus',
    'füll den rest für mich aus',
    'mach den rest',
  ],
  FILL_CONTACT: [
    'füll meine kontaktdaten aus',
    'fülle meine kontaktdaten aus',
    'trag meine kontaktdaten ein',
    'meine kontaktdaten eintragen',
  ],
  READ_ALOUD: [
    'wiederhole das',
    'wiederholen',
    'sag das noch mal',
    'sag es noch einmal',
    'lies es vor',
    'lies das vor',
    'lies es mir vor',
  ],
  SHOW_CHANGES: [
    'zeig die änderungen',
    'zeig mir die änderungen',
    'was hat sich geändert',
    'was wurde geändert',
  ],
  APPROVE_DOCUMENTS: [
    'gib sie frei',
    'gib beide frei',
    'gib die dokumente frei',
    'dokumente freigeben',
  ],
  HELP: ['hilfe', 'was kann ich sagen', 'was kannst du', 'was kannst du tun'],
  STOP_LISTENING: [
    'hör auf zuzuhören',
    'sprachmodus aus',
    'sprachmodus ausschalten',
    'schalte den sprachmodus aus',
  ],
  POLITE: ['bitte'],
} satisfies PhraseTable;
