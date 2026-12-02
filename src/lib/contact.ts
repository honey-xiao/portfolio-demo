/*
 * The contact request: three fields (Name, Email, Message) and their checks.
 * One module for the browser and, later, the server (lesson 8): the same rules and the same
 * error texts in both places. Texts follow the GOV.UK rules from the course: what happened and
 * how to fix it, words from the label, one text per problem, no "please", "sorry" or "invalid".
 */

export type ContactField = "name" | "email" | "message";
export type ContactData = Record<ContactField, string>;
export type ContactErrors = Partial<Record<ContactField, string>>;

/** Alisa's public email: shown in cmd.exe and in the "not sent" text; requests are emailed here. */
export const CONTACT_EMAIL = "alisahordon@gmail.com";

export const CONTACT_LIMITS ={ name: 100, message: 1000 } as const;

/** Field order in the form: the error summary lists problems in this order. */
export const CONTACT_FIELDS: ContactField[] = ["name", "email", "message"];

/*
 * Bot trap (honeypot): one more field that people never see or reach with Tab, but bots fill in.
 * The name is neutral on purpose — nothing like a contact field (website, company, phone…),
 * so browsers don't autofill a real visitor's data into it.
 * Filled trap → answer exactly like a success, but send nothing: the bot never learns it was caught.
 */
export const CONTACT_TRAP = "aux_field";

/** True when the trap field has anything in it: the request came from a bot. */
export const isTrapped = (value: unknown) =>
  typeof value === "string" && value.trim() !== "";

// Something@something.something, no spaces — the shape people recognise, not the full RFC.
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContact(data: ContactData): ContactErrors {
  const errors: ContactErrors = {};
  const name = data.name.trim();
  const email = data.email.trim();
  const message = data.message.trim();

  if (!name) errors.name = "Enter your name";
  else if (name.length > CONTACT_LIMITS.name)
    errors.name = `Your name must be ${CONTACT_LIMITS.name} characters or fewer`;

  if (!email) errors.email = "Enter your email";
  else if (!EMAIL_SHAPE.test(email)) errors.email = "Enter your email in the format name@example.com";

  if (!message) errors.message = "Enter your message";
  else if (message.length > CONTACT_LIMITS.message)
    errors.message = `Your message must be ${CONTACT_LIMITS.message} characters or fewer`;

  return errors;
}
