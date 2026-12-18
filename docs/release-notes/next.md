<!--
Notes for the next release (the GitHub release body, which the site's Changelog shows).
Every change a person using Alex would notice gets a line here in the same change, in plain
English, the way the v1.1.0 notes read. At release: copy this into the release, move it to
docs/release-notes/v<version>.md, and start a new next.md.
-->
Alex 1.2.0 adds Pakistan, Bangladesh, China and Singapore, a new look with Alex the robot, and makes sure a form field about someone else never gets your own details.

**New**
- **Pakistan:** Alex knows Pakistani application forms, in English and Urdu. It fills your name, email, mobile and present address with its city, province and postal code. "Permanent Address" and "Address as per CNIC" get the address you marked as the one on your ID card. Your CNIC and other ID numbers, your father's or husband's name, domicile, quota, religion, sect, caste and date of birth are left for you to fill in yourself, and Alex never keeps them.
- **Bangladesh:** Alex knows Bangladeshi application forms, in English and Bengali. It fills your name, email, mobile and present address with its post code and district, and the permanent address from the one you marked. Your NID, birth registration number, TIN, parents' names, home district, quota, religion and date of birth are left for you, and Alex never keeps them.
- **China:** Alex knows Chinese application forms, in Chinese and English. It fills your name (written family name first, without a space: 王小明), email, mobile, the pay you want, and your current address with its city, province and postcode. The hukou address (户籍地址) gets the address you marked as the one on your ID card. Your ID number, ethnicity, political affiliation, native place, hukou type, date of birth, marital status, health, family members and emergency contacts are left for you, and Alex never keeps them. Current pay (目前薪资) is asked, never filled with the pay you want. Resumes for a job in China are on A4 paper, and the review notes that employers there often expect a photo and date of birth, which Alex leaves out.
- **Singapore:** Alex knows Singaporean application forms, in English and Chinese. It fills your name, email, mobile, the pay you want, and your address in its parts: block or house number, street, unit (#05-123) and postal code. Your NRIC, FIN, work pass and passport numbers, race, religion, date of birth, age, gender, marital status and children, nationality, residency or work pass status, disability, national service and emergency contacts are left for you, and Alex never keeps them. Resumes for a job in Singapore are on A4 paper.
- **Province and District:** Your details asks for the province on a Pakistani address and the district on a Bangladeshi one.
- **Alex has a face:** the app icon, the tray icon and the website now show Alex the robot.
- **Support Alex:** tips are now called "Support Alex".

**Fixes**
- A form field about someone else (an emergency contact, a reference, a supervisor, a family member or a company) never gets your own phone, email, address or name. Before, a US "Emergency Contact Phone" could get your own phone number.
- Fields for a work or company email or phone ("Company email", "Business phone", 公司邮箱) are now asked instead of filled, because they can mean an employer's contact.
- "Contact No." and "Contact number" are now filled with your phone; Singapore and Indian forms use them most.
- A job in Harbourfront, Toronto is no longer read as a job in Singapore.
- Some Chinese mobile numbers were mistaken for an ID number and refused, even in a phone field.
- Current-pay questions in more wordings are asked, never filled with the pay you want.
- On US and other forms that don't ask for an ID-card address, "Permanent Address" gets your home address again.
- An ID number is told apart from an order or reference number more reliably.
- A field for the name of a building, estate or project ("Building Name", "Condo Name") never gets your own name.
- Answers about your citizenship, residency or work pass status are no longer saved as your own questions or shown to Alex when it drafts; they belong in Your details' work permit answers, which still fill US work authorization questions.

**Agreement**
- The User Agreement and Privacy Policy have been reviewed by a lawyer and are no longer drafts. The User Agreement now says Quanhex may change it at any time, and may sell Alex or release future versions under another license, including as closed source; versions already released under the AGPL-3.0 stay under it. Alex asks you to accept the new version once.

**Countries**
Form filling is built for the United States first. Alex also knows the forms of India, Japan, Brazil, Egypt, Indonesia, Vietnam, Pakistan, Bangladesh, China and Singapore. That support hasn't been checked by someone who lives there yet, so Your details shows a note and a "Report a problem" link.

**Good to know**
- The installers aren't signed yet, so macOS and Windows warn the first time you open Alex. The README explains how to open it anyway.

Check your download against `SHA256SUMS.txt`.
