"use server";

/*
 * Server Action of the contact form (chat.exe): checks the request again and emails it to Alisa
 * through Resend. Anyone can POST to a Server Action, not only our form, so the checks run here
 * too (the same rules and texts as in the browser, from contact.ts).
 * The key lives in RESEND_API_KEY (.env.local locally, Environment Variables on Vercel) and is
 * never written in code or logged.
 */

import { Resend } from "resend";
import {
  CONTACT_EMAIL,
  CONTACT_FIELDS,
  CONTACT_TRAP,
  isTrapped,
  validateContact,
  type ContactData,
} from "./contact";

export type SendContactInput = ContactData & { [CONTACT_TRAP]?: string };
export type SendContactResult = { ok: boolean };

const fail = (reason: string, detail?: unknown): SendContactResult => {
  // Shows in the dev-server terminal and in the Vercel logs. Never contains the key.
  console.error(`[contact] Request not sent: ${reason}`, detail ?? "");
  return { ok: false };
};

export async function sendContact(
  input: SendContactInput,
): Promise<SendContactResult> {
  // Bot trap filled: answer like a success, send nothing — the bot never learns it was caught.
  if (isTrapped(input?.[CONTACT_TRAP])) return { ok: true };

  const data = Object.fromEntries(
    CONTACT_FIELDS.map((f) => [f, String(input?.[f] ?? "").trim()]),
  ) as ContactData;
  const errors = validateContact(data);
  if (Object.keys(errors).length) return fail("invalid fields", errors);

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return fail("RESEND_API_KEY is not set");

  try {
    // The client is created per call, inside the function: the key is read only on the server.
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: "Портфоліо <onboarding@resend.dev>",
      to: CONTACT_EMAIL,
      replyTo: data.email,
      subject: `Заявка з сайту від ${data.name}`,
      text: `Ім'я: ${data.name}\nПошта: ${data.email}\n\nПовідомлення:\n${data.message}`,
    });
    if (error)
      return fail("Resend answered with an error", {
        name: error.name,
        message: error.message,
      });
    return { ok: true };
  } catch (exception) {
    return fail(
      "exception while sending",
      exception instanceof Error ? exception.message : String(exception),
    );
  }
}
