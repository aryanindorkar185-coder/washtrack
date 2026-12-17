import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarCheck2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Minus,
  Plus,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  NavTab,
  ShopDaySchedule,
  ShopHoursConfig,
  SlotBookingRecord,
  TimeSlot,
  UserRole,
} from '../types/laundry';
import { Card } from '../components/ui/Card';

interface BookSlotViewProps {
  role: UserRole;
  slots: TimeSlot[];
  shopSchedule: ShopDaySchedule[];
  shopHours: ShopHoursConfig;
  latestBooking: SlotBookingRecord | null;
  onConfirmBooking: (payload: {
    dateIso: string;
    dateLabel: string;
    window: string;
    bagId?: string;
  }) => void;
  onAdjustCapacity: (slotId: string, delta: number) => void;
  onNavigate: (tab: NavTab) => void;
}

const TIME_SLOTS = [
  '8:00 – 10:00 AM',
  '10:00 – 12:00 PM',
  '12:00 – 2:00 PM',
  '2:00 – 4:00 PM',
  '4:00 – 6:00 PM',
  '6:00 – 8:00 PM',
];

const WEEKDAYS_SUN_SAT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function formatIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function BookSlotView({
  role,
  slots,
  shopSchedule,
  shopHours,
  latestBooking,
  onConfirmBooking,
  onAdjustCapacity,
  onNavigate,
}: BookSlotViewProps) {
  // Week offset starting from the week containing Dec 17, 2026 (Sun Dec 13 – Sat Dec 19)
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDateIso, setSelectedDateIso] = useState('2026-12-17');
  const [selectedSlotWindow, setSelectedSlotWindow] = useState('10:00 – 12:00 PM');
  const [bagIdInput, setBagIdInput] = useState('');
  const [showCalendarPanel, setShowCalendarPanel] = useState(false);

  const weekDays = useMemo(() => {
    const baseSunday = new Date(2026, 11, 13 + weekOffset * 7);
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(
        baseSunday.getFullYear(),
        baseSunday.getMonth(),
        baseSunday.getDate() + i
      );
      const dateIso = formatIso(date);
      const scheduleMatch = shopSchedule.find((d) => d.dateIso === dateIso);
      const defaultClosed = date.getDay() === 0 && !scheduleMatch;
      return {
        dateIso,
        dayShort: WEEKDAYS_SUN_SAT[date.getDay()],
        dayNumber: date.getDate(),
        monthName: MONTH_NAMES[date.getMonth()],
        year: date.getFullYear(),
        schedule: scheduleMatch,
        isClosed: scheduleMatch?.status === 'Closed' || defaultClosed,
        isModified: scheduleMatch?.status === 'Modified',
      };
    });
  }, [weekOffset, shopSchedule]);

  const headerMonthLabel = useMemo(() => {
    const mid = weekDays[3] ?? weekDays[0];
    return `${mid.monthName} ${mid.year}`;
  }, [weekDays]);

  const activeDayMeta = useMemo(() => {
    const inWeek = weekDays.find((d) => d.dateIso === selectedDateIso);
    if (inWeek) return inWeek;
    const parsed = new Date(`${selectedDateIso}T00:00:00`);
    const scheduleMatch = shopSchedule.find((d) => d.dateIso === selectedDateIso);
    return {
      dateIso: selectedDateIso,
      dayShort: WEEKDAYS_SUN_SAT[parsed.getDay()] ?? 'Thu',
      dayNumber: parsed.getDate() || 17,
      monthName: MONTH_NAMES[parsed.getMonth()] ?? 'Dec',
      year: parsed.getFullYear() || 2026,
      schedule: scheduleMatch,
      isClosed: scheduleMatch?.status === 'Closed' || parsed.getDay() === 0,
      isModified: scheduleMatch?.status === 'Modified',
    };
  }, [weekDays, selectedDateIso, shopSchedule]);

  const selectedDateLabel = `${activeDayMeta.dayShort}, ${activeDayMeta.dayNumber} ${activeDayMeta.monthName}`;

  const handleConfirmSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeDayMeta.isClosed) return;

    const cleanedBag = bagIdInput.trim().toUpperCase().replace(/^#/, '');
    onConfirmBooking({
      dateIso: activeDayMeta.dateIso,
      dateLabel: selectedDateLabel,
      window: selectedSlotWindow,
      bagId: cleanedBag || undefined,
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={() => onNavigate('dashboard')}
            aria-label="Back to dashboard"
            className="mt-0.5 w-9 h-9 rounded-full bg-[#F7FCFC] border border-[#C7E8E4] text-[#0F2327] hover:text-[#0B7270] hover:border-[#149690] flex items-center justify-center shrink-0 cursor-pointer shadow-xs transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </motion.button>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F2327] tracking-tight">
              Book a Laundry Slot
            </h1>
            <p className="text-xs sm:text-sm text-[#678085] font-medium mt-0.5">
              Choose your preferred pickup time and manage your laundry schedule.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowCalendarPanel((prev) => !prev)}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-semibold transition-colors cursor-pointer self-start sm:self-auto ${
            showCalendarPanel
              ? 'bg-[#149690] text-white border-[#149690]'
              : 'bg-[#F7FCFC] text-[#0F2327] border-[#C7E8E4] hover:border-[#149690]'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>7-Day Calendar</span>
        </button>
      </div>

      {/* Expandable 7-Day Operating Hours Drawer */}
      <AnimatePresence>
        {showCalendarPanel && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
          >
            <Card className="p-5 bg-[#F7FCFC] border-[#C7E8E4] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0F2327]">
                  Hostel Laundry 7-Day Operating Timings
                </span>
                <span className="text-[11px] font-semibold text-[#0B7270] bg-[#E2F5F3] border border-[#C7E8E4] px-3 py-1 rounded-full">
                  Standard: {shopHours.defaultOpenTime} – {shopHours.defaultCloseTime}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                {shopSchedule.map((day) => (
                  <button
                    key={day.dateIso}
                    type="button"
                    onClick={() => setSelectedDateIso(day.dateIso)}
                    className={`p-2.5 rounded-2xl border text-left transition-colors cursor-pointer ${
                      day.status === 'Closed'
                        ? 'bg-red-50 border-red-200 text-red-700'
                        : day.status === 'Modified'
                        ? 'bg-amber-50 border-amber-200 text-amber-800'
                        : 'bg-white border-[#C7E8E4] text-[#0F2327] hover:border-[#149690]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span>{day.dayShort}</span>
                      <span className="tabular-data">{day.dateNum}</span>
                    </div>
                    <p className="text-[10px] font-semibold mt-1 truncate">
                      {day.status === 'Closed'
                        ? day.note || 'Closed'
                        : `${day.openTime} – ${day.closeTime}`}
                    </p>
                  </button>
                ))}
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main 2-Column Booking Card Layout */}
      <Card className="p-6 sm:p-8 bg-white/95 border-[#C7E8E4]">
        <form onSubmit={handleConfirmSubmit} className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left Column — Select Date */}
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F2327]">Select Date</h2>

              {/* Month Switcher Header */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F7FCFC] border border-[#C7E8E4]">
                <button
                  type="button"
                  onClick={() => setWeekOffset((prev) => prev - 1)}
                  aria-label="Previous week"
                  className="w-6 h-6 rounded-full hover:bg-[#E2F5F3] text-[#678085] hover:text-[#0F2327] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-bold text-[#0F2327] px-1 tabular-data">
                  {headerMonthLabel}
                </span>
                <button
                  type="button"
                  onClick={() => setWeekOffset((prev) => prev + 1)}
                  aria-label="Next week"
                  className="w-6 h-6 rounded-full hover:bg-[#E2F5F3] text-[#678085] hover:text-[#0F2327] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Clean 7-Day Horizontal Strip (Sun -> Sat) */}
            <div className="p-3 rounded-2xl bg-[#F7FCFC] border border-[#C7E8E4]">
              <div className="grid grid-cols-7 gap-1">
                {weekDays.map((day) => {
                  const isSelected = day.dateIso === selectedDateIso;

                  return (
                    <button
                      key={day.dateIso}
                      type="button"
                      onClick={() => setSelectedDateIso(day.dateIso)}
                      className="flex flex-col items-center py-1.5 gap-1.5 cursor-pointer group"
                    >
                      <span
                        className={`text-[11px] font-semibold ${
                          isSelected ? 'text-[#0B7270]' : 'text-[#678085]'
                        }`}
                      >
                        {day.dayShort}
                      </span>

                      <span className="relative w-9 h-9 rounded-full flex items-center justify-center">
                        {isSelected && (
                          <motion.span
                            layoutId="bookSlotSelectedDate"
                            transition={{ type: 'spring', stiffness: 340, damping: 24 }}
                            className="absolute inset-0 rounded-full bg-[#149690] shadow-xs"
                          />
                        )}
                        <span
                          className={`relative z-10 text-xs tabular-data transition-colors ${
                            isSelected
                              ? 'text-white font-bold'
                              : day.isClosed
                              ? 'text-red-500 font-semibold group-hover:bg-red-50 w-9 h-9 rounded-full flex items-center justify-center'
                              : 'text-[#0F2327] font-semibold group-hover:bg-[#E2F5F3] w-9 h-9 rounded-full flex items-center justify-center'
                          }`}
                        >
                          {day.dayNumber}
                        </span>
                      </span>

                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          day.isClosed
                            ? 'bg-red-400'
                            : day.isModified
                            ? 'bg-amber-400'
                            : 'bg-emerald-400/70'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Date Details Pill */}
            <div className="px-4 py-3 rounded-2xl bg-[#F7FCFC] border border-[#C7E8E4] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-[#678085]">
                <Clock className="w-3.5 h-3.5 text-[#0B7270]" />
                <span>
                  {activeDayMeta.isClosed
                    ? 'Closed Date'
                    : activeDayMeta.schedule
                    ? `${activeDayMeta.schedule.openTime} – ${activeDayMeta.schedule.closeTime}`
                    : `${shopHours.defaultOpenTime} – ${shopHours.defaultCloseTime}`}
                </span>
              </div>
              <span className="text-xs font-bold text-[#0F2327] tabular-data">
                {selectedDateLabel}
              </span>
            </div>
          </div>

          {/* Right Column — Available Time Slots & Action Bar */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#0F2327]">Available Time Slots</h2>
              <span className="text-xs font-medium text-[#678085]">
                Selected:{' '}
                <strong className="text-[#0B7270] tabular-data">
                  {selectedDateLabel} · {selectedSlotWindow}
                </strong>
              </span>
            </div>

            {activeDayMeta.isClosed && (
              <div className="rounded-2xl bg-red-50 border border-red-200 p-3.5 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <p className="text-xs text-red-800 font-medium">
                  Laundry is closed on {selectedDateLabel} (
                  {activeDayMeta.schedule?.note || 'Weekly Off'}). Please choose another date.
                </p>
              </div>
            )}

            {/* 2 Rows × 3 Columns Grid of Pill-Shaped Time Slot Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {TIME_SLOTS.map((slotWindow) => {
                const isSelected = selectedSlotWindow === slotWindow;

                return (
                  <motion.button
                    key={slotWindow}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                    type="button"
                    disabled={activeDayMeta.isClosed}
                    onClick={() => setSelectedSlotWindow(slotWindow)}
                    className={`relative py-3 px-4 rounded-full border text-xs sm:text-[13px] tabular-data transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                      isSelected
                        ? 'text-white border-[#149690] shadow-sm'
                        : 'bg-[#F7FCFC] text-[#0F2327] border-[#C7E8E4] hover:border-[#149690]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="bookSlotSelectedTime"
                        transition={{ type: 'spring', stiffness: 340, damping: 25 }}
                        className="absolute inset-0 rounded-full bg-[#149690]"
                      />
                    )}
                    <span className="relative z-10">{slotWindow}</span>
                  </motion.button>
                );
              })}
            </div>

            {/* Action Bar: Bag ID (Optional) + Confirm Booking -> */}
            <div className="pt-3 border-t border-[#C7E8E4] flex flex-col sm:flex-row sm:items-end gap-3">
              <div className="flex-1 space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="slot-bag-id"
                    className="text-xs font-semibold text-[#678085]"
                  >
                    Bag ID (Optional)
                  </label>
                  <button
                    type="button"
                    onClick={() => setBagIdInput('B-104')}
                    className="text-[11px] font-semibold text-[#0B7270] hover:underline cursor-pointer"
                  >
                    Use #B-104
                  </button>
                </div>
                <input
                  id="slot-bag-id"
                  type="text"
                  value={bagIdInput}
                  onChange={(e) => setBagIdInput(e.target.value)}
                  placeholder="Enter Bag ID..."
                  className="w-full px-4 py-2.5 rounded-full bg-white border border-[#C7E8E4] text-sm text-[#0F2327] placeholder:text-[#678085]/70 focus:outline-none focus:border-[#149690] focus:ring-2 focus:ring-[#149690]/20 tabular-data"
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                type="submit"
                disabled={activeDayMeta.isClosed}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#0B7270] hover:bg-[#149690] text-white text-xs sm:text-sm font-bold shadow-sm disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors shrink-0"
              >
                <span>Confirm Booking</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </form>
      </Card>

      {/* Live Confirmed Booking Summary */}
      {latestBooking && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-2xl bg-[#F7FCFC] border border-[#C7E8E4] flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#E2F5F3] border border-[#C7E8E4] text-[#0B7270] flex items-center justify-center shrink-0">
              <CalendarCheck2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#0F2327]">
                Confirmed Pickup Slot · {latestBooking.dateLabel} ({latestBooking.window})
              </p>
              <p className="text-[11px] text-[#678085]">
                {latestBooking.bagId
                  ? `Linked to Bag #${latestBooking.bagId} · Booked ${latestBooking.createdAt}`
                  : `Saved for Room pickup · Booked ${latestBooking.createdAt}`}
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
            Active Reservation
          </span>
        </motion.div>
      )}

      {/* Admin Capacity Quick Control (only shown in Staff Admin view) */}
      {role === 'admin' && (
        <Card className="p-5 bg-[#F7FCFC] border-[#C7E8E4] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0F2327]">
              Staff Admin · Slot Load &amp; Capacity Controls
            </h3>
            <span className="text-[11px] text-[#678085]">Adjust max bags per window</span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {slots.slice(0, 6).map((slot) => (
              <div
                key={slot.id}
                className="px-3.5 py-2.5 rounded-2xl bg-white border border-[#C7E8E4] flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#0F2327] truncate">{slot.window}</p>
                  <p className="text-[11px] text-[#678085] tabular-data">
                    {slot.booked} / {slot.capacity} bags
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onAdjustCapacity(slot.id, -5)}
                    className="w-7 h-7 rounded-full bg-[#F7FCFC] border border-[#C7E8E4] flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onAdjustCapacity(slot.id, 5)}
                    className="w-7 h-7 rounded-full bg-[#F7FCFC] border border-[#C7E8E4] flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
