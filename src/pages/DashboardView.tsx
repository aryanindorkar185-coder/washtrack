import {
  ArrowRight,
  CalendarClock,
  ChevronRight,
  Heart,
  PackageSearch,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BagGarmentItem,
  BagStatus,
  BroadcastAlert,
  CampusConfig,
  ChatMessage,
  ConcernStatus,
  ConcernTicket,
  LaundryBag,
  LostFoundPost,
  NavTab,
  ShopDaySchedule,
  ShopDayStatus,
  ShopHoursConfig,
  SlotBookingRecord,
  TimeSlot,
  UserRole,
} from '../types/laundry';
import { Card } from '../components/ui/Card';
import { BrandDrumSvg } from '../components/ui/CampusIcons';
import { StaffAdminView } from './StaffAdminView';

interface DashboardViewProps {
  role: UserRole;
  bags: LaundryBag[];
  slots: TimeSlot[];
  concerns: ConcernTicket[];
  lostFoundPosts: LostFoundPost[];
  messages: ChatMessage[];
  broadcastAlert: BroadcastAlert | null;
  shopSchedule: ShopDaySchedule[];
  shopHours: ShopHoursConfig;
  campusConfig: CampusConfig;
  latestBooking?: SlotBookingRecord | null;
  onDismissBroadcast: () => void;
  onNavigate: (tab: NavTab) => void;
  onUpdateBagStatus: (bagId: string, nextStatus: BagStatus) => void;
  onToggleItemReady: (bagId: string, itemId: string) => void;
  onCompleteEmergencyItem: (bagId: string, itemId: string) => void;
  onBroadcastDelay: (payload: {
    targetWing: string;
    reason: string;
    extraDelayHours: number;
  }) => void;
  onUpdateShopDay: (
    dateIso: string,
    status: ShopDayStatus,
    note?: string,
    openTime?: string,
    closeTime?: string
  ) => void;
  onUpdateShopHours: (hours: ShopHoursConfig) => void;
  onUpdateConcernStatus: (
    ticketId: string,
    status: ConcernStatus,
    staffReply?: string
  ) => void;
  onSendStaffReply: (text: string, bagRef?: string) => void;
  onTriggerNeedUrgently?: (bag: LaundryBag, item: BagGarmentItem) => void;
}

