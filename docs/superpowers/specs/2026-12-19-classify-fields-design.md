# AI places the form fields code can't (classify_fields)

**Status:** approved by Carlos on 2026-12-19 ("go with your pick"; option A).

## Intent
Carlos: "you should rely on your agent harness when dealing with phone numbers. ai is smart enough to know the differences. create a tool for the agent harness if needed."

Today code reads every form field's label against word lists in 18 languages (`fill/field-labels.ts`). When no list matches, Alex asks the person, even for an ordinary field like "Contact No." or "Handphone". Each new country meant more word lists and more misses. A model reads labels the way a person does.

## Goals
- **New harness node, `classify_fields`:** for the fields code couldn't place, the model says which of the person's own details a field asks for, and whose details they are (the person's own, someone else's, or unsure).
- **Code still fills:** the value comes from Your details on this computer, as now.
- **Fewer "Alex asks you" moments** on forms in every language and country.

## Non-goals
- The model never sees a value: not the phone number, the email or the address. The page goes through `pageForModel` with `knownValues` redaction, as `choose_next` does.
- Code still checks whether a value is a phone number or an ID number (`guards/private-details.ts`). It reads values the model may not see.
- The model doesn't decide equal-opportunity answers, pay, work permits, IDs, dates of birth or any sensitive question. Those stay with code, or with the person.

## Anti-goals (a failure even if it works)
- The person's own details go into a field about someone else (an emergency contact, a reference, a company).
- A value reaches a model.
- A run with no model, or a model that answers badly, fills a field wrongly. It must fall back to asking, as today.

## Decided with Carlos (option A)
**Code's refusals always win.** The model only decides fields code left as unknown. It never overrides:
- `yourselfReason`;
- `isSensitiveLabel`;
- `isNeverKept`;
- the someone-else check (`namesOtherParty`).

So for "Emergency contact phone", even a model that answers "your phone" leaves the field to the person.

## Approaches considered
- **A, chosen:** the model places only what code can't. Code's refusals stand. Safe, and it still removes most of the asks.
- **B:** the model decides every field, and code only blocks IDs and sensitive questions. It handles unusual forms best, but a model mistake puts the person's details in someone else's field, more often with small local models.
- **Keep growing word lists:** what we do now. It misses every label nobody listed.

## Design
- **When it runs:** `planPage` marks a value field `ask` / `unknown` with no key (textareas still go to drafts). If any such label hasn't been classified in this run, the plan returns `{ next: 'classify', labels }`, and the graph goes to `classify_fields`, then back to `plan_step`.
- **What the model gets:**
  - each unknown field's label, its type and options, and its page section from the outline;
  - the form language and the job's country;
  - all of it passed through `pageForModel` with `knownValues`.
- **What it may answer:** a key from a fixed set, `MODEL_KEYS`, which is the person's own name, contact, address and link keys (`OWN_KEYS` without readings and the registered address), or `null`, plus `whose: 'self' | 'other' | 'unsure'`. The answer is checked with zod and retried once (rule 7). A failed or invalid answer counts as `unsure` for every label.
- **Saving the result:** in graph state (`classified`, keyed by `questionKey`), so a resume never asks again (rule 4d).
- **How code uses it:** only when `whose === 'self'`, the key is in `MODEL_KEYS`, and `namesOtherParty` doesn't match the label. Then code looks up that key in Your details. Anything else is asked as before.
- **Review screen:** a field placed by the AI says so next to its source ("Placed by AI").
- **Model and cost:** the `apply` task's model. Each label is classified once per run. The cost counts toward the run's cost limit.
- **Untrusted page text:** a label could try to steer the model. At worst, one of the person's own details goes into a field on the same employer's form, and it's listed on the review before Submit. The person's details never go to another site.
- **Truthful claims (rule 4i):** the FAQ answer about the browser agent must say that the AI also tells Alex which of your details a field asks for, without ever seeing the details. `legal/privacy.md` already covers "the content of the job pages the browser agent reads".

## Left to the builder
- Prompt wording.
- How many labels go in one request (a sensible cap).
- Where the "Placed by AI" tag sits on the review screen.
