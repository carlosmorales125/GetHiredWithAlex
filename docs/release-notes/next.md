<!--
Notes for the next release (the GitHub release body, which the site's Changelog shows).
Every change a person using Alex would notice gets a line here in the same change, in plain
English, the way the v1.1.0 notes read. At release: copy this into the release, move it to
docs/release-notes/v<version>.md, and start a new next.md.
-->

### The window

- **The menu stays in place:** the menu at the top and "Support the developer" at the bottom now stay where they are while you scroll, and only the screen between them moves. At very large text in a small window everything still scrolls together, so there is room to read.
- **Settings has tabs:** each part of Settings, such as "AI models" or "Appearance", now has its own tab, instead of all of them on one long page.

### Fixes

- **Cover letters during setup:** a past cover letter you choose or drop now shows in a list, with whether Alex has read it. Before, it was added but nothing on the screen said so.
- **Cover letters without an AI model:** a letter you add before you set up a model is now read as soon as you set one up. Before, it never was.
- **Cover letters that couldn't be read:** Alex now says so and offers to try again, instead of saying "Alex is reading it" forever.
