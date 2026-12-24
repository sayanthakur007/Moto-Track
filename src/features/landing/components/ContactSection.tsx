import { Mail } from "lucide-react";
import { CONTACT_EMAIL } from "@/features/contact/constants";
import { ContactFormSlot } from "./ContactFormSlot";
import { Reveal } from "./Reveal";

export function ContactSection() {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="scroll-mt-16 border-y bg-card">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:gap-20 lg:px-8 lg:py-28">
        <Reveal>
          <h2 id="contact-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">Contact us</h2>
          <p className="mt-4 max-w-[44ch] leading-relaxed text-muted-foreground">Ask a question, report a problem or suggest a feature. Use the form, or write to us directly.</p>
          <a href={`mailto:${CONTACT_EMAIL}`} className="mt-6 inline-flex max-w-full items-center gap-2.5 rounded-md font-semibold underline decoration-primary decoration-2 underline-offset-4 hover:no-underline">
            <Mail aria-hidden="true" className="h-5 w-5 shrink-0" />
            <span className="break-all">{CONTACT_EMAIL}</span>
          </a>
        </Reveal>
        <Reveal delay={80}>
          <div className="rounded-2xl border bg-background p-5 sm:p-8">
            <ContactFormSlot />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
