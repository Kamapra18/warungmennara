import { FaWhatsapp } from 'react-icons/fa';

import { buildWaLink } from '@/lib/buildWaLink';

interface WhatsAppFloatingButtonProps {
  waNumber: string;
}

const WhatsAppFloatingButton = ({ waNumber }: WhatsAppFloatingButtonProps) => {
  const whatsappLink = buildWaLink(waNumber);

  return (
    <a
      href={whatsappLink}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat kami di WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-wa px-4 py-3 text-paper shadow-lg transition-colors hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
    >
      <FaWhatsapp aria-hidden="true" size={24} />
      <span className="hidden font-medium md:inline">Chat kami</span>
    </a>
  );
};

export default WhatsAppFloatingButton;
