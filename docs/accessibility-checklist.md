# Screen reader checklist

Automated tests cover axe rules, layout at 200% text, keyboard-only use and reduced motion. They can't tell whether a screen reader says the right thing at the right time. Run this list by hand before a release, on each system:

- **macOS:** VoiceOver (Cmd+F5), in Alex's packaged app.
- **Windows:** NVDA (free from nvaccess.org), in browse mode and focus mode.
- **Linux:** Orca (Super+Alt+S on GNOME).

Do the whole list once in English and once in Arabic (Settings → Language), so right-to-left reading order is checked too. Write down what you heard when something is wrong, with the screen and the step.

## Every screen
- [ ] The window title is read when the screen opens, and names the screen.
- [ ] Focus lands on the screen's heading after you move to it from the main navigation.
- [ ] "Skip to content" is the first thing Tab reaches, and it works.
- [ ] Headings are in order (H1, then H2…), and the heading list (VoiceOver rotor, NVDA H / Insert+F7) makes sense on its own.
- [ ] Every button, link and field has a name that says what it does, without the screen around it.
- [ ] Icons that carry meaning (status, warnings) are read as words; decorative icons are silent.

## First setup
- [ ] "Step N of 6" is read on each step, and focus moves to the new step's heading.
- [ ] "Use Ollama" announces the result ("Connected, with 2 models" or the problem) without moving focus.
- [ ] Adding a resume announces "Reading…" and then "Ready" or the problem.
- [ ] The found details are a group of checkboxes, each read with its kind and value.

## Jobs and the queue
- [ ] Adding jobs announces how many were added, and any links that weren't job postings.
- [ ] The queue announces when Alex starts a job, finishes it, or needs you, once each, without repeating.
- [ ] Move up, Move down and Take out say which job they act on, and announce the new position.
- [ ] Pause and Resume announce the queue's new state.

## Preparing documents
- [ ] Progress is announced while Alex works ("Reading the posting…", "Writing your cover letter…"), and Cancel is reachable at all times.
- [ ] The fit check reads the missing requirement and the choices.
- [ ] On the review, each problem Alex couldn't confirm is read with what it refers to.
- [ ] Editing a resume entry and moving it up or down announce the change.

## Filling a form ("Fill it for me")
- [ ] The provider notice, if shown, is read in full before its buttons.
- [ ] Each question Alex asks is read with the field's label, why Alex asks, and the choices.
- [ ] Draft answers are read before "Use these answers".
- [ ] The review before sending reads as a table: field, value, where it came from. The table scrolls with the arrow keys at 200% text.
- [ ] "Alex stopped before sending." is announced.

## History
- [ ] The table is read with its caption and column headers; the filter and search announce how many applications are shown.
- [ ] Changing an application's status announces the new status.

## Settings
- [ ] Each section is a landmark or heading reachable from "Contents".
- [ ] The text size buttons announce the new size; the language menu changes the whole app, including the window title.
- [ ] "Report a translation problem" says it opens your email app.
- [ ] Updates: "Check for updates" keeps focus while Alex looks, and the result is read ("Alex is up to date…").
- [ ] Your data: "Export all data" announces "Saved." after you pick a file.

## Voice mode
Already checked by tests (`a11y.spec.ts`, `keyboard.spec.ts`, `motion.spec.ts`, `languages.spec.ts`): axe on the button, listening bar, Ask Alex panel with a request in its history, review with "You said this", the pill window, Settings with Voice mode on and hold to talk, and the apply choice with "Let's fill it together", in light, dark, high contrast and forced colors, left to right, Arabic and pseudo right to left; Voice mode on, a typed request, a yes to a read-back, Stop and Voice mode off by keyboard alone, with the tooltip closing on Escape; a still microphone instead of the level meter with reduced motion; the panel and bar at 200% text in the smallest window in every language; with a screen reader running (`setAccessibilitySupportEnabled`), nothing spoken and each reply in the live region once, panel open or closed. What follows is what only a person with a screen reader can tell.

