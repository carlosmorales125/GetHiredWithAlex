<!--
Notes for the next release (the GitHub release body, which the site's Changelog shows).
Every change a person using Alex would notice gets a line here in the same change, in plain
English, the way the v1.1.0 notes read. At release: copy this into the release, move it to
docs/release-notes/v<version>.md, and start a new next.md.
-->

Alex 2.6.0 adds seven countries: Madagascar, Seychelles, Vanuatu, Burundi, Rwanda, Djibouti and the Comoros. With them, Alex fills job forms in every French-speaking country it set out to support.

### New countries

Alex now fills job applications in these countries, on forms in French or English, and in Arabic too in Djibouti and the Comoros. It recognizes the job's country from its location, writes your address the way forms there ask for it, and puts the pay you want in the right field. Your ID numbers, bank details, date of birth, marital status, nationality, health and other personal questions are left for you to fill in yourself. Nobody who lives in these countries has checked them yet, so please use "Report a problem" if something looks wrong.

- **Madagascar:** "Quartier", "Code postal", "Ville" and "Région" fill, and "Fokontany", "Commune" and "District" are asked. The pay you want fills in ariary. Your CIN, CNaPS, OSTIE and NIF numbers stay with you.
- **Seychelles:** "District" and "Island" fill, and "Postal Address" and "Home Telephone Number" are asked. "Victoria, Mahé" is in Seychelles, and "Charleston, SC" stays in the United States. Your NIN, your name at birth and your next of kin stay with you.
- **Vanuatu:** "Town" and "Province" fill, and "Village", "Island", "Mailing Address" and pay per fortnight are asked. Your VNPF number, your national ID number and your home island stay with you.
- **Burundi:** "Avenue", "Quartier", "Ville" and "Province" fill, with the five provinces of 2025, and "Commune", "Zone" and "Colline" are asked. Your CNI, NIF and INSS numbers stay with you.
- **Rwanda:** "Province/Kigali City" and "District" fill, and "Sector", "Cell" and "Village" are asked. Your national ID, TIN and RSSB numbers stay with you.
- **Djibouti:** forms in French, in Arabic (right to left) or with both in one label fill, with your région in the form's language. "Commune", "Arrondissement" and "Sous-préfecture" are asked. Your CNI, CNSS, NIF and ANEFIP numbers stay with you.
- **Comoros:** "Quartier", "Ville" and "Île" fill, on forms in French, in Arabic or in both, and Alex finds your island by any of its names ("Ngazidja", "Grande Comore", "القمر الكبرى"). "Commune", "Préfecture" and "Région" are asked. Your numéro national d'identité, NIP, CNSPS and NIF numbers stay with you.

### Fixes

- **"E-mail address" fields get your email.** On forms in English, a field labelled "E-mail address", with the hyphen, was filled with your street address. It now gets your email. "Web address" and "IP address" no longer get your street address either: Alex asks you.
- **Job locations:** "Varginha, MG" is no longer read as Madagascar, "Biella, BI" as Burundi, "Remote - SC" as Seychelles or "Amsterdam, VU" as Vanuatu.
- **Leave to work:** a question about a whole group of countries, such as COMESA, SADC or the East African Community, is asked, never answered from the permission you saved for one country.
- **Pay:** a form in the Democratic Republic of the Congo that wants the pay in Rwandan francs is asked, not filled with an amount in dollars.
- **Chad:** a label that mixes Arabic and Latin letters in one word no longer stops Alex from filling the form.
- **Resumes:** Alex finds the ID numbers and mobile money accounts of the seven new countries. It can still miss one or leave out an ordinary line, so check the imported resume.
