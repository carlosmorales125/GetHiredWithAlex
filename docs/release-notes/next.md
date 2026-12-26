<!--
Notes for the next release (the GitHub release body, which the site's Changelog shows).
Every change a person using Alex would notice gets a line here in the same change, in plain
English, the way the v1.1.0 notes read. At release: copy this into the release, move it to
docs/release-notes/v<version>.md, and start a new next.md.
-->

### Fixes

- **Save buttons that also send:** Alex now stops at a save or continue button when its name says anything else Alex can't read, such as "Save my application" or "Enregistrer ma candidature", and leaves it to you. In Arabic, Alex could read "حفظ وإرسال" ("Save and send") as only saving, and click it. It now stops there too.
