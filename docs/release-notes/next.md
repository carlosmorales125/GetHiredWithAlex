<!--
Notes for the next release (the GitHub release body, which the site's Changelog shows).
Every change a person using Alex would notice gets a line here in the same change, in plain
English, the way the v1.1.0 notes read. At release: copy this into the release, move it to
docs/release-notes/v<version>.md, and start a new next.md.
-->

**New**
- **Fewer questions on forms:** when Alex's code can't tell what a field asks for, such as "Handphone", the AI now says which of your details it means, and Alex fills it from Your details. The AI sees only the form's labels and headings, never your details themselves. A field about someone else, an ID number or a date of birth is still never filled, whatever the AI says. The review before you send marks these fields "Placed by AI".
- **Russia:** Alex fills job applications for jobs in Russia. On Russian forms your name is written family name first with your patronymic ("Иванов Иван Иванович"), the registration address (прописка) comes only from the address you mark as the one on your ID, and the house, building (корпус) and flat each fill their own field. Passport, СНИЛС, ИНН and other ID numbers, your date of birth, nationality, military service, criminal record and other personal questions are left for you to fill in yourself, and Alex never keeps a СНИЛС or ИНН you type anywhere. Resumes for jobs in Russia use A4 paper, and the review says: "If employers there expect a photo or date of birth, add them yourself; Alex leaves them out."
- **Belarus:** Alex fills job applications for jobs in Belarus, on forms in Russian or English. On Russian forms your name is written family name first with your patronymic, and the registration address (адрес регистрации) comes only from the address you mark as the one on your ID. Your identification number, passport number, date of birth, nationality and other personal questions are left for you to fill in yourself, and Alex never keeps an identification number you type anywhere. Forms in Belarusian are left to you. Resumes for jobs in Belarus use A4 paper, and the review says: "If employers there expect a photo or date of birth, add them yourself; Alex leaves them out."
- **Kazakhstan:** Alex fills job applications for jobs in Kazakhstan, on forms in Russian or English. On Russian forms your name is written family name first with your patronymic, the registration address (прописка) comes only from the address you mark as the one on your ID, and both the six-digit and the newer letter-and-digit postal codes (such as Z05T3E2) fill as they are. Your ИИН, ID card and passport numbers, date of birth, nationality and other personal questions are left for you to fill in yourself, and Alex never keeps an ИИН you type anywhere. Forms in Kazakh are left to you. Resumes for jobs in Kazakhstan use A4 paper, and the review says: "If employers there expect a photo or date of birth, add them yourself; Alex leaves them out."
- **Middle name:** Your details has a place for a middle name or patronymic. Alex fills "Middle name", "Middle initial" and "Отчество" from it, and adds it to your full name on forms.

**Fixes**
- A field labelled "Middle name" is no longer filled with your full name.
- A Russian field for a contact person's phone ("Телефон контактного лица") is no longer filled with your own phone.
- A field in an emergency contact or references section of a form, such as a plain "Phone" or "E-mail", no longer gets your own phone or email. Alex leaves it to you and names the section with the field.
