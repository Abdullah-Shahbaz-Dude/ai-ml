export const CONTACT_EMAIL = "abdullah1shahbaz12@gmail.com";

const unconfirmed = "We couldn't confirm your request was sent. Please try again or contact us directly.";

type ContactPayload = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

type ContactResult = { accepted: true } | { accepted: false; error: string };

/** Treat success only as a confirmed upstream acceptance, never inbox receipt. */
export async function sendContactRequest(payload: ContactPayload): Promise<ContactResult> {
  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => null);
    if (response.ok && data?.success === true && data?.delivery === "accepted") {
      return { accepted: true };
    }
    return { accepted: false, error: typeof data?.error === "string" && data.error ? data.error : unconfirmed };
  } catch {
    return { accepted: false, error: unconfirmed };
  }
}
