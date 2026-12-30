<!--
Notes for the next release (the GitHub release body, which the site's Changelog shows).
Every change a person using Alex would notice gets a line here in the same change, in plain
English, the way the v1.1.0 notes read. At release: copy this into the release, move it to
docs/release-notes/v<version>.md, and start a new next.md.
-->

### Fixes

- **Questions that ask two things:** Alex no longer answers "Are you a US citizen and over 18?" from your age alone, or "Are you authorized to work here without a visa?" from your work permission alone. It asks you. The same goes for questions put the other way round, such as "Are you under 18?" or "Are you not authorized to work here?", which could get the wrong answer before. Plain questions on your age, work permission, sponsorship and moving house still fill.
