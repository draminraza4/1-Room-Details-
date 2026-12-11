import { useState } from 'react';
import {
  AirVent,
  BedDouble,
  ChevronLeft,
  ChevronRight,
  Fan,
  PlusSquare,
  Users,
} from 'lucide-react';
import type { RoomCategory } from '../data/rooms';

interface RoomCardProps {
  room: RoomCategory;
  onBookNow: (room: RoomCategory) => void;
  onOpenGallery: (room: RoomCategory, initialIndex: number) => void;
}

export function RoomCard({ room, onBookNow, onOpenGallery }: RoomCardProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [imgError, setImgError] = useState(false);

  const totalSlides = room.galleryFrames.length;
  const currentFrame = room.galleryFrames[activeSlide];

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveSlide((prev) => (prev === 0 ? totalSlides - 1 : prev - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveSlide((prev) => (prev === totalSlides - 1 ? 0 : prev + 1));
  };

  return (
    <article className="flex flex-col bg-white rounded-2xl border border-[#EAE6DF] shadow-[0_2px_10px_rgba(17,24,39,0.04)] p-3 sm:p-3.5">
      {/* Photo Gallery Container (rounded-xl inside padded card, matching reference screenshot) */}
      <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#EAE6DF]">
        {!imgError ? (
          <img
            src={currentFrame.src}
            alt={`${room.fullTitle} — ${currentFrame.label}`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            onClick={() => onOpenGallery(room, activeSlide)}
            className={`w-full h-full object-cover cursor-pointer transition-transform duration-300 ease-out ${currentFrame.objectPositionClass} ${currentFrame.scaleClass}`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-[#EAE6DF] text-[#4B5563] p-6 text-center">
            <BedDouble className="w-8 h-8 mb-2 text-[#0F524B]" aria-hidden="true" />
            <span className="text-sm font-semibold text-[#111827]">{room.fullTitle}</span>
            <span className="text-xs mt-1">{room.capacityLabel}</span>
          </div>
        )}

        {/* Bottom Scrim for photo label and dots */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/65 via-black/25 to-transparent"
          aria-hidden="true"
        />

        {/* Solid White Circular Prev/Next Buttons matching reference screenshot */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label={`Previous photo of ${room.name}`}
          className="absolute left-1.5 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center focus-visible:outline-none cursor-pointer"
        >
          <span className="w-8 h-8 rounded-full bg-white/95 hover:bg-white shadow-md text-[#111827] flex items-center justify-center transition-colors">
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </span>
        </button>

        <button
          type="button"
          onClick={handleNext}
          aria-label={`Next photo of ${room.name}`}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center focus-visible:outline-none cursor-pointer"
        >
          <span className="w-8 h-8 rounded-full bg-white/95 hover:bg-white shadow-md text-[#111827] flex items-center justify-center transition-colors">
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </span>
        </button>

        {/* Bottom-left caption & Bottom-right pill dots matching reference screenshot */}
        <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-white/95 truncate">
            {currentFrame.label}
          </span>

          <div className="flex items-center gap-1" role="tablist" aria-label="Room photos">
            {room.galleryFrames.map((frame, index) => (
              <button
                key={frame.label}
                type="button"
                role="tab"
                aria-selected={index === activeSlide}
                aria-label={`Show ${frame.label}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveSlide(index);
                }}
                className="p-0.5 focus-visible:outline-none cursor-pointer"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all ${
                    index === activeSlide
                      ? 'w-4 bg-white'
                      : 'w-1.5 bg-white/60 hover:bg-white/85'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Card Text & Icon Details matching reference screenshot */}
      <div className="flex flex-col flex-1 px-1 pt-3.5 pb-1">
        {/* Kicker: RM-01 · Non-AC / AC */}
        <div className="flex items-center gap-1.5 text-xs font-medium text-[#6B7280] tabular-nums">
          <span className="font-semibold text-[#0F524B]">{room.code}</span>
          <span aria-hidden="true">·</span>
          <span>{room.climate === 'AC' ? 'Air Conditioned' : 'Non-AC'}</span>
        </div>

        {/* Room Title (exact Turn 1 room name & code) */}
        <h2 className="mt-1 text-[17px] sm:text-lg font-bold text-[#111827] tracking-tight leading-snug">
          {room.fullTitle}
        </h2>

        {/* 2-Column Icon Chip Grid matching reference screenshot */}
        <div className="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-2.5 text-xs text-[#4B5563]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-6 h-6 rounded-md bg-[#F3F4F6] text-[#0F524B] flex items-center justify-center shrink-0">
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
            <span className="tabular-nums">Capacity: {room.capacityLabel}</span>
          </div>

          <div className="flex items-center gap-2 min-w-0">
            <span className="w-6 h-6 rounded-md bg-[#F3F4F6] text-[#0F524B] flex items-center justify-center shrink-0">
              {room.climate === 'AC' ? (
                <AirVent className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Fan className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </span>
            <span>{room.climate === 'AC' ? 'AC Room' : 'Non-AC Room'}</span>
          </div>

          {room.bedDetail && (
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-6 h-6 rounded-md bg-[#F3F4F6] text-[#0F524B] flex items-center justify-center shrink-0">
                <BedDouble className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span>{room.bedDetail}</span>
            </div>
          )}

          <div className="flex items-center gap-2 min-w-0">
            <span className="w-6 h-6 rounded-md bg-[#F3F4F6] text-[#0F524B] flex items-center justify-center shrink-0">
              <PlusSquare className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
            <span className="tabular-nums">Extra Bed: ₹1,000 / Night</span>
          </div>
        </div>

        {/* Hairline Divider + Bottom Price & BOOK NOW Button */}
        <div className="mt-auto pt-4">
          <div className="border-t border-[#F1EFEA] pt-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[20px] font-bold text-[#111827] tabular-nums leading-tight whitespace-nowrap">
                ₹{room.pricePerNight.toLocaleString('en-IN')}
              </p>
              <p className="text-[11px] font-medium text-[#6B7280] leading-tight mt-0.5 whitespace-nowrap">
                {room.taxApplicable ? '+ Tax / Night' : '/ Night'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onBookNow(room)}
              className="min-h-[42px] px-5 py-2.5 rounded-xl bg-[#0F524B] hover:bg-[#0B3F3A] active:scale-[0.98] text-white text-xs sm:text-[13px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F524B] focus-visible:ring-offset-2"
            >
              BOOK NOW
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