- [ ] The Voice mode button in the top bar is read as a toggle button with its state ("Voice mode, not pressed" or "pressed"), and its shortcut.
- [ ] "Ask Alex" is read as a button that expands; the panel opens with focus in its text box, read as "Ask Alex" with its hint (Enter sends); Escape closes it and focus returns to "Ask Alex".
- [ ] A read-back ("… Go on?") is read once, and its Yes and No buttons follow it in Tab order; after either, focus is back in the text box.
- [ ] "Stop this change" comes right after the request it belongs to, and "Stopped. The documents weren't changed." is read once.
- [ ] The first time, the notice about the microphone is read in full before its buttons, and focus returns to the button after it closes.
- [ ] Turning Voice mode on announces it once; the listening bar is read (listening, hearing you, thinking, answering) without moving focus, and its Turn off button is reachable by Tab.
- [ ] What Alex heard and Alex's reply are read as text, and the reply is also shown in the "Ask Alex" panel.
- [ ] With Alex's voice replies on, a reply is spoken and also read as text by the screen reader; with a screen reader running, Alex's voice starts off, and turning it on in Settings → Voice works.
- [ ] With voice replies off, replies are only read as text, once each.
- [ ] Microphone problems (no microphone, access not allowed) are read, with how to allow it.
- [ ] The floating pill: its Turn off button has a name and works with the keyboard; the screen reader can reach it (VoiceOver: window chooser; NVDA and Orca: Alt+Tab).
- [ ] The tray or menu bar icon names Voice mode's state, and its menu's "Turn off Voice mode" works.
- [ ] The window title says "(listening)" while Voice mode is on.
- [ ] On the review, a change Alex makes ("make the summary shorter", "undo") is announced once ("Alex changed: …"), without moving focus; "Show me what changed" moves focus to the "Alex changed" heading, and Undo and Redo name the document they act on.
- [ ] When Alex changes a field while you type in it, "Alex changed … while you were typing there; your text is in Undo." is read once, and your typing in other fields stays.
- [ ] "You said this" is read as text beside the change it marks (not only shown by color); "Add to …" opens a dialog that reads the sentence before its buttons, focus returns to the button after it closes, and "Added to …" is announced.
- [ ] "Read me …" is shown and read as text in the panel, also with Voice mode off.
- [ ] The apply choice: "Fill it for me" and "Let's fill it together" are buttons in the "How do you want to apply?" group, each read with its description (the hint for "together", and the cost estimate as text); choosing "together" opens the "Ask Alex" panel.
- [ ] Filling in together: the "Ask Alex" panel beside the browser window can be reached by keyboard (Alex's window and the browser are separate windows: VoiceOver window chooser, NVDA and Orca Alt+Tab), and the "Filling in together" question in Alex reads "Still empty on this page" and its "Fill the rest for me" button.
- [ ] A form request's reply ("Filled …", "Which one: …", "Choose this one yourself on the page.", "No form is being filled right now.") is read once in the panel without moving focus, also when it arrives after the page changes.
- [ ] "Where is the Submit button" scrolls it into view in the browser and says so as text; it is never pressed, and focus stays in Alex's panel.
- [ ] Settings → Voice: every choice has a label; recording a new shortcut says what to press and announces the new keys; downloads announce progress, done and problems; the voices are read as "Voice 1, Voice 2…", and "Preview" plays a sample.

## Dialogs
- [ ] Opening a confirmation (Delete, Forget sign-ins, Delete all data, Start over) moves focus into it and reads its question.
- [ ] In "Delete all data?", the checkbox for the documents folder reads the folder's path.
- [ ] Escape closes it and focus returns to the button that opened it.

## Notes on every screen
- [ ] A new version is announced once ("New version: …"), and "Not now" moves focus to the content.
- [ ] Turning the network off announces "You're offline"; turning it back on announces "You're back online."
- [ ] When a screen breaks, the note "Something went wrong on this screen" is read, and "Try again" and "Go to Home" work.
- [ ] When Alex can't read its data, Home reads the problem, and "Start over…" opens its confirmation.
