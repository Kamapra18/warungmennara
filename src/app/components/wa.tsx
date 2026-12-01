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
      className="group fixed bottom-5 right-5 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-wa px-4 py-3 text-paper shadow-lg transition-[transform,box-shadow,filter] duration-200 hover:-translate-y-1 hover:brightness-95 hover:shadow-xl active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
    >
      <FaWhatsapp
        aria-hidden="true"
        size={24}
        className="transition-transform duration-200 group-hover:scale-110 motion-reduce:transition-none"
      />
      <span className="hidden font-medium md:inline">Chat kami</span>
    </a>
  );
};

export default WhatsAppFloatingButton;
