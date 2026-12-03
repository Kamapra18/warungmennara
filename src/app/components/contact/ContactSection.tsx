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
          <div className="grid gap-6 p-1 md:grid-cols-[0.8fr_1.2fr] md:items-center md:gap-10 md:p-2">
            <div className="flex flex-col items-start space-y-3">
              <h3 className="font-heading text-xl leading-none tracking-[0.5px] text-espresso md:text-2xl">
                JAM OPERASIONAL
              </h3>
              <p className="text-sm text-ink-soft">
                Waktu Indonesia Tengah (WITA) · {BUSINESS_INFO.timeZone}
              </p>
            </div>
            <OperatingHours />
          </div>
        </LabelFrame>

        <ContactMap address={settings.address} coordinates={settings.map_coordinates} />
      </div>
    </section>
  );
};
