<!--
Notes for the next release (the GitHub release body, which the site's Changelog shows).
Every change a person using Alex would notice gets a line here in the same change, in plain
English, the way the v1.1.0 notes read. At release: copy this into the release, move it to
docs/release-notes/v<version>.md, and start a new next.md.
-->

**New**
- **Fewer questions on forms:** when Alex's code can't tell what a field asks for, such as "Handphone", the AI now says which of your details it means, and Alex fills it from Your details. The AI sees only the form's labels and headings, never your details themselves. A field about someone else, an ID number or a date of birth is still never filled, whatever the AI says. The review before you send marks these fields "Placed by AI".

**Fixes**
- A Russian field for a contact person's phone ("Телефон контактного лица") is no longer filled with your own phone.
- A field in an emergency contact or references section of a form, such as a plain "Phone" or "E-mail", no longer gets your own phone or email. Alex leaves it to you and names the section with the field.
