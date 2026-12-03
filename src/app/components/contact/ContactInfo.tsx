import { MapPin, Phone, Mail, MessageSquare } from "lucide-react";

interface ContactInfoProps {
  address?: string;
  phone?: string;
  phoneHref?: string;
  email?: string;
  waLink?: string;
}

export const ContactInfo = ({ address, phone, phoneHref, email, waLink }: ContactInfoProps) => {
  return (
    <div className="space-y-6">
      {address && (
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-full bg-gold/20 text-espresso" aria-hidden="true">
            <MapPin size={20} />
          </div>
          <div>
            <p className="font-bold text-espresso">Alamat</p>
            <p className="text-ink-soft">{address}</p>
          </div>
        </div>
      )}
      {phone && (
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-full bg-gold/20 text-espresso" aria-hidden="true">
            <Phone size={20} />
          </div>
          <div>
            <p className="font-bold text-espresso">No Telp</p>
            <a
              href={phoneHref || `tel:${phone.replace(/\D/g, "")}`}
              className="text-ink-soft hover:text-gold transition-colors"
            >
              {phone}
            </a>
          </div>
        </div>
      )}
      {email && (
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-full bg-gold/20 text-espresso" aria-hidden="true">
            <Mail size={20} />
          </div>
          <div>
            <p className="font-bold text-espresso">Email</p>
            <a href={`mailto:${email}`} className="text-ink-soft hover:text-gold transition-colors">
              {email}
            </a>
          </div>
        </div>
      )}
      {waLink && (
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-full bg-gold/20 text-espresso" aria-hidden="true">
            <MessageSquare size={20} />
          </div>
          <div>
            <p className="font-bold text-espresso">WhatsApp</p>
            <a href={waLink} target="_blank" rel="noopener noreferrer" className="text-ink-soft hover:text-gold transition-colors">
              Hubungi via WhatsApp
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
