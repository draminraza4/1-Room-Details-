import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { RoomCategory } from '../data/rooms';

interface GalleryLightboxProps {
  room: RoomCategory | null;
  initialIndex: number;
  onClose: () => void;
  onBookNow: (room: RoomCategory) => void;
}

export function GalleryLightbox({
  room,
  initialIndex,
  onClose,
  onBookNow,
}: GalleryLightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex, room]);

  useEffect(() => {
    if (!room) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') {
        setCurrentIndex((prev) =>
          prev === 0 ? room.galleryFrames.length - 1 : prev - 1
        );
      }
      if (e.key === 'ArrowRight') {
        setCurrentIndex((prev) =>
          prev === room.galleryFrames.length - 1 ? 0 : prev + 1
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [room, onClose]);

  if (!room) return null;

  const frame = room.galleryFrames[currentIndex] || room.galleryFrames[0];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${room.fullTitle} Photo Gallery`}
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between gap-4 text-white max-w-5xl w-full mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="text-xs text-white/70 font-medium tabular-nums">
            {room.code} · {room.capacityLabel}
          </p>
          <h3 className="text-base sm:text-lg font-bold truncate">{room.name}</h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close photo gallery"
          className="min-w-[44px] min-h-[44px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Main Image Frame */}
      <div
        className="relative max-w-4xl w-full mx-auto my-4 flex-1 flex items-center justify-center min-h-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative w-full aspect-[4/3] max-h-[68vh] rounded-2xl overflow-hidden bg-[#18181B]">
          <img
            src={frame.src}
            alt={`${room.fullTitle} — ${frame.label}`}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover transition-transform duration-300 ${frame.objectPositionClass} ${frame.scaleClass}`}
          />
          <button
            type="button"
            onClick={() =>
              setCurrentIndex((prev) =>
                prev === 0 ? room.galleryFrames.length - 1 : prev - 1
              )
            }
            aria-label="Previous photo"
            className="absolute left-3 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() =>
              setCurrentIndex((prev) =>
                prev === room.galleryFrames.length - 1 ? 0 : prev + 1
              )
            }
            aria-label="Next photo"
            className="absolute right-3 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Bottom Thumbnail Strip + Direct Book Button */}
      <div
        className="max-w-4xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-1">
          {room.galleryFrames.map((item, idx) => (
            <button
              key={item.label}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                idx === currentIndex
                  ? 'bg-white text-[#18181B]'
                  : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right">
            <span className="text-lg font-bold tabular-nums">{room.priceDisplay}</span>
            <span className="text-xs text-white/75 ml-1">/ Night</span>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onBookNow(room);
            }}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0F524B] hover:bg-[#0B3F3A] text-white text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer"
          >
            BOOK NOW
          </button>
        </div>
      </div>
    </div>
  );
}
