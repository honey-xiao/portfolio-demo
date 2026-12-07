/*
 * What every page of the site shares: the owner's name, the footer links (taskbar tray and the
 * bottom of the Start menu) and sending the contact request.
 */

import type { TaskbarLink } from "@/components/Taskbar/Taskbar";
import { CONTACT_EMAIL, type ContactData } from "./contact";
import { sendContact } from "./sendContact";

export const OWNER = "Alisa Hordon (Xiao)";

/** A link shows up once its address is filled in. */
export const LINKEDIN_URL = "https://www.linkedin.com/in/alisa-hordon/";
export const BEHANCE_URL = "https://www.behance.net/alisahordon";

export const LINKS: TaskbarLink[] = [
  { label: "LinkedIn", href: LINKEDIN_URL },
  { label: "Behance", href: BEHANCE_URL },
  { label: "Email", href: `mailto:${CONTACT_EMAIL}` },
].filter((link) => link.href);

/*
 * Contact request: the Server Action emails it to Alisa through Resend (src/lib/sendContact.ts).
 * Any failure (no key, an exception, an error from Resend) comes back as ok: false → the form
 * keeps everything typed and shows FAILED_TEXT above it.
 */
export const sendRequest = async (data: ContactData) => {
  const { ok } = await sendContact(data);
  if (!ok) throw new Error("Contact request not sent");
};

export const FAILED_TEXT = `Your request wasn’t sent. Try again or write to Alisa at ${CONTACT_EMAIL}`;
