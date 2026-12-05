import Image from 'next/image';

import { isSupabaseStorageUrl } from '@/lib/images';

interface LogoProps {
  src?: string;
}

const Logo = ({ src }: LogoProps) => {
  const logoSrc = src || '/Logo_Mennara_Fiks.png';

  return (
    <a
      href="#home"
      className="flex min-h-11 shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-espresso"
    >
      <Image
        src={logoSrc}
        alt="Logo Warung Mennara"
        width={40}
        height={40}
        unoptimized={isSupabaseStorageUrl(logoSrc)}
        className="h-10 w-10 object-contain"
      />
      <span className="font-heading text-lg leading-none tracking-[0.5px] text-espresso sm:text-xl">
        WARUNG MENNARA
      </span>
    </a>
  );
};

export default Logo;
