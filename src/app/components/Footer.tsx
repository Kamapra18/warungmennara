"use client";

import Image from "next/image";
import { FaFacebook, FaInstagram, FaTiktok } from "react-icons/fa";
import { isSupabaseStorageUrl } from "@/lib/images";
import type { SiteSettings } from "@/lib/types";

interface FooterProps {
  settings: SiteSettings;
}

const KAMAPRA_URL = "https://www.kamapra.my.id/";

export default function Footer({ settings }: FooterProps) {
  const { logo_url, instagram_url, tiktok_url, facebook_url, footer_text } =
    settings;

  const logoUrl = logo_url || "/Logo_Mennara_Fiks.png";
  const copyrightText = footer_text || "© 2026 Warung Mennara";

  return (
    <footer className="bg-espresso text-cream py-8 md:py-10">
      <div className="mx-auto max-w-[1120px] px-4 flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8">
        <div className="flex items-center gap-3">
          <Image
            src={logoUrl}
            alt="Logo Warung Mennara"
            width={96}
            height={96}
            unoptimized={isSupabaseStorageUrl(logoUrl)}
            className="h-12 w-auto md:h-16"
            priority
          />
        </div>

        <div className="flex flex-col items-center gap-4 md:flex-row md:items-center md:gap-8 w-full md:w-auto">
          <div className="flex items-center gap-5">
            {instagram_url && (
              <a
                href={instagram_url}
                aria-label="Instagram Warung Mennara"
                className="text-line hover:text-gold transition-colors"
                target="_blank"
                rel="noopener">
                <FaInstagram className="w-6 h-6" aria-hidden="true" />
              </a>
            )}
            {tiktok_url && (
              <a
                href={tiktok_url}
                aria-label="TikTok Warung Mennara"
                className="text-line hover:text-gold transition-colors"
                target="_blank"
                rel="noopener">
                <FaTiktok className="w-6 h-6" aria-hidden="true" />
              </a>
            )}
            {facebook_url && (
              <a
                href={facebook_url}
                aria-label="Facebook Warung Mennara"
                className="text-line hover:text-gold transition-colors"
                target="_blank"
                rel="noopener">
                <FaFacebook className="w-6 h-6" aria-hidden="true" />
              </a>
            )}
          </div>

          <p className="text-sm text-line text-center md:text-left">
            {copyrightText}
          </p>

          <p className="text-sm text-line text-center md:text-left">
            Developed by{" "}
            <a
              href={KAMAPRA_URL}
              target="_blank"
              rel="noopener"
              className="underline hover:text-gold transition-colors text-line"
            >
              Kamapra
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
