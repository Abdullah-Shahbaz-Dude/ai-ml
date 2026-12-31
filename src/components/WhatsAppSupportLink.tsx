import type { MouseEventHandler } from "react";

/** Public TOI business support number. Never put account/form data in this URL. */
export const TOI_WHATSAPP_SUPPORT = "923327366108";
const SUPPORT_MESSAGE = "Hello, I need help with Theory of Intelligence.";
const CLASSES_MESSAGE = "Hello, I have a question about Theory of Intelligence online classes.";

type Props = {
  label?: string;
  labelClassName?: string;
  iconClassName?: string;
  className?: string;
  context?: "support" | "classes";
  onClick?: MouseEventHandler<HTMLAnchorElement>;
};

/** An external link, not an automatic message or a tracking/embedded widget. */
export default function WhatsAppSupportLink({
  label = "WhatsApp support",
  labelClassName = "",
  iconClassName = "h-4 w-4",
  className = "inline-flex",
  context = "support",
  onClick,
}: Props) {
  const href = `https://wa.me/${TOI_WHATSAPP_SUPPORT}?text=${encodeURIComponent(
    context === "classes" ? CLASSES_MESSAGE : SUPPORT_MESSAGE,
  )}`;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClick}
      aria-label={`${label.includes("WhatsApp") ? label : label + " on WhatsApp"} (opens in a new tab)`} title="Contact Theory of Intelligence on WhatsApp"
      className={`shrink-0 items-center justify-center gap-2 rounded-lg font-semibold leading-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${className}`}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
        className={`${iconClassName} shrink-0`} aria-hidden="true" focusable="false">
        <path d="M20.6 11.8a8.6 8.6 0 0 1-8.8 8.7 8.9 8.9 0 0 1-4.1-1L3.3 20.7l1.2-4.2a8.8 8.8 0 1 1 16.1-4.7Z" />
        <path d="M8.9 7.5c-.4-.2-.8-.2-1.1.2-.6.6-.8 1.6-.4 2.6a10.1 10.1 0 0 0 6.2 6.1c1 .4 2 .2 2.6-.4.4-.4.4-.8.2-1.1l-1.8-1c-.3-.2-.6-.1-.8.2l-.6.7a7.1 7.1 0 0 1-3.9-3.9l.7-.6c.3-.2.4-.5.2-.8l-1.1-2Z" fill="currentColor" stroke="none"/>
      </svg>
      <span className={labelClassName}>{label}</span>
    </a>
  );
}
