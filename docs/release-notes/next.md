<!--
Notes for the next release (the GitHub release body, which the site's Changelog shows).
Every change a person using Alex would notice gets a line here in the same change, in plain
English, the way the v1.1.0 notes read. At release: copy this into the release, move it to
docs/release-notes/v<version>.md, and start a new next.md.
-->

Alex 2.5.0 adds six countries in Africa: Benin, Togo, Niger, Chad, Guinea and the Central African Republic. In Chad, Alex reads forms in French, in Arabic or in both.

### New countries

Alex now fills job applications in these countries, on forms in French or English, and in Arabic too in Chad. It recognizes the job's country from its location, writes your address the way forms there ask for it, and puts the pay you want in the right field. Your ID numbers, bank details, date of birth, marital status, nationality, health and other personal questions are left for you to fill in yourself. Nobody who lives in these countries has checked them yet, so please use "Report a problem" if something looks wrong.

- **Benin:** "Quartier", "Ville" and "Département" fill, and "Arrondissement", "Commune" and "Lot / Îlot" are asked. Your NPI, IFU and CNSS numbers stay with you. Benin City, in Nigeria, isn't taken for the country.
- **Togo:** "Quartier" and "Région" fill, with Grand Lomé beside the five régions, and "Préfecture", "Canton" and "Commune" are asked. Your NIU, NIF, CNSS and INAM numbers stay with you.
- **Niger:** "Quartier", "Ville" and "Région" fill, and "Département", "Commune" and "Arrondissement" are asked. A job in "Niger" is in Niger, never in Nigeria or its Niger State, and one in "Omaha, NE" is in the United States. Your CNI, CNSS, NIF and ANPE numbers stay with you.
- **Chad:** forms in French, in Arabic (right to left) or with both in one label fill, with your province in the form's language. "Département" (المحافظة), "Commune" (البلدية), "Canton" and "Carré" are asked. Your NNI (الرقم الوطني) and CNPS number, your tribe and your province of origin stay with you.
- **Guinea:** "Quartier", "Ville" and "Région" fill, and "Commune" and "Préfecture" are asked. In a list of countries Alex picks Guinea and never Guinea-Bissau, Equatorial Guinea or Papua New Guinea. Your NPI, CNSS and NIF numbers stay with you.
- **Central African Republic:** "Quartier", "Ville" and "Préfecture" fill, and "Arrondissement", "Commune" and "Région" are asked. Alex finds the country in a list as "République centrafricaine", "Centrafrique" or "RCA". Your CNI, CNSS and NIF numbers stay with you.

### Fixes

- **Guinea-Bissau, Equatorial Guinea and Papua New Guinea:** Alex reads each by any of its spellings ("Guinée Bissau", "Guinea Equatorial"), and no longer takes a job in "Papua New Guinea" for one in Indonesia. If a list of countries has only "Guinea" and you live in one of the others, Alex asks.
- **Job locations:** "Frauenfeld, TG" is no longer read as Togo, nor "Hyderabad, TG" and "Beijing, BJ" as Togo and Benin.
- **ID numbers in Arabic:** "الرقم الوطني", "الرقم الضريبي", "رقم الحساب" and other names of an ID or account are left to you on every country's forms, and Alex finds them in resumes.
- **Resumes:** Alex finds the ID numbers of the six new countries. It can still miss one or leave out an ordinary line, so check the imported resume.
