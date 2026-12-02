import { ContactInfo } from "./ContactInfo";
import { ContactMap } from "./ContactMap";
import { SectionHeader } from "../ui/SectionHeader";
import { LabelFrame } from "../ui/LabelFrame";
import type { SiteSettings } from "@/lib/types";

interface ContactSectionProps {
  settings: SiteSettings;
}

export const ContactSection = ({ settings }: ContactSectionProps) => {
  const {
    contact_title,
    address,
    phone,
    wa_number,
    email,
  } = settings;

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
              email={email}
              waLink={waLink}
            />
          </div>
        </LabelFrame>

        {address && <ContactMap address={address} />}
      </div>
    </section>
  );
};
