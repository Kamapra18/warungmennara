"use client";

import React, { useState, useRef } from "react";
import videos from "./data";
import { SectionHeader } from "../ui/SectionHeader";
import { LabelFrame } from "../ui/LabelFrame";

export default function VideoUlasanPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const currentVideo = videos[currentIndex];
  const videoRef = useRef<HTMLVideoElement>(null);

  return (
    <section
      id="video-ulasan"
      aria-labelledby="video-ulasan-title"
      className="bg-cream py-10 md:py-24 px-4 flex flex-col items-center gap-8"
    >
      <SectionHeader
        title="Galeri Video"
        subtitle="Cuplikan video dari Warung Mennara."
        className="w-full max-w-[420px] mb-8 md:mb-10"
      />

      <div className="relative w-full max-w-[340px] sm:max-w-[380px] md:max-w-[420px]">
        <LabelFrame variant="single" surface="paper" className="p-4">
          <div className="w-full aspect-[9/16] max-h-[75vh] rounded-xl overflow-hidden bg-black">
            <video
              ref={videoRef}
              src={currentVideo.videoUrl}
              controls
              muted
              preload="metadata"
              playsInline
              aria-label={`Video: ${currentVideo.title}`}
              className="w-full h-full object-cover"
            />
          </div>

          <button
            onClick={() =>
              setCurrentIndex((prev) => (prev - 1 + videos.length) % videos.length)
            }
            className="absolute left-1 md:left-[-1.2rem] top-1/2 -translate-y-1/2 bg-espresso/80 text-white p-2 rounded-full shadow-lg hover:bg-espresso transition text-lg md:text-xl"
            aria-label="Sebelumnya"
          >
            ‹
          </button>

          <button
            onClick={() => setCurrentIndex((prev) => (prev + 1) % videos.length)}
            className="absolute right-1 md:right-[-1.2rem] top-1/2 -translate-y-1/2 bg-espresso/80 text-white p-2 rounded-full shadow-lg hover:bg-espresso transition text-lg md:text-xl"
            aria-label="Selanjutnya"
          >
            ›
          </button>
        </LabelFrame>
      </div>
    </section>
  );
}
