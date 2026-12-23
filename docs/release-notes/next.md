<!--
Notes for the next release (the GitHub release body, which the site's Changelog shows).
Every change a person using Alex would notice gets a line here in the same change, in plain
English, the way the v1.1.0 notes read. At release: copy this into the release, move it to
docs/release-notes/v<version>.md, and start a new next.md.
-->

### Filling in forms

- When Alex fills forms for two jobs at once, each form now stays in its own browser tab. Before, an answer meant for one could go into the other.
- Alex goes on when a page redraws a field while it is being filled, instead of stopping.
- Alex now reads questions with a colon or a "#" in them, such as "Salary expectation: gross per year".
- A list whose choices Alex can't see is left for you, under "Fill these in yourself".
- Alex never clicks a link it can't read once something on the form is filled in.
- An ID number typed as an answer is no longer kept anywhere, even for a moment. Alex asks again instead.

### Resumes and cover letters

- Your typing is kept when Alex rewrites only the resume or only the letter, and when you change documents you had already approved.
- Going back to an older version now approves that version.
- A job you marked as not a match can be prepared again with new documents.
- Two jobs at the same company with long titles no longer share a folder.
- Alex can learn your style from as many letters as it lets you add. Before, a large number stopped it.

### Smaller fixes

- Adding a resume or a letter right after Alex opens now works. Before, it could say your disk was full.
- Links that didn't fit in a full queue stay in the box, so you can add them later.
- Number boxes in a cover letter style can be typed in digit by digit, and years can be typed in any digits.
- A saved answer stays where it is while you edit it.
- Hold to talk works with more keys, including the number pad and keys of keyboards that aren't American.
- Alex says out loud how a change to a document ended, not only that it is working on it.
- "Delete all data" no longer removes documents you made after a delete that couldn't finish.
- On Linux, the AppImage restarts itself when Alex needs to restart.
