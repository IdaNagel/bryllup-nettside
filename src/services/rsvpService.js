import { rsvp } from "../data/content.js";

const TIMEOUT_MS = 20000;

/**
 * Sender påmeldingen til Google Apps Script, som lagrer den i regnearket.
 * formData: { guests: [{ name, attending, phone, allergies }, ...] }
 * attending er "yes" eller "no".
 * Returnerer f.eks. { status: "success", groupId: "RSVP-123456" }
 */
export async function submitRsvp(formData) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await fetch(rsvp.scriptUrl, {
      method: "POST",
      // text/plain unngår en CORS-forespørsel (preflight) som Apps Script ikke støtter
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(formData),
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("Det tok for lang tid å sende svaret. Sjekk nettforbindelsen og prøv igjen.");
    }
    throw new Error("Fikk ikke kontakt. Sjekk nettforbindelsen og prøv igjen.");
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    throw new Error("Noe gikk galt ved innsending. Prøv igjen om litt.");
  }

  const result = await response.json();

  if (result.status !== "success") {
    throw new Error(result.message || "Kunne ikke lagre svaret. Prøv igjen om litt.");
  }

  return result;
}