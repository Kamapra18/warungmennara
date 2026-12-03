import { MapPin } from "lucide-react";

import { buildMapsSearchUrlFromAddress } from "@/lib/maps";

import { Button } from "../ui/Button";

interface ContactMapProps {
  address?: string;
}

export const ContactMap = ({ address }: ContactMapProps) => {
  // Fallback to the original embed URL if address is empty
  const fallbackEmbedUrl =
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3107.3222553932465!2d115.18483120934835!3d-8.643746787867133!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd239d872a3e757%3A0x4d9bb0101a90af3e!2sWarung%20MenNara!5e1!3m2!1sid!2sid!4v1749276579282!5m2!1sid!2sid";

  const embedUrl = address
    ? `https://www.google.com/maps/embed/v1/place?q=${encodeURIComponent(address)}&key=`
    : fallbackEmbedUrl;

  // Note: Google Maps Embed API requires an API key for the new embed format.
  // If no API key is available, we fall back to the old embed URL.
  // The fallback URL contains the specific place ID for Warung Mennara.
  const finalEmbedUrl = embedUrl.endsWith("key=") ? fallbackEmbedUrl : embedUrl;
  const mapsUrl = address ? buildMapsSearchUrlFromAddress(address) : "";

  return (
    <div className="bg-sand py-10 px-4 flex justify-center">
      <div className="w-full max-w-4xl">
        <div className="relative rounded-lg overflow-hidden border border-line/50">
          <iframe
            src={finalEmbedUrl}
            width="100%"
            height="250"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Lokasi Warung Mennara di Google Maps"
          />
        </div>
        {mapsUrl ? (
          <div className="mt-4 flex justify-center">
            <Button href={mapsUrl} target="_blank" variant="secondary">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              Buka di Google Maps
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
};
