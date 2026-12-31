import { CONTACT_EMAIL } from "@/lib/contactRequest";
import WhatsAppSupportLink from "@/components/WhatsAppSupportLink";

export default function ContactFallback({ context = "support" }: { context?: "support" | "classes" }) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
      <a href={`mailto:${CONTACT_EMAIL}`} className="break-all font-semibold underline underline-offset-2">
        Email directly
      </a>
      <WhatsAppSupportLink context={context} label="Contact on WhatsApp"
        className="inline-flex underline underline-offset-2" />
    </div>
  );
}
