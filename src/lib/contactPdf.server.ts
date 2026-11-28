import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export const OWNER_EMAILS = ["info@zadiassure.be", "marketing.zadiassure@gmail.com"];

export interface ContactPdfData {
  id: string;
  createdAt: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  audience: string;
  topic: string;
  language: string;
  message: string;
}

/** WinAnsi fonts cannot encode every character; replace the rest. */
const safe = (s: string) => s.replace(/[^\x20-\x7E\u00A0-\u00FF\n]/g, "?");

export async function buildContactPdf(d: ContactPdfData): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  let page = pdf.addPage([595, 842]);
  let y = 790;
  const navy = rgb(0.043, 0.106, 0.2);
  const orange = rgb(0.976, 0.451, 0.086);
  page.drawText("ZADIASSURE", { x: 50, y, size: 20, font: bold, color: navy });
  y -= 22;
  page.drawText("Contactformulier / Formulaire de contact", { x: 50, y, size: 12, font, color: orange });
  y -= 30;
  const row = (label: string, value: string) => {
    page.drawText(label, { x: 50, y, size: 10, font: bold, color: navy });
    page.drawText(safe(value || "-"), { x: 170, y, size: 10, font });
    y -= 18;
  };
  row("Datum", new Date(d.createdAt).toLocaleString("nl-BE", { timeZone: "Europe/Brussels" }));
  row("Naam", d.fullName);
  row("E-mail", d.email);
  row("Telefoon", d.phone);
  row("Gemeente", d.city);
  row("Doelgroep", d.audience);
  row("Onderwerp", d.topic);
  row("Taal", d.language.toUpperCase());
  y -= 10;
  page.drawText("Bericht", { x: 50, y, size: 11, font: bold, color: navy });
  y -= 18;
  const words = safe(d.message).split(/(\s+)/);
  let line = "";
  const flush = () => {
    if (y < 50) {
      page = pdf.addPage([595, 842]);
      y = 790;
    }
    page.drawText(line, { x: 50, y, size: 10, font });
    y -= 14;
    line = "";
  };
  for (const w of words) {
    if (w.includes("\n")) {
      for (let i = 0; i < (w.match(/\n/g)?.length ?? 0); i++) flush();
      continue;
    }
    if (font.widthOfTextAtSize(line + w, 10) > 495) flush();
    line += line === "" ? w.trimStart() : w;
  }
  if (line) flush();
  return pdf.save();
}

/** Stores the PDF privately and returns a long-lived signed link for the owners. */
export async function storeContactPdf(d: ContactPdfData) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const bytes = await buildContactPdf(d);
  const path = `${d.createdAt.slice(0, 7)}/${d.id}.pdf`;
  const { error } = await supabaseAdmin.storage
    .from("contact-pdfs")
    .upload(path, bytes, { contentType: "application/pdf", upsert: true });
  if (error) throw error;
  const { data, error: e2 } = await supabaseAdmin.storage
    .from("contact-pdfs")
    .createSignedUrl(path, 60 * 60 * 24 * 365);
  if (e2 || !data) throw e2 ?? new Error("signed url failed");
  return data.signedUrl;
}

/** Emails the owners about one submission; failures are logged, never block the form. */
export async function notifyOwners(d: ContactPdfData) {
  try {
    const pdfUrl = await storeContactPdf(d);
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    for (const to of OWNER_EMAILS) {
      await sendTemplateEmail("contact-submission", to, {
        templateData: { ...d, pdfUrl },
        idempotencyKey: `contact-submission-${d.id}-${to}`,
        replyTo: d.email,
      });
    }
  } catch (err) {
    console.error("[contact] owner notification failed", err);
  }
}