function HeroSparkleAccent() {
  return (
    <svg
      viewBox="0 0 36 22"
      fill="none"
      className="w-8 h-5 text-[#149690]"
      aria-hidden="true"
    >
      <path
        d="M5 17L2 8"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M15 14L17 3"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M24 18L33 12"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

const VALUE_PILLARS = [
  { label: 'Fast Service', icon: Zap },
  { label: 'Transparent Tracking', icon: ShieldCheck },
  { label: 'Community Support', icon: Users },
  { label: 'Student First', icon: Heart },
];

export function DashboardView(props: DashboardViewProps) {
  const {
    role,
    bags,
    concerns,
    broadcastAlert,
    shopSchedule,
    shopHours,
    campusConfig,
    latestBooking,
    onDismissBroadcast,
    onNavigate,
  } = props;

  if (role === 'admin') {
    return (
      <StaffAdminView
        bags={bags}
        concerns={concerns}
        messages={props.messages}
        shopSchedule={shopSchedule}
        shopHours={shopHours}
        campusConfig={campusConfig}
        latestBooking={latestBooking}
        onNavigate={onNavigate}
        onUpdateBagStatus={props.onUpdateBagStatus}
        onToggleItemReady={props.onToggleItemReady}
        onCompleteEmergencyItem={props.onCompleteEmergencyItem}
        onBroadcastDelay={props.onBroadcastDelay}
        onUpdateShopDay={props.onUpdateShopDay}
        onUpdateShopHours={props.onUpdateShopHours}
        onUpdateConcernStatus={props.onUpdateConcernStatus}
        onSendStaffReply={props.onSendStaffReply}
      />
    );
  }

  return (
    <div className="space-y-8">
      {/* Dismissible Live Delay Broadcast */}
      <AnimatePresence>
        {broadcastAlert && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
            className="rounded-2xl bg-red-50/90 border border-red-200 shadow-xs p-4 flex items-start justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-red-600 text-white flex items-center justify-center shrink-0">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-red-800">{broadcastAlert.title}</p>
                  <span className="px-2.5 py-0.5 rounded-full bg-white border border-red-200 text-[11px] tabular-data text-red-700">
                    {broadcastAlert.revisedEta}
                  </span>
                </div>
                <p className="text-xs text-[#364E54] mt-1">{broadcastAlert.reason}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onDismissBroadcast}
              aria-label="Dismiss alert"
              className="p-1.5 rounded-full text-[#364E54] hover:bg-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section: Left Copy + Right Soft-Focus Laundry Basket Visual */}
      <section className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="lg:col-span-6 space-y-5"
        >
          <div className="space-y-2">
            <HeroSparkleAccent />
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0F2327] tracking-tight leading-[1.15]">
              Your Campus Laundry,
              <br />
              Simplified.
            </h1>
          </div>

          <p className="text-sm sm:text-base text-[#364E54] leading-relaxed max-w-xl">
            WASHTRACK makes hostel laundry easier, faster and more transparent. Book slots,
            track your items, request express wash and recover lost clothes — all in one place.
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              type="button"
              onClick={() => onNavigate('book-slot')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0A6E6C] hover:bg-[#149690] text-white text-sm font-bold shadow-sm cursor-pointer transition-colors"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08, ease: 'easeOut' }}
          className="lg:col-span-6"
        >
          <div className="relative rounded-[24px] overflow-hidden border border-[#D7ECEA] shadow-[0_18px_42px_-16px_rgba(10,110,108,0.22)] bg-[#EBF8F7] aspect-[16/10]">
            <img
              src="/images/hero-basket.jpg"
              alt="Neatly folded teal and white towels in a natural laundry basket inside a sunlit laundry room"
              className="w-full h-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A6E6C]/10 via-transparent to-transparent" />
          </div>
        </motion.div>
      </section>

      {/* "What is WASHTRACK?" + 4 Value Pillars Strip */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.14 }}
      >
        <Card className="p-6 sm:p-7 bg-white/95 border-[#D7ECEA]">
          <div className="grid lg:grid-cols-12 gap-6 items-center">
            {/* Left Info */}
            <div className="lg:col-span-7 flex flex-col sm:flex-row items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#EBF8F7] border border-[#D7ECEA] text-[#0A6E6C] flex items-center justify-center shrink-0">
                <BrandDrumSvg className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-lg font-extrabold text-[#0F2327]">
                  What is WASHTRACK?
                </h2>
                <p className="text-xs sm:text-sm text-[#364E54] leading-relaxed">
                  A digital hostel laundry platform unifying online slot bookings, real-time
                  garment-level tracking, emergency express requests, and community-based Lost
                  &amp; Found recovery.
                </p>
              </div>
            </div>

            {/* Right 4 Value Pillars */}
            <div className="lg:col-span-5 lg:border-l lg:border-[#D7ECEA] lg:pl-6 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3.5">
              {VALUE_PILLARS.map(({ label, icon: Icon }) => (
                <div key={label} className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#EBF8F7] border border-[#D7ECEA] text-[#149690] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold text-[#0F2327] leading-tight">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </motion.section>

      {/* "Our Services" 3-Card Row */}
      <section id="our-services" className="space-y-5 pt-1">
        <div className="flex items-center gap-4">
          <div className="h-px bg-[#D7ECEA] flex-1" />
          <h2 className="text-lg sm:text-xl font-extrabold text-[#0F2327] tracking-tight text-center">
            Our Services
          </h2>
          <div className="h-px bg-[#D7ECEA] flex-1" />
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {/* Card 1: Bag & Item Tracker */}
          <Card
            interactive
            onClick={() => onNavigate('bag-tracker')}
            className="p-6 flex flex-col justify-between gap-6 bg-[#EBF8F7]! border-[#D7ECEA]"
          >
            <div className="space-y-3.5">
              <div className="w-11 h-11 rounded-2xl bg-white border border-[#D7ECEA] text-[#149690] flex items-center justify-center shadow-2xs">
                <PackageSearch className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#0F2327]">
                  Bag &amp; Item Tracker
                </h3>
                <p className="text-xs sm:text-sm text-[#364E54] mt-1 leading-relaxed">
                  Track every piece of clothing in your laundry bag.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#149690] text-white text-xs font-bold shadow-xs">
                <span>Track My Bag</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
              <ChevronRight className="w-4 h-4 text-[#657E83]" />
            </div>
          </Card>

          {/* Card 2: Pickup Slots & Alerts */}
          <Card
            interactive
            onClick={() => onNavigate('book-slot')}
            className="p-6 flex flex-col justify-between gap-6 bg-[#EBF8F7]! border-[#D7ECEA]"
          >
            <div className="space-y-3.5">
              <div className="w-11 h-11 rounded-2xl bg-white border border-[#D7ECEA] text-[#149690] flex items-center justify-center shadow-2xs">
                <CalendarClock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#0F2327]">
                  Pickup Slots &amp; Alerts
                </h3>
                <p className="text-xs sm:text-sm text-[#364E54] mt-1 leading-relaxed">
                  {latestBooking
                    ? `Confirmed: ${latestBooking.dateLabel} · ${latestBooking.window}`
                    : 'Choose a convenient pickup slot and get notified.'}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#149690] text-white text-xs font-bold shadow-xs">
                <span>Book a Slot</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
              <ChevronRight className="w-4 h-4 text-[#657E83]" />
            </div>
          </Card>

          {/* Card 3: Express & Emergency Wash */}
          <Card
            interactive
            onClick={() => onNavigate('express-wash')}
            className="p-6 flex flex-col justify-between gap-6 bg-[#EBF8F7]! border-[#D7ECEA]"
          >
            <div className="space-y-3.5">
              <div className="w-11 h-11 rounded-2xl bg-white border border-[#D7ECEA] text-[#149690] flex items-center justify-center shadow-2xs">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#0F2327]">
                  Express &amp; Emergency Wash
                </h3>
                <p className="text-xs sm:text-sm text-[#364E54] mt-1 leading-relaxed">
                  Need your clothes urgently?
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#149690] text-white text-xs font-bold shadow-xs">
                <span>Request Express Wash</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
              <ChevronRight className="w-4 h-4 text-[#657E83]" />
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
