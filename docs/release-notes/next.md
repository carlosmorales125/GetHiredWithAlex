<!--
Notes for the next release (the GitHub release body, which the site's Changelog shows).
Every change a person using Alex would notice gets a line here in the same change, in plain
English, the way the v1.1.0 notes read. At release: copy this into the release, move it to
docs/release-notes/v<version>.md, and start a new next.md.
-->

Alex 2.4.0 adds six countries in Africa: Cameroon, Gabon, the Democratic Republic of the Congo, the Republic of the Congo, Mali and Burkina Faso. It also fixes several fields on French forms that got the wrong detail.

### New countries

Alex now fills job applications in these countries, on forms in French or English. It recognizes the job's country from its location, writes your address the way forms there ask for it, and puts the pay you want in the right field. Your ID numbers, bank details, date of birth, marital status, nationality, health and other personal questions are left for you to fill in yourself. Nobody who lives in these countries has checked them yet, so please use "Report a problem" if something looks wrong.

- **Cameroon:** forms in French, English or both fill, with your région in the form's language. "Département", "Arrondissement" and "Commune" are asked. Your CNI, NIU and CNPS number, your région of origin and your mother tongue stay with you.
- **Gabon:** "Quartier", "Ville" and "Province" fill. A job in "Libreville, GA" is in Gabon, and one in "Atlanta, GA" in the United States. Your NIP and your CNSS and CNAMGS numbers stay with you.
- **Democratic Republic of the Congo:** "Avenue", "N°", "Quartier", "Ville" and "Province" fill, and "Commune" and "Post-nom" are asked. Your carte d'électeur, your CNSS number and your province d'origine stay with you.
- **Republic of the Congo:** "Quartier", "Ville" and "Département" fill, with the three départements created in 2024. Your CNI, NIU, CNSS and CAMU numbers stay with you. When a posting or form says only "Congo", Alex doesn't guess which of the two countries it is.
- **Mali:** "Quartier" and "Région" fill, and "Cercle" and "Commune" are asked. Your NINA and your INPS and AMO numbers stay with you.
- **Burkina Faso:** "Quartier" and "Région" fill, with the seventeen régions of 2025, and "Secteur" and "Province" are asked. Your CNIB, CNSS and IFU numbers stay with you.

### Fixes

- **French forms:** "Ville natale" and "Région natale" are asked, never filled with where you live now, and so are the phone and email of a "personne à contacter". "Post-nom" is asked, never filled with your family name.
- "Adresse du domicile" now gets your address. Alex left it to you before, because "Domicile" alone is a question about quotas on forms in India and Pakistan.
- In Ivory Coast and Senegal, "Canton" and "Province souhaitée" are asked, never filled with your région.
- "Maiden name" and "Name at birth" are asked, never filled with your full name.
- **Resumes:** Alex finds the ID numbers of the six new countries. It can still miss one or leave out an ordinary line, so check the imported resume.
