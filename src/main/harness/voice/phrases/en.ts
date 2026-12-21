/**
 * English phrases for the fast path. Everything is lower case, without punctuation, matched
 * against the whole request. Other languages go to the model.
 */

/** A request holding one of these words is a request to send in an application. */
export const SUBMIT_WORDS: readonly string[] = [
  'submit',
  'submits',
  'submitted',
  'submitting',
  'submission',
  // How a speech model often hears "submit".
  'summit',
  'summits',
  'summitted',
  'summitting',
  'send',
  'sends',
  'sent',
  'sending',
  'apply',
  'applies',
  'applied',
  'applying',
  'finish',
  'finishes',
  'finished',
  'finishing',
];

export const YES = [
  'yes',
  'yeah',
  'yep',
  'yup',
  'ok',
  'okay',
  'sure',
  'go ahead',
  'do it',
  'continue',
];
export const NO = ['no', 'nope', 'nah', 'not now'];
export const CANCEL = ['cancel', 'stop', 'never mind', 'nevermind'];
export const UNDO = ['undo', 'undo that', 'undo it', 'go back'];
export const REDO = ['redo', 'redo that', 'redo it'];
export const PAUSE = ['pause', 'pause the queue'];
export const RESUME = ['resume', 'resume the queue'];
export const NEXT = ['next', 'next page', 'go to the next page'];
export const READ_ALOUD = ['repeat', 'say that again', 'read it', 'read it to me', 'read that'];
export const HELP = ['help', 'what can i say', 'what can you do', 'what can i ask'];
export const STOP_LISTENING = ['stop listening', 'turn off voice mode', 'voice mode off'];
/** Words that have no command in the first version; the model or a later phase handles them. */
export const NOT_FAST = ['louder', 'slower', 'faster', 'quieter'];
