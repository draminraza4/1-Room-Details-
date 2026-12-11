import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  Smartphone,
  X,
} from 'lucide-react';
import {
  CONFIRMATION_WARNING,
  EXTRA_BED_PRICE_PER_NIGHT,
  formatINR,
  ROOM_CATEGORIES,
  WHATSAPP_DISPLAY,
  WHATSAPP_NUMBER,
  type RoomCategory,
} from '../data/rooms';

interface BookingModalProps {
  isOpen: boolean;
  initialRoom: RoomCategory | null;
  onClose: () => void;
}

function getLocalDateString(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatReadableDate(dateStr: string): string {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function BookingModal({ isOpen, initialRoom, onClose }: BookingModalProps) {
  const todayStr = useMemo(() => getLocalDateString(0), []);
  const tomorrowStr = useMemo(() => getLocalDateString(1), []);

  const [selectedRoomId, setSelectedRoomId] = useState<string>(
    initialRoom?.id ?? ROOM_CATEGORIES[0].id
  );
  const [roomCount, setRoomCount] = useState<number>(1);
  const [checkIn, setCheckIn] = useState<string>(todayStr);
  const [checkOut, setCheckOut] = useState<string>(tomorrowStr);
  const [adults, setAdults] = useState<number>(2);
  const [children, setChildren] = useState<number>(0);
  const [extraBeds, setExtraBeds] = useState<number>(0);

  // Ephemeral customer form state (never persisted)
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [sameAsMobile, setSameAsMobile] = useState<boolean>(true);
  const [whatsappInput, setWhatsappInput] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [upiReference, setUpiReference] = useState<string>('');
  const [specialNote, setSpecialNote] = useState<string>('');

  const [formError, setFormError] = useState<string>('');
  const [submittedWhatsAppUrl, setSubmittedWhatsAppUrl] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  const hiddenWaLinkRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const room = initialRoom ?? ROOM_CATEGORIES[0];
    setSelectedRoomId(room.id);
    setRoomCount(1);
    setCheckIn(todayStr);
    setCheckOut(tomorrowStr);
    setAdults(Math.min(room.maxGuests, Math.max(1, room.minGuests)));
    setChildren(0);
    setExtraBeds(0);
    setCustomerName('');
    setCustomerPhone('');
    setSameAsMobile(true);
    setWhatsappInput('');
    setCustomerEmail('');
    setUpiReference('');
    setSpecialNote('');
    setFormError('');
    setSubmittedWhatsAppUrl(null);
    setCopiedSummary(false);
  }, [isOpen, initialRoom, todayStr, tomorrowStr]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const selectedRoom = useMemo(
    () => ROOM_CATEGORIES.find((r) => r.id === selectedRoomId) ?? ROOM_CATEGORIES[0],
    [selectedRoomId]
  );

  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0;
    const inDate = new Date(`${checkIn}T00:00:00`);
    const outDate = new Date(`${checkOut}T00:00:00`);
    const diffMs = outDate.getTime() - inDate.getTime();
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  }, [checkIn, checkOut]);

  const roomSubtotal = selectedRoom.pricePerNight * roomCount * nights;
  const extraBedSubtotal = extraBeds * EXTRA_BED_PRICE_PER_NIGHT * nights;
  const grandTotal = roomSubtotal + extraBedSubtotal;
  const totalGuests = adults + children;
  const effectiveWhatsAppPhone = sameAsMobile ? customerPhone : whatsappInput;

  const whatsappMessage = useMemo(() => {
    const lines = [
      '*BOOKING REQUEST FORM*',
      '--------------------------------',
      `*Room Category:* ${selectedRoom.code} – ${selectedRoom.name}`,
      selectedRoom.bedDetail ? `*Beds:* ${selectedRoom.bedDetail}` : null,
      `*Capacity:* ${selectedRoom.capacityLabel}`,
      `*No. of Rooms:* ${roomCount}`,
      `*Check-In:* ${formatReadableDate(checkIn)}`,
      `*Check-Out:* ${formatReadableDate(checkOut)}`,
      `*Total Nights:* ${nights}`,
      `*Guests:* ${adults} Adult(s)${children > 0 ? `, ${children} Child(ren)` : ''} (Total: ${totalGuests})`,
      `*Extra Bed:* ${extraBeds} (₹1,000 / person / night)`,
      '',
      '*GUEST DETAILS*',
      `Full Name: ${customerName.trim()}`,
      `Mobile Number: ${customerPhone.trim()}`,
      `WhatsApp Number: ${effectiveWhatsAppPhone.trim()}`,
      customerEmail.trim() ? `Email Address: ${customerEmail.trim()}` : null,
      specialNote.trim() ? `Special Requests: ${specialNote.trim()}` : null,
      '',
      '*BOOKING SUMMARY & PRICE BREAKDOWN*',
      `Room Price × Nights × Rooms: ${formatINR(selectedRoom.pricePerNight)} × ${nights} × ${roomCount} = ${formatINR(roomSubtotal)}${selectedRoom.taxApplicable ? ' + Tax' : ''}`,
      `Extra Bed Charges: ${extraBeds} × ₹1,000 × ${nights} = ${formatINR(extraBedSubtotal)}`,
      `*Final Total Payable Amount:* ${formatINR(grandTotal)}${selectedRoom.taxApplicable ? ' + Applicable Tax' : ''}`,
      '',
      '*PAYMENT METHOD*',
      'Method: UPI Payment',
      upiReference.trim()
        ? `UPI Reference / UTR: ${upiReference.trim()}`
        : 'UPI Ref: Official UPI ID / QR requested on WhatsApp',
      '',
      `Warning: ${CONFIRMATION_WARNING}`,
    ].filter(Boolean);

    return lines.join('\n');
  }, [
    selectedRoom,
    roomCount,
    checkIn,
    checkOut,
    nights,
    adults,
    children,
    totalGuests,
    extraBeds,
    customerName,
    customerPhone,
    effectiveWhatsAppPhone,
    customerEmail,
    specialNote,
    roomSubtotal,
    extraBedSubtotal,
    grandTotal,
    upiReference,
  ]);

  if (!isOpen) return null;

  const handleCheckInChange = (val: string) => {
    setCheckIn(val);
    if (val && checkOut && val >= checkOut) {
      const nextDay = new Date(`${val}T00:00:00`);
      nextDay.setDate(nextDay.getDate() + 1);
      const y = nextDay.getFullYear();
      const m = String(nextDay.getMonth() + 1).padStart(2, '0');
      const d = String(nextDay.getDate()).padStart(2, '0');
      setCheckOut(`${y}-${m}-${d}`);
    }
    setFormError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!checkIn || !checkOut || nights <= 0) {
      setFormError('Please select valid check-in and check-out dates (minimum 1 night).');
      return;
    }
    if (!customerName.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    const cleanMobileDigits = customerPhone.replace(/\D/g, '');
    if (cleanMobileDigits.length < 10) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }
    const cleanWaDigits = effectiveWhatsAppPhone.replace(/\D/g, '');
    if (cleanWaDigits.length < 10) {
      setFormError('Please enter a valid 10-digit WhatsApp number.');
      return;
    }

    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;
    setSubmittedWhatsAppUrl(waUrl);

    requestAnimationFrame(() => {
      hiddenWaLinkRef.current?.click();
    });
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      setCopiedSummary(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={onClose}
    >
      {submittedWhatsAppUrl && (
        <a
          ref={hiddenWaLinkRef}
          href={submittedWhatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="sr-only"
        >
          Open WhatsApp
        </a>
      )}

      <div
        className="w-full sm:max-w-xl bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-[#EAE6DF] flex flex-col max-h-[92dvh] sm:max-h-[90dvh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Sheet Drag Handle */}
        <div className="flex justify-center pt-2.5 pb-1 shrink-0">
          <span className="w-10 h-1 rounded-full bg-[#D1D5DB]" aria-hidden="true" />
        </div>

        {/* Sticky Header matching reference screenshot */}
        <div className="px-5 py-3 border-b border-[#F1EFEA] flex items-center justify-between gap-4 shrink-0 bg-white">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs">
              <span className="font-bold text-[#0F524B] tabular-nums">{selectedRoom.code}</span>
              <span className="text-[#9CA3AF]" aria-hidden="true">
                ·
              </span>
              <span className="text-[#6B7280] font-medium">Booking Request Form</span>
            </div>
            <h2
              id="booking-modal-title"
              className="text-lg font-bold text-[#111827] truncate mt-0.5"
            >
              {selectedRoom.code} – {selectedRoom.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking form"
            className="min-w-[40px] min-h-[40px] rounded-xl text-[#6B7280] hover:text-[#111827] hover:bg-[#F3F4F6] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {submittedWhatsAppUrl ? (
          /* Post-Submit WhatsApp Forwarding Screen */
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            <div className="rounded-xl border border-[#0F524B]/30 bg-[#F4F9F8] p-4 flex items-start gap-3">
              <MessageCircle
                className="w-5 h-5 text-[#0F524B] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <h3 className="text-sm font-bold text-[#111827]">
                  Booking Request Ready for WhatsApp
                </h3>
                <p className="text-xs text-[#4B5563] mt-1 leading-relaxed">
                  Your booking details are formatted for WhatsApp{' '}
                  <span className="font-semibold text-[#111827] tabular-nums">
                    {WHATSAPP_DISPLAY}
                  </span>
                  . Complete advance UPI payment verification to receive confirmation.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 flex items-start gap-2.5">
              <AlertTriangle
                className="w-4 h-4 text-amber-700 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p className="text-xs font-semibold text-amber-950 leading-relaxed">
                {CONFIRMATION_WARNING}
              </p>
            </div>

            <div className="rounded-xl border border-[#EAE6DF] bg-[#F9F8F6] p-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold text-[#6B7280]">
                  WhatsApp Booking Summary
                </span>
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F524B] min-h-[32px] px-2.5 rounded-lg bg-white border border-[#EAE6DF] cursor-pointer"
                >
                  {copiedSummary ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="text-xs text-[#111827] whitespace-pre-wrap font-sans leading-relaxed">
                {whatsappMessage}
              </pre>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <a
                href={submittedWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[46px] px-5 py-3 rounded-xl bg-[#0F524B] hover:bg-[#0B3F3A] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>SEND ON WHATSAPP ({WHATSAPP_DISPLAY})</span>
              </a>
              <button
                type="button"
                onClick={() => setSubmittedWhatsAppUrl(null)}
                className="min-h-[46px] px-4 py-3 rounded-xl border border-[#D1D5DB] bg-white hover:bg-[#F9FAFB] text-[#111827] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                Edit Form
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* Room Selector Dropdown matching screenshot */}
              <div>
                <select
                  aria-label="Select room category"
                  value={selectedRoomId}
                  onChange={(e) => setSelectedRoomId(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#D1D5DB] bg-white text-sm font-medium text-[#111827] focus:outline-none focus:border-[#0F524B] focus:ring-2 focus:ring-[#0F524B]/15"
                >
                  {ROOM_CATEGORIES.map((room) => (
                    <option key={room.id} value={room.id}>
                      {room.code} – {room.name} ({room.priceDisplay} / Night)
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-[11px] text-[#6B7280] tabular-nums">
                  Capacity: {selectedRoom.capacityLabel}
                  {selectedRoom.bedDetail ? ` · ${selectedRoom.bedDetail}` : ''} ·{' '}
                  {selectedRoom.climate}
                </p>
              </div>

              {/* Check-in / Check-out & Room/Guest counts */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="checkin-date"
                    className="block text-xs font-medium text-[#374151] mb-1"
                  >
                    Check-In *
                  </label>
                  <input
                    id="checkin-date"
                    type="date"
                    min={todayStr}
                    value={checkIn}
                    onChange={(e) => handleCheckInChange(e.target.value)}
                    required
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#D1D5DB] bg-white text-xs sm:text-sm text-[#111827] tabular-nums focus:outline-none focus:border-[#0F524B] focus:ring-2 focus:ring-[#0F524B]/15"
                  />
                </div>
                <div>
                  <label
                    htmlFor="checkout-date"
                    className="block text-xs font-medium text-[#374151] mb-1"
                  >
                    Check-Out *
                  </label>
                  <input
                    id="checkout-date"
                    type="date"
                    min={checkIn || todayStr}
                    value={checkOut}
                    onChange={(e) => {
                      setCheckOut(e.target.value);
                      setFormError('');
                    }}
                    required
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#D1D5DB] bg-white text-xs sm:text-sm text-[#111827] tabular-nums focus:outline-none focus:border-[#0F524B] focus:ring-2 focus:ring-[#0F524B]/15"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <span className="block text-[11px] font-medium text-[#4B5563] mb-1">
                    Rooms
                  </span>
                  <div className="flex items-center justify-between min-h-[40px] px-1.5 rounded-xl border border-[#E5E7EB] bg-white">
                    <button
                      type="button"
                      onClick={() => setRoomCount((c) => Math.max(1, c - 1))}
                      aria-label="Decrease rooms"
                      className="w-7 h-7 rounded-full border border-[#D1D5DB] hover:bg-[#F3F4F6] flex items-center justify-center text-[#374151] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="text-xs sm:text-sm font-semibold tabular-nums">
                      {roomCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => setRoomCount((c) => Math.min(6, c + 1))}
                      aria-label="Increase rooms"
                      className="w-7 h-7 rounded-full border border-[#D1D5DB] hover:bg-[#F3F4F6] flex items-center justify-center text-[#374151] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div>
                  <span className="block text-[11px] font-medium text-[#4B5563] mb-1">
                    Adults
                  </span>
                  <div className="flex items-center justify-between min-h-[40px] px-1.5 rounded-xl border border-[#E5E7EB] bg-white">
                    <button
                      type="button"
                      onClick={() => setAdults((a) => Math.max(1, a - 1))}
                      aria-label="Decrease adults"
                      className="w-7 h-7 rounded-full border border-[#D1D5DB] hover:bg-[#F3F4F6] flex items-center justify-center text-[#374151] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="text-xs sm:text-sm font-semibold tabular-nums">
                      {adults}
                    </span>
                    <button
                      type="button"
                      onClick={() => setAdults((a) => Math.min(24, a + 1))}
                      aria-label="Increase adults"
                      className="w-7 h-7 rounded-full border border-[#D1D5DB] hover:bg-[#F3F4F6] flex items-center justify-center text-[#374151] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div>
                  <span className="block text-[11px] font-medium text-[#4B5563] mb-1">
                    Children
                  </span>
                  <div className="flex items-center justify-between min-h-[40px] px-1.5 rounded-xl border border-[#E5E7EB] bg-white">
                    <button
                      type="button"
                      onClick={() => setChildren((c) => Math.max(0, c - 1))}
                      aria-label="Decrease children"
                      className="w-7 h-7 rounded-full border border-[#D1D5DB] hover:bg-[#F3F4F6] flex items-center justify-center text-[#374151] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="text-xs sm:text-sm font-semibold tabular-nums">
                      {children}
                    </span>
                    <button
                      type="button"
                      onClick={() => setChildren((c) => Math.min(16, c + 1))}
                      aria-label="Increase children"
                      className="w-7 h-7 rounded-full border border-[#D1D5DB] hover:bg-[#F3F4F6] flex items-center justify-center text-[#374151] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Extra Bed Option (matches reference screenshot Extra Options card layout) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#111827]">
                    Extra Bed (Optional)
                  </span>
                  <span className="text-[11px] text-[#6B7280] tabular-nums">
                    Available for {selectedRoom.code}
                  </span>
                </div>

                <div className="rounded-xl border border-[#E5E7EB] bg-white p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs sm:text-[13px] font-semibold text-[#111827]">
                      Extra Bed{' '}
                      <span className="text-[#0F524B] font-semibold tabular-nums ml-1">
                        +₹1,000 Per Person / Night
                      </span>
                    </p>
                    <p className="text-[11px] text-[#6B7280] mt-0.5 leading-snug">
                      Automatically adds extra bed charges to your final bill
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setExtraBeds((b) => Math.max(0, b - 1))}
                      aria-label="Decrease extra beds"
                      className="w-8 h-8 rounded-full border border-[#D1D5DB] hover:bg-[#F3F4F6] flex items-center justify-center text-[#374151] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="w-4 text-center text-sm font-semibold tabular-nums text-[#111827]">
                      {extraBeds}
                    </span>
                    <button
                      type="button"
                      onClick={() => setExtraBeds((b) => Math.min(12, b + 1))}
                      aria-label="Increase extra beds"
                      className="w-8 h-8 rounded-full border border-[#D1D5DB] hover:bg-[#F3F4F6] flex items-center justify-center text-[#374151] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>

              {/* GUEST DETAILS Section (exact uppercase header & field layout from reference screenshot) */}
              <div className="space-y-3 pt-1">
                <h3 className="text-xs font-bold tracking-wider uppercase text-[#111827]">
                  GUEST DETAILS
                </h3>

                <div>
                  <label
                    htmlFor="customer-name"
                    className="block text-xs font-medium text-[#374151] mb-1"
                  >
                    Full Name <span className="text-[#111827]">*</span>
                  </label>
                  <input
                    id="customer-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      setFormError('');
                    }}
                    placeholder="e.g. Aarav Sharma"
                    required
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#E5E7EB] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#0F524B] focus:ring-2 focus:ring-[#0F524B]/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="customer-phone"
                    className="block text-xs font-medium text-[#374151] mb-1"
                  >
                    Mobile Number <span className="text-[#111827]">*</span>
                  </label>
                  <input
                    id="customer-phone"
                    type="tel"
                    inputMode="tel"
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(e.target.value);
                      setFormError('');
                    }}
                    placeholder="+91 98XXXXXXXX"
                    required
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#E5E7EB] bg-white text-sm text-[#111827] tabular-nums placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#0F524B] focus:ring-2 focus:ring-[#0F524B]/15"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label
                      htmlFor="whatsapp-phone"
                      className="block text-xs font-medium text-[#374151]"
                    >
                      WhatsApp Number <span className="text-[#111827]">*</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#0F524B] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={sameAsMobile}
                        onChange={(e) => setSameAsMobile(e.target.checked)}
                        className="w-3.5 h-3.5 rounded accent-[#0F524B] cursor-pointer"
                      />
                      <span>Same as mobile</span>
                    </label>
                  </div>
                  <input
                    id="whatsapp-phone"
                    type="tel"
                    inputMode="tel"
                    value={sameAsMobile ? customerPhone : whatsappInput}
                    disabled={sameAsMobile}
                    onChange={(e) => {
                      setWhatsappInput(e.target.value);
                      setFormError('');
                    }}
                    placeholder="+91 98XXXXXXXX"
                    required
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#E5E7EB] bg-white disabled:bg-[#F9FAFB] disabled:text-[#6B7280] text-sm text-[#111827] tabular-nums placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#0F524B] focus:ring-2 focus:ring-[#0F524B]/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="customer-email"
                    className="block text-xs font-medium text-[#374151] mb-1"
                  >
                    Email Address (Optional)
                  </label>
                  <input
                    id="customer-email"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#E5E7EB] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#0F524B] focus:ring-2 focus:ring-[#0F524B]/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="special-note"
                    className="block text-xs font-medium text-[#374151] mb-1"
                  >
                    Special Requests (Optional)
                  </label>
                  <textarea
                    id="special-note"
                    rows={2}
                    value={specialNote}
                    onChange={(e) => setSpecialNote(e.target.value)}
                    placeholder="Arrival time or any special note..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] resize-none focus:outline-none focus:border-[#0F524B] focus:ring-2 focus:ring-[#0F524B]/15"
                  />
                </div>
              </div>

              {/* BOOKING SUMMARY & PRICE BREAKDOWN (exact card style from reference screenshot) */}
              <div className="space-y-2.5 pt-1">
                <h3 className="text-xs font-bold tracking-wider uppercase text-[#111827]">
                  BOOKING SUMMARY &amp; PRICE BREAKDOWN
                </h3>

                <div className="rounded-xl bg-[#F9F8F6] border border-[#EAE6DF] p-4 space-y-2 text-xs sm:text-[13px]">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[#6B7280]">Selected Room</span>
                    <span className="font-semibold text-[#111827] text-right">
                      {selectedRoom.code} – {selectedRoom.name}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[#6B7280]">Room Price × Nights × Rooms</span>
                    <span className="font-semibold text-[#111827] tabular-nums whitespace-nowrap">
                      {formatINR(selectedRoom.pricePerNight)} × {nights} × {roomCount} ={' '}
                      {formatINR(roomSubtotal)}
                      {selectedRoom.taxApplicable ? ' + Tax' : ''}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[#6B7280]">
                      Extra Bed ({extraBeds} × ₹1,000 × {nights} night{nights !== 1 ? 's' : ''})
                    </span>
                    <span className="font-semibold text-[#111827] tabular-nums whitespace-nowrap">
                      {formatINR(extraBedSubtotal)}
                    </span>
                  </div>

                  <div className="border-t border-[#E5E2DA] pt-2.5 mt-1 flex items-baseline justify-between gap-3">
                    <span className="font-bold text-[#111827] text-sm">
                      Final Total Payable Amount
                    </span>
                    <span className="text-base sm:text-lg font-bold text-[#0F524B] tabular-nums whitespace-nowrap">
                      {formatINR(grandTotal)}
                      {selectedRoom.taxApplicable ? ' + Tax' : ''}
                    </span>
                  </div>
                </div>
              </div>

              {/* PAYMENT METHOD (exact bordered teal card from reference screenshot) */}
              <div className="space-y-2.5 pt-1">
                <h3 className="text-xs font-bold tracking-wider uppercase text-[#111827]">
                  PAYMENT METHOD
                </h3>

                <div className="rounded-xl border-2 border-[#0F524B] bg-[#F4F9F8] p-3.5 space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    <span
                      className="mt-0.5 w-4 h-4 rounded-full border-2 border-[#0F524B] flex items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      <span className="w-2 h-2 rounded-full bg-[#0F524B]" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-sm font-bold text-[#111827]">
                        <Smartphone className="w-4 h-4 text-[#0F524B]" aria-hidden="true" />
                        <span>UPI Payment</span>
                      </div>
                      <p className="text-xs text-[#4B5563] mt-1 leading-relaxed">
                        No automatic payment is collected here. After submitting your request, we
                        will check room availability and share our official UPI ID or QR code on
                        WhatsApp ({WHATSAPP_DISPLAY}).
                      </p>
                    </div>
                  </div>

                  <input
                    type="text"
                    aria-label="UPI Transaction or UTR Reference (Optional)"
                    value={upiReference}
                    onChange={(e) => setUpiReference(e.target.value)}
                    placeholder="UPI Transaction / UTR ID (Optional if already paid)"
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#D1D5DB] bg-white text-xs text-[#111827] tabular-nums placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#0F524B]"
                  />
                </div>

                {/* Mandatory Advance Payment Warning */}
                <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 flex items-start gap-2">
                  <AlertTriangle
                    className="w-4 h-4 text-amber-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="text-xs font-semibold text-amber-950 leading-snug">
                    {CONFIRMATION_WARNING}
                  </p>
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5"
                  >
                    {formError}
                  </p>
                )}
              </div>
            </div>

            {/* Sticky Bottom Footer matching reference screenshot */}
            <div className="px-5 py-3 border-t border-[#EAE6DF] bg-white flex items-center justify-between gap-4 shrink-0">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#6B7280]">Total Payable</p>
                <p className="text-base sm:text-lg font-bold text-[#111827] tabular-nums truncate">
                  {formatINR(grandTotal)}
                  {selectedRoom.taxApplicable ? ' + Tax' : ''}
                </p>
              </div>

              <button
                type="submit"
                className="min-h-[44px] px-4 sm:px-5 py-2.5 rounded-xl bg-[#0F524B] hover:bg-[#0B3F3A] active:scale-[0.98] text-white text-xs sm:text-[13px] font-semibold tracking-wide whitespace-nowrap shrink-0 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F524B] focus-visible:ring-offset-2"
              >
                SUBMIT BOOKING REQUEST
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
