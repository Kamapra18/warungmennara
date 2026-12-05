import { BUSINESS_INFO } from "@/lib/business";
import type { SiteSettings } from "@/lib/types";

import { ContactInfo } from "./ContactInfo";
import { ContactMap } from "./ContactMap";
import { OperatingHours } from "./OperatingHours";
import { LabelFrame } from "../ui/LabelFrame";
import { SectionHeader } from "../ui/SectionHeader";

interface ContactSectionProps {
  settings: SiteSettings;
}

export const ContactSection = ({ settings }: ContactSectionProps) => {
  const { contact_title, wa_number, email, address, phone } = settings;

  const waLink = wa_number ? `https://wa.me/${wa_number.replace(/\D/g, "")}` : "";

  return (
    <section id="contact" className="bg-sand py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4">
        <SectionHeader title={contact_title || "Get in touch"} className="mb-8 md:mb-10" />

        <LabelFrame variant="single" surface="paper" className="mb-8 md:mb-10">
          <div className="p-1 md:p-2 grid md:grid-cols-2 gap-10">
            <div className="flex flex-col justify-center items-start space-y-4">
              <h3 className="font-heading text-xl md:text-2xl leading-none tracking-[0.5px] text-espresso">
                INFORMASI KONTAK
              </h3>
              <p className="text-ink-soft">Hubungi kami langsung di sini:</p>
            </div>
            <ContactInfo
              address={address}
              phone={phone}
              phoneHref={phone ? `tel:${phone.replace(/\D/g, "")}` : undefined}
              email={email}
              waLink={waLink}
            />
          </div>
        </LabelFrame>

        <LabelFrame variant="single" surface="paper" className="mb-8 md:mb-10">
          <div className="grid gap-5 p-1 md:grid-cols-[0.85fr_1.15fr] md:items-stretch md:gap-8 md:p-2">
            <div className="relative flex flex-col justify-between gap-8 overflow-hidden rounded-md border border-dashed border-brown/50 bg-sand/60 p-5 md:p-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full border border-brown/15"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-4 -top-4 h-16 w-16 rounded-full border border-dashed border-brown/25"
              />

              <div className="relative">
                <h3 className="font-heading text-2xl leading-none tracking-[0.5px] text-espresso md:text-3xl">
                  JAM OPERASIONAL
                </h3>
                <p className="mt-3 max-w-[24ch] text-sm leading-relaxed text-ink-soft">
                  Waktu Indonesia Tengah (WITA)
                </p>
              </div>

              <div className="relative flex items-center gap-3">
                <span className="flex h-11 w-14 shrink-0 items-center justify-center rounded border-[1.5px] border-brown bg-cream font-heading text-base leading-none tracking-[0.5px] text-brown">
                  WITA
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-brown">
                    Zona waktu
                  </p>
                  <p className="truncate text-sm font-medium text-espresso">
                    {BUSINESS_INFO.timeZone}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-center md:pl-1">
              <OperatingHours />
            </div>
          </div>
        </LabelFrame>

        <ContactMap address={settings.address} coordinates={settings.map_coordinates} />
      </div>
    </section>
  );
};
