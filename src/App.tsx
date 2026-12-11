import { useState } from 'react';
import { BookingModal } from './components/BookingModal';
import { GalleryLightbox } from './components/GalleryLightbox';
import { RoomCard } from './components/RoomCard';
import { ROOM_CATEGORIES, type RoomCategory } from './data/rooms';

export default function App() {
  const [bookingRoom, setBookingRoom] = useState<RoomCategory | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  const [galleryRoom, setGalleryRoom] = useState<RoomCategory | null>(null);
  const [galleryIndex, setGalleryIndex] = useState(0);

  const handleOpenBooking = (room: RoomCategory) => {
    setBookingRoom(room);
    setIsBookingOpen(true);
  };

  const handleOpenGallery = (room: RoomCategory, index: number) => {
    setGalleryRoom(room);
    setGalleryIndex(index);
  };

  return (
    <main className="min-h-screen bg-[#FAF9F6] text-[#111827] py-4 px-3 sm:py-8 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {ROOM_CATEGORIES.map((room) => (
          <RoomCard
            key={room.id}
            room={room}
            onBookNow={handleOpenBooking}
            onOpenGallery={handleOpenGallery}
          />
        ))}
      </div>

      <BookingModal
        isOpen={isBookingOpen}
        initialRoom={bookingRoom}
        onClose={() => setIsBookingOpen(false)}
      />

      <GalleryLightbox
        room={galleryRoom}
        initialIndex={galleryIndex}
        onClose={() => setGalleryRoom(null)}
        onBookNow={handleOpenBooking}
      />
    </main>
  );
}
