import Image from 'next/image';

interface LogoProps {
  src?: string;
}

const Logo = ({ src }: LogoProps) => {
  const logoSrc = src || '/Logo_Mennara_Fiks.png';

  return (
    <a
      href="#home"
      className="group flex min-h-11 shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-espresso"
    >
      <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line-strong bg-cream shadow-[inset_0_0_0_3px_var(--color-paper)] transition-transform duration-300 group-hover:-rotate-3 motion-reduce:transition-none motion-reduce:group-hover:rotate-0">
        <Image
          src={logoSrc}
          alt="Logo Warung Mennara"
          width={32}
          height={32}
          className="h-8 w-8 object-contain"
        />
      </span>
      <span className="flex flex-col">
        <span className="font-heading text-lg leading-none tracking-[0.8px] text-espresso sm:text-xl">
          WARUNG MENNARA
        </span>
        <span
          aria-hidden="true"
          className="mt-1 text-[8px] font-semibold uppercase leading-none tracking-[0.24em] text-ink-soft"
        >
          Frozen food &middot; Siap masak
        </span>
      </span>
    </a>
  );
};

export default Logo;
