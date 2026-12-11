export type RoomFilterCategory = 'all' | 'non-ac' | 'ac' | 'suites';

export interface GalleryFrame {
  src: string;
  label: string;
  objectPositionClass: string;
  scaleClass: string;
}

export interface RoomCategory {
  id: string;
  code: string;
  name: string;
  fullTitle: string;
  climate: 'Non-AC' | 'AC';
  categoryGroup: Exclude<RoomFilterCategory, 'all'>;
  bedDetail?: string;
  capacityLabel: string;
  minGuests: number;
  maxGuests: number;
  pricePerNight: number;
  priceDisplay: string;
  taxApplicable: boolean;
  imageSrc: string;
  galleryFrames: GalleryFrame[];
}

export const EXTRA_BED_PRICE_PER_NIGHT = 1000;
export const WHATSAPP_NUMBER = '918757307968';
export const WHATSAPP_DISPLAY = '+91 8757307968';
export const CONFIRMATION_WARNING =
  'Booking is NOT CONFIRMED without advance payment. Confirmation is issued only after payment verification.';

export const ROOM_CATEGORIES: RoomCategory[] = [
  {
    id: 'rm-1',
    code: 'RM-1',
    name: 'NON-AC ROOM',
    fullTitle: 'RM-1. NON-AC ROOM',
    climate: 'Non-AC',
    categoryGroup: 'non-ac',
    capacityLabel: '2 Guests',
    minGuests: 1,
    maxGuests: 2,
    pricePerNight: 1800,
    priceDisplay: '₹1,800',
    taxApplicable: false,
    imageSrc: '/src/assets/images/room_non_ac_1796783299188.jpg',
    galleryFrames: [
      {
        src: '/src/assets/images/room_non_ac_1796783299188.jpg',
        label: 'Full Room View',
        objectPositionClass: 'object-center',
        scaleClass: 'scale-100',
      },
      {
        src: '/src/assets/images/room_non_ac_1796783299188.jpg',
        label: 'Bed & Linens',
        objectPositionClass: 'object-[75%_65%]',
        scaleClass: 'scale-[1.35]',
      },
      {
        src: '/src/assets/images/room_non_ac_1796783299188.jpg',
        label: 'Window & Seating',
        objectPositionClass: 'object-[15%_55%]',
        scaleClass: 'scale-[1.35]',
      },
    ],
  },
  {
    id: 'rm-2',
    code: 'RM-2',
    name: 'AC DELUXE ROOM',
    fullTitle: 'RM-2. AC DELUXE ROOM',
    climate: 'AC',
    categoryGroup: 'ac',
    capacityLabel: '1–2 Guests',
    minGuests: 1,
    maxGuests: 2,
    pricePerNight: 2500,
    priceDisplay: '₹2,500',
    taxApplicable: false,
    imageSrc: '/src/assets/images/room_ac_deluxe_1796783296205.jpg',
    galleryFrames: [
      {
        src: '/src/assets/images/room_ac_deluxe_1796783296205.jpg',
        label: 'Full Room View',
        objectPositionClass: 'object-center',
        scaleClass: 'scale-100',
      },
      {
        src: '/src/assets/images/room_ac_deluxe_1796783296205.jpg',
        label: 'Bedside & Air Conditioning',
        objectPositionClass: 'object-[32%_48%]',
        scaleClass: 'scale-[1.35]',
      },
      {
        src: '/src/assets/images/room_ac_deluxe_1796783296205.jpg',
        label: 'Daylight Corner',
        objectPositionClass: 'object-[85%_55%]',
        scaleClass: 'scale-[1.35]',
      },
    ],
  },
  {
    id: 'rm-3',
    code: 'RM-3',
    name: 'AC DOUBLE ROOM',
    fullTitle: 'RM-3. AC DOUBLE ROOM',
    climate: 'AC',
    categoryGroup: 'ac',
    capacityLabel: '2–3 Guests',
    minGuests: 2,
    maxGuests: 3,
    pricePerNight: 3200,
    priceDisplay: '₹3,200',
    taxApplicable: false,
    imageSrc: '/src/assets/images/room_ac_double_1796783265440.jpg',
    galleryFrames: [
      {
        src: '/src/assets/images/room_ac_double_1796783265440.jpg',
        label: 'Full Room View',
        objectPositionClass: 'object-center',
        scaleClass: 'scale-100',
      },
      {
        src: '/src/assets/images/room_ac_double_1796783265440.jpg',
        label: 'Double Bed & AC',
        objectPositionClass: 'object-[35%_55%]',
        scaleClass: 'scale-[1.35]',
      },
      {
        src: '/src/assets/images/room_ac_double_1796783265440.jpg',
        label: 'Window Alcove',
        objectPositionClass: 'object-[88%_58%]',
        scaleClass: 'scale-[1.35]',
      },
    ],
  },
  {
    id: 'rm-4',
    code: 'RM-4',
    name: 'AC FAMILY ROOM',
    fullTitle: 'RM-4. AC FAMILY ROOM',
    climate: 'AC',
    categoryGroup: 'ac',
    bedDetail: '2 Comfortable Beds',
    capacityLabel: '2–5 Guests',
    minGuests: 2,
    maxGuests: 5,
    pricePerNight: 5500,
    priceDisplay: '₹5,500',
    taxApplicable: false,
    imageSrc: '/src/assets/images/room_ac_family_1796783265897.jpg',
    galleryFrames: [
      {
        src: '/src/assets/images/room_ac_family_1796783265897.jpg',
        label: 'Full Family Room',
        objectPositionClass: 'object-center',
        scaleClass: 'scale-100',
      },
      {
        src: '/src/assets/images/room_ac_family_1796783265897.jpg',
        label: '2 Comfortable Beds',
        objectPositionClass: 'object-[62%_60%]',
        scaleClass: 'scale-[1.35]',
      },
      {
        src: '/src/assets/images/room_ac_family_1796783265897.jpg',
        label: 'Balcony & Seating',
        objectPositionClass: 'object-[22%_52%]',
        scaleClass: 'scale-[1.35]',
      },
    ],
  },
  {
    id: 'rm-5',
    code: 'RM-5',
    name: 'AC SUITE ROOM',
    fullTitle: 'RM-5. AC SUITE ROOM',
    climate: 'AC',
    categoryGroup: 'suites',
    bedDetail: '2 King-Size Beds',
    capacityLabel: '3–6 Guests',
    minGuests: 3,
    maxGuests: 6,
    pricePerNight: 7000,
    priceDisplay: '₹7,000 + Tax',
    taxApplicable: true,
    imageSrc: '/src/assets/images/room_ac_suite_1796783267425.jpg',
    galleryFrames: [
      {
        src: '/src/assets/images/room_ac_suite_1796783267425.jpg',
        label: 'Full Suite Overview',
        objectPositionClass: 'object-center',
        scaleClass: 'scale-100',
      },
      {
        src: '/src/assets/images/room_ac_suite_1796783267425.jpg',
        label: '2 King-Size Beds',
        objectPositionClass: 'object-[32%_62%]',
        scaleClass: 'scale-[1.35]',
      },
      {
        src: '/src/assets/images/room_ac_suite_1796783267425.jpg',
        label: 'Suite Lounge Area',
        objectPositionClass: 'object-[85%_55%]',
        scaleClass: 'scale-[1.35]',
      },
    ],
  },
  {
    id: 'rm-6',
    code: 'RM-6',
    name: 'AC SUITE LOFT ROOM',
    fullTitle: 'RM-6. AC SUITE LOFT ROOM',
    climate: 'AC',
    categoryGroup: 'suites',
    bedDetail: '4 King-Size Beds',
    capacityLabel: '4–8 Guests',
    minGuests: 4,
    maxGuests: 8,
    pricePerNight: 11500,
    priceDisplay: '₹11,500 + Tax',
    taxApplicable: true,
    imageSrc: '/src/assets/images/room_ac_suite_loft_1796783269179.jpg',
    galleryFrames: [
      {
        src: '/src/assets/images/room_ac_suite_loft_1796783269179.jpg',
        label: 'Full Loft Suite',
        objectPositionClass: 'object-center',
        scaleClass: 'scale-100',
      },
      {
        src: '/src/assets/images/room_ac_suite_loft_1796783269179.jpg',
        label: 'Lower Level Beds',
        objectPositionClass: 'object-[42%_75%]',
        scaleClass: 'scale-[1.35]',
      },
      {
        src: '/src/assets/images/room_ac_suite_loft_1796783269179.jpg',
        label: 'Upper Loft & Lounge',
        objectPositionClass: 'object-[70%_35%]',
        scaleClass: 'scale-[1.35]',
      },
    ],
  },
];

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
