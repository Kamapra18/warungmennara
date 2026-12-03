import { MapPin } from "lucide-react";

import {
  buildDirectionsUrl,
  buildEmbedUrl,
  buildEmbedUrlFromAddress,
  parseCoordinates,
} from "@/lib/maps";

import { Button } from "../ui/Button";

interface ContactMapProps {
  address?: string;
  coordinates?: string;
}

const FALLBACK_EMBED_URL =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3107.3222553932465!2d115.18483120934835!3d-8.643746787867133!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd239d872a3e757%3A0x4d9bb0101a90af3e!2sWarung%20MenNara!5e1!3m2!1sid!2sid!4v1749276579282!5m2!1sid!2sid";

export const ContactMap = ({ address, coordinates }: ContactMapProps) => {
  let embedUrl = FALLBACK_EMBED_URL;
  let directionsUrl: string | null = null;

  if (coordinates && coordinates.trim()) {
    const result = parseCoordinates(coordinates);
    if (result.valid && result.coords) {
      embedUrl = buildEmbedUrl(result.coords.lat, result.coords.lng);
      directionsUrl = buildDirectionsUrl(result.coords.lat, result.coords.lng);
    }
  } else if (address && address.trim()) {
    embedUrl = buildEmbedUrlFromAddress(address);
  }

  return (
    <div className="bg-placeholder py-10 px-4 flex justify-center">
      <div className="w-full max-w-4xl">
        <div
          className="relative h-[280px] md:h-[360px] rounded-lg border-2 border-brown overflow-hidden bg-placeholder"
        >
          <iframe
            src={embedUrl}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            className="h-full w-full"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Lokasi Warung Mennara di Google Maps"
          />
        </div>
        <div className="mt-4 flex flex-col sm:flex-row gap-3 justify-center">
          {directionsUrl ? (
            <Button
              href={directionsUrl}
              target="_blank"
              rel="noopener"
              variant="secondary"
              className="min-h-11"
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              Petunjuk arah
            </Button>
          ) : null}
          <Button
            href={buildEmbedUrlFromAddress(address || '')}
            target="_blank"
            rel="noopener"
            variant="secondary"
            className="min-h-11"
          >
            <MapPin className="h-4 w-4" aria-hidden="true" />
            Buka di Google Maps
          </Button>
        </div>
      </div>
    </div>
  );
};
