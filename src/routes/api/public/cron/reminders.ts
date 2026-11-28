import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

/** Daily digest of the last 24h of contact-form submissions, sent to the owners. */
export const Route = createFileRoute("/api/public/cron/reminders")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const denied = await authenticateCronRequest(request);
        if (denied) return denied;
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
        const { data, error } = await supabaseAdmin
          .from("form_submissions")
          .select("id, full_name, email, created_at")
          .eq("template_slug", "contact")
          .gte("created_at", since)
          .order("created_at");
        if (error) return Response.json({ ok: false }, { status: 500 });
        if (!data?.length) return Response.json({ ok: true, sent: 0 });
        const items = [];
        for (const r of data) {
          const path = `${r.created_at.slice(0, 7)}/${r.id}.pdf`;
          const { data: s } = await supabaseAdmin.storage.from("contact-pdfs").createSignedUrl(path, 60 * 60 * 24 * 365);
          items.push({ fullName: r.full_name, email: r.email, createdAt: r.created_at, pdfUrl: s?.signedUrl ?? "" });
        }
        const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
        const { OWNER_EMAILS } = await import("@/lib/contactPdf.server");
        const day = new Date().toISOString().slice(0, 10);
        for (const to of OWNER_EMAILS) {
          await sendTemplateEmail("contact-digest", to, { templateData: { items }, idempotencyKey: `contact-digest-${day}-${to}` });
        }
        return Response.json({ ok: true, sent: items.length });
      },
    },
  },
});
