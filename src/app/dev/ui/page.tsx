import type { Metadata } from 'next';

import { Button } from '@/app/components/ui/Button';
import { LabelFrame } from '@/app/components/ui/LabelFrame';
import { PriceRow } from '@/app/components/ui/PriceRow';
import { SectionHeader } from '@/app/components/ui/SectionHeader';
import { Stamp } from '@/app/components/ui/Stamp';
import { buildWaLink } from '@/lib/buildWaLink';
import { formatRupiah } from '@/lib/formatRupiah';

export const metadata: Metadata = {
  title: 'UI Kit (Dev)',
  robots: {
    index: false,
    follow: false,
  },
};

const DEMO_WA_NUMBER = '0812-3456-7890';
const DEMO_WA_MESSAGE = 'Halo, ini pesan demonstrasi dari halaman UI.';

export default function DevUiPage() {
  const demoWaLink = buildWaLink(DEMO_WA_NUMBER, DEMO_WA_MESSAGE);
  const demoWaLinkWithoutMessage = buildWaLink(DEMO_WA_NUMBER);

  return (
    <main id="dev-ui" className="min-h-screen bg-cream px-4 py-10 text-espresso md:px-6">
      <div className="mx-auto max-w-5xl space-y-12">
        <header className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-widest text-ink-soft">
            Halaman development
          </p>
          <h1 className="font-heading text-[36px] leading-none md:text-[56px]">UI Kit</h1>
          <p className="max-w-2xl text-sm text-ink-soft">
            Semua teks, angka, dan nomor di halaman ini adalah data demonstrasi. Halaman ini
            hanya untuk QA komponen dan tidak ditautkan dari navigasi publik.
          </p>
        </header>

        <section className="space-y-4">
          <SectionHeader title="LabelFrame" subtitle="Data demonstrasi" />
          <div className="grid gap-4 md:grid-cols-2">
            <LabelFrame surface="cream">
              <div className="space-y-2 p-2">
                <p className="font-heading text-2xl">Varian full</p>
                <p className="text-sm text-ink-soft">
                  Bingkai luar solid dengan bingkai dalam putus-putus.
                </p>
              </div>
            </LabelFrame>
            <LabelFrame variant="single">
              <div className="space-y-2">
                <p className="font-heading text-2xl">Varian single</p>
                <p className="text-sm text-ink-soft">
                  Satu garis untuk area yang tidak perlu terlalu penuh.
                </p>
              </div>
            </LabelFrame>
          </div>
        </section>

        <section className="space-y-4">
          <SectionHeader title="Button" subtitle="Data demonstrasi" />
          <div className="flex flex-wrap items-center gap-3">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="whatsapp" href={demoWaLink} target="_blank">
              WhatsApp
            </Button>
            <Button disabled>Disabled</Button>
          </div>
          <div className="flex flex-wrap items-center gap-3 rounded-lg bg-espresso p-4">
            <Button variant="onDark">On dark</Button>
            <Button variant="secondary" className="border-gold text-gold" href="#dev-ui">
              Link internal
            </Button>
          </div>
        </section>

        <section className="space-y-4">
          <SectionHeader title="Stamp" subtitle="Data demonstrasi" />
          <div className="flex flex-wrap items-center gap-6">
            <Stamp />
            <Stamp size="sm" />
            <Stamp text="Demo stempel" />
          </div>
        </section>

        <section className="space-y-4">
          <SectionHeader title="PriceRow" subtitle="Data demonstrasi" />
          <div className="max-w-md space-y-3 rounded-lg bg-paper p-4">
            <PriceRow label="Contoh harga tunggal" value={formatRupiah(50000)} />
            <PriceRow
              label="Contoh rentang harga"
              value={`${formatRupiah(85000)} - ${formatRupiah(160000)}`}
            />
            <PriceRow
              label="Contoh label yang cukup panjang untuk mobile"
              value="Klik untuk lihat varian harga"
              valueClassName="text-sm font-normal text-ink-soft"
            />
          </div>
        </section>

        <section className="space-y-4">
          <SectionHeader title="SectionHeader" subtitle="Data demonstrasi" />
          <div className="space-y-6 rounded-lg bg-sand p-5">
            <SectionHeader
              title="Judul Section"
              subtitle="Contoh subjudul section untuk pengujian."
            />
            <SectionHeader as="h3" title="Judul Lebih Kecil" />
          </div>
        </section>

        <section className="space-y-4">
          <SectionHeader title="formatRupiah" subtitle="Data demonstrasi" />
          <div className="space-y-2 rounded-lg bg-paper p-4 text-sm">
            <p>
              <code>50000</code> &rarr; {formatRupiah(50000)}
            </p>
            <p>
              <code>1500000</code> &rarr; {formatRupiah(1500000)}
            </p>
            <p>
              <code>NaN</code> &rarr; {formatRupiah(Number.NaN)}
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <SectionHeader title="buildWaLink" subtitle="Data demonstrasi" />
          <div className="space-y-3 rounded-lg bg-paper p-4 text-sm">
            <p className="text-ink-soft">
              Nomor contoh: <code>{DEMO_WA_NUMBER}</code>
            </p>
            <p className="break-all">
              <span className="font-medium">Dengan pesan:</span> {demoWaLink}
            </p>
            <p className="break-all">
              <span className="font-medium">Tanpa pesan:</span> {demoWaLinkWithoutMessage}
            </p>
            <Button variant="whatsapp" href={demoWaLink} target="_blank">
              Buka contoh WhatsApp
            </Button>
          </div>
        </section>
      </div>
    </main>
  );
}
