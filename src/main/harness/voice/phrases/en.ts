/**
 * English phrases for the fast path, matched against the whole request, folded. Every other
 * language has a table with the same intents (`index.ts`).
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
/** Stops a change Alex is still making to the documents. */
export const CANCEL_EDIT = [
  'stop the change',
  'stop that change',
  'cancel the change',
  'cancel that change',
  'stop the edit',
  'cancel the edit',
  'cancel that edit',
  'stop editing',
];
export const UNDO = ['undo', 'undo that', 'undo it'];
export const REDO = ['redo', 'redo that', 'redo it'];
export const PAUSE = ['pause', 'pause the queue'];
export const RESUME = ['resume', 'resume the queue', 'start the queue again'];
export const NEXT = ['next', 'next page', 'go to the next page'];
/** On a form being filled: what is still to fill. */
export const LIST_REMAINING = [
  'whats left',
  'what is left',
  'what else is left',
  'whats remaining',
  'what is remaining',
  'what do i still need to fill',
];
/**
 * Only shows where the button is, so it is matched before the submit words, and only as these
 * whole questions: anything more ("… and click it") is a request to send.
 */
export const WHERE_IS_SUBMIT = [
  'where is the submit button',
  'wheres the submit button',
  'where is submit',
  'wheres submit',
  'show me the submit button',
];
/** On a form being filled: Alex leaves the page to the person until they say continue. */
export const TAKE_OVER = [
  'stop ill do this part',
  'ill do this part',
  'stop ill do this',
  'let me do this part',
  'ill take it from here',
  'stop ill take it from here',
];
export const SKIP_OPTIONAL = [
  'skip the optional questions',
  'skip optional questions',
  'skip the optional fields',
  'skip optional fields',
  'skip the optional ones',
];
/** On a form being filled with no yes or no asked: go on filling. */
export const RESUME_FILL = ['continue', 'go on', 'keep going', 'carry on'];
/** Filling together: Alex fills the rest of the form by itself. */
export const FILL_REST = [
  'fill the rest',
  'fill in the rest',
  'fill out the rest',
  'fill the rest for me',
  'fill in the rest for me',
  'you fill the rest',
  'do the rest',
  'you do the rest',
];
/** The page's empty name, email, phone and address fields, from Your details. */
export const FILL_CONTACT = [
  'fill in my contact info',
  'fill in my contact information',
  'fill in my contact details',
  'fill my contact info',
  'fill my contact information',
  'fill my contact details',
  'fill out my contact info',
  'fill out my contact information',
  'fill out my contact details',
  'put in my contact info',
  'put in my contact details',
  'add my contact info',
  'add my contact details',
];
export const READ_ALOUD = [
  'repeat',
  'say that again',
  'read it',
  'read it again',
  'read it to me',
  'read that',
];
export const SHOW_CHANGES = ['show changes', 'show me what changed', 'what changed'];
/** Read back before anything happens: approving writes the files. */
export const APPROVE_DOCUMENTS = [
  'approve them',
  'approve both',
  'approve the documents',
  'approve my documents',
];
export const HELP = ['help', 'what can i say', 'what can you do', 'what can i ask'];
export const STOP_LISTENING = ['stop listening', 'turn off voice mode', 'voice mode off'];
