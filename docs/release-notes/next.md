<!--
Notes for the next release (the GitHub release body, which the site's Changelog shows).
Every change a person using Alex would notice gets a line here in the same change, in plain
English, the way the v1.1.0 notes read. At release: copy this into the release, move it to
docs/release-notes/v<version>.md, and start a new next.md.
-->

Alex 2.11.0 adds eleven Pacific countries: Fiji, Papua New Guinea, the Solomon Islands, Samoa, Tonga, Tuvalu, Kiribati, Nauru, the Marshall Islands, Micronesia and Palau. With them, every English-speaking country in our plan is done.

### New countries

Alex now fills job applications in these countries, on forms in English. It recognizes the job's country from its location, writes your address the way forms there ask for it, and puts the pay you want in the right field. Your ID numbers, bank details, date of birth, marital status, nationality, health and other personal questions are left for you to fill in yourself. We found few real forms for most of these countries, and nobody who lives there has checked them yet, so expect Alex to ask you more often, and please use "Report a problem" if something looks wrong.

- **Fiji:** "Village/Suburb" gets your suburb, and pay fills in Fiji dollars only where the form names them or no currency at all: a bare "$" is asked. "Province" is asked, since there it is often the one your family is registered in. Your FNPF number, TIN, citizenship and illnesses stay with you.
- **Papua New Guinea:** never taken for Guinea, Guinea-Bissau, Equatorial Guinea or Indonesia's Papua, in a job's location, a list of countries or a question about your right to work. "Province" gets the province you live in, also from lists that write "NCD", but is asked beside a village or a district. Your NID and super fund numbers, home village, clan and religion stay with you.
- **Solomon Islands:** "Province" gets your province, also from lists that write "Honiara City". A back-up phone is asked. Your NPF number, place of origin, religion and police charges stay with you.
- **Samoa:** never taken for American Samoa, in a job's location, a list of countries or a question about leave to work. "Physical Address (1)" gets your street and "Village of residence" your village; a bare "Village" and a bare "$" are asked. Your NPF number, a matai title and a discipline record stay with you.
- **Tonga:** "Island of residence" gets your island group, also from lists that write "Vava'u Group", and pay fills in pa'anga ("T$"). Your national ID and retirement fund numbers, state of health, family commitments and church stay with you.
- **Tuvalu:** "Which island do you live on?" gets your island and "Postcode" a code such as "TUV150". We found no employer's form there, so expect more questions. Your home island and TNPF number stay with you.
- **Kiribati:** "Island of residence" gets your island, also from lists that write "Sth Tarawa", and "$" means Australian dollars. Pay by the fortnight is asked. Your home island ("Abam"), KPF number and "Are you I-Kiribati?" stay with you.
- **Nauru:** also under its new English name, Naoero. "District" gets the district you live in, also from lists that write "Boe District". Pay fills only in Australian dollars: a bare "$" is asked. Your TIN and nationality stay with you.
- **The Marshall Islands:** "City" and "ZIP" fill, also for a job in "Majuro, MH 96960"; the atoll, the island and "Country / State" are asked. Your Social Security number, "Citizen of Marshall Islands?" and medical clearance stay with you.
- **Micronesia:** "State" gets Chuuk, Kosrae, Pohnpei or Yap, also from lists that write "Pohnpei State". The municipality and the mailing address are asked. Your Social Security number, citizenship and questions such as "Have you ever had a nervous breakdown?" stay with you.
- **Palau:** "State" gets one of the 16 states. A plain "Salary Desired" is asked, since pay there is given by the hour, by two weeks and by the year. Your Social Security number, clan and convictions stay with you.
- **Pay in all eleven** fills only in the money you saved, and only for the same period. Pay by the fortnight is always asked, and so is a bare "$", except in Kiribati, the Marshall Islands, Micronesia and Palau.
- **Personal questions in all eleven:** a question with a personal word in it (an illness, a clan, a church, a deportation) is left to you, however it is put. Only a question that plainly asks about your work, such as "Describe your experience with cancer patients", may get a draft.

### New

- **Support Alex:** Settings and the tip banner now offer tips of $3, $5, $10 or any amount, paid on Stripe's page.

### Fixes

- **US equal-opportunity answers:** a job in "Palau", "Micronesia" or "Marshall Islands" was taken for one in the United States, so your US answers on gender, ethnicity, disability and veteran status could fill its form. They no longer do.
- **Right to work:** leave to work saved for Tonga, India or the Dominican Republic could answer a question about another country, such as "Are you legally authorized to work?" on a US form, because their short codes (TO, IN, DO) were read as the words "to", "in" and "do". It no longer does.
- **Injury pay:** "Have you ever received compensation for an injury?" no longer gets the pay you want.
- **Send buttons:** Alex no longer clicks a button such as "Proceed to submission", "Next: Submission" or "Skip to submission", in several languages. It asks you instead.
- **Health questions:** questions such as "Are you fully vaccinated?" and "Have you had a serious illness?" are no longer drafted by an AI model, on any country's forms. Where Alex can't tell the job's country, neither is any other question that may be about your own illnesses or injuries, unless it plainly asks about your work.
- **Very long questions:** a question of more than 2,000 characters is no longer drafted, since it may hide a personal one. You write the answer.
- **Imported resumes and saved answers:** Alex catches the ID numbers and accounts of these eleven countries too, a US Social Security number written without a colon ("SSN 123-45-6789"), and a bank account number that ends in 00. "Photo ID", I-94, alien registration and checking account numbers are never saved. Alex can still miss one, or drop an ordinary line, so please check a resume after you import it.
- **Job locations:** "Torino, TO", "Perugia, PG", "Fermo, FM" and "Palau, Sardinia" are in Italy, "Toronto, TO" in Canada, "Kiel, KI" in Germany, "Fuzhou, FJ" in China, and "Suva Street, Sydney" in Australia. A posting for several countries, one of them one of these eleven ("Fiji or Samoa"), is placed in none.
- **Pay in other currencies:** pay asked in a Pacific country's money on another English-speaking country's form is asked, no longer filled with pay saved in that country's own money.
