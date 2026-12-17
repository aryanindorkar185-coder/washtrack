import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Megaphone,
  MessageCircle,
  Search,
  Send,
  Sparkles,
  Store,
  Zap,
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  BagStatus,
  CampusConfig,
  ChatMessage,
  ConcernStatus,
  ConcernTicket,
  LaundryBag,
  NavTab,
  ShopDaySchedule,
  ShopDayStatus,
  ShopHoursConfig,
  SlotBookingRecord,
} from '../types/laundry';
import { Card } from '../components/ui/Card';
import { BagStatusBadge, ConcernStatusBadge } from '../components/ui/StatusBadge';

interface StaffAdminViewProps {
  bags: LaundryBag[];
  concerns: ConcernTicket[];
  messages: ChatMessage[];
  shopSchedule: ShopDaySchedule[];
  shopHours: ShopHoursConfig;
  campusConfig: CampusConfig;
  latestBooking?: SlotBookingRecord | null;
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
}

function getNextStatus(status: BagStatus): BagStatus {
  switch (status) {
    case 'Received':
      return 'Washing';
    case 'Washing':
      return 'Drying';
    case 'Drying':
      return 'Ironing & Folding';
    case 'Ironing & Folding':
    case 'Delayed':
      return 'Ready for Pickup';
    default:
      return 'Ready for Pickup';
  }
}

const BROADCAST_REASONS = [
  'Power Cut',
  'Water Issue',
  'Rain Delay',
  'Machine Maintenance',
];

export function StaffAdminView({
  bags,
  concerns,
  messages,
  shopSchedule,
  shopHours,
  campusConfig,
  latestBooking,
  onNavigate,
  onUpdateBagStatus,
  onToggleItemReady,
  onCompleteEmergencyItem,
  onBroadcastDelay,
  onUpdateShopDay,
  onUpdateShopHours,
  onUpdateConcernStatus,
  onSendStaffReply,
}: StaffAdminViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | BagStatus>('All');

  const [targetWing, setTargetWing] = useState('All Wings');
  const [delayReason, setDelayReason] = useState(BROADCAST_REASONS[2]);
  const [delayHours, setDelayHours] = useState(1.5);

  const [selectedDateIso, setSelectedDateIso] = useState(shopSchedule[0]?.dateIso ?? '');
  const [holidayNote, setHolidayNote] = useState('Diwali Break');
  const [msgReply, setMsgReply] = useState('');

  const activeBagsToday = bags.filter((b) => b.status !== 'Ready for Pickup').length;
  const totalClothesInQueue = bags
    .filter((b) => b.status !== 'Ready for Pickup')
    .reduce((sum, b) => sum + b.itemCount, 0);
  const readyCount = bags.filter((b) => b.status === 'Ready for Pickup').length;
  const delayedCount = bags.filter((b) => b.status === 'Delayed').length;
  const openConcernsCount = concerns.filter((c) => c.status !== 'Resolved').length;

  const filteredAndSortedBags = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bags
      .filter((b) => {
        const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
        const matchesQuery =
          !q ||
          b.id.toLowerCase().includes(q) ||
          b.studentName.toLowerCase().includes(q) ||
          b.roomNo.toLowerCase().includes(q);
        return matchesStatus && matchesQuery;
      })
      .sort((a, b) => {
        const aExpress = a.items.some((i) => i.expressPaid) ? 1 : 0;
        const bExpress = b.items.some((i) => i.expressPaid) ? 1 : 0;
        if (aExpress !== bExpress) return bExpress - aExpress;
        const aEarly = a.items.some((i) => i.earlyPickupRequested) ? 1 : 0;
        const bEarly = b.items.some((i) => i.earlyPickupRequested) ? 1 : 0;
        return bEarly - aEarly;
      });
  }, [bags, searchQuery, statusFilter]);

  const upcomingSlotBags = bags.filter(
    (b) =>
      b.slotLabel.includes('5–6 PM') ||
      b.slotLabel.includes('7–8 PM') ||
      (latestBooking && b.slotLabel.includes(latestBooking.window))
  );

  const selectedShopDay =
    shopSchedule.find((d) => d.dateIso === selectedDateIso) ?? shopSchedule[0];

  const recentMessages = messages.slice(-4);
  const openConcerns = concerns.filter((c) => c.status !== 'Resolved');

  const handleBroadcastSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onBroadcastDelay({
      targetWing,
      reason: delayReason,
      extraDelayHours: delayHours,
    });
  };

  const handleStaffChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgReply.trim()) return;
    const latestStudentMsg = [...messages].reverse().find((m) => m.sender === 'student');
    onSendStaffReply(msgReply.trim(), latestStudentMsg?.bagRef);
    setMsgReply('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#E3F5F3] border border-[#D5ECEA] text-xs font-bold text-[#117C7B]">
            Laundry Floor Operations · {campusConfig.hostelName}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#112428] tracking-tight mt-2">
            Staff Admin Desk
          </h1>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('lost-found')}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm cw-btn-primary cursor-pointer self-start sm:self-auto"
        >
          Open Lost &amp; Found Desk →
        </button>
      </div>

      {/* 1. 5-Card KPI Overview Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="cw-card p-4">
          <p className="text-[11px] font-semibold text-[#3B5257]">Active Bags Today</p>
          <p className="text-2xl tabular-data text-[#112428] mt-1">{activeBagsToday}</p>
        </div>
        <div className="cw-card p-4">
          <p className="text-[11px] font-semibold text-[#3B5257]">Clothes in Queue</p>
          <p className="text-2xl tabular-data text-[#117C7B] mt-1">{totalClothesInQueue}</p>
        </div>
        <div className="cw-card p-4">
          <p className="text-[11px] font-semibold text-[#3B5257]">Ready for Pickup</p>
          <p className="text-2xl tabular-data text-emerald-600 mt-1">{readyCount}</p>
        </div>
        <div className="cw-card p-4">
          <p className="text-[11px] font-semibold text-[#3B5257]">Delayed Bags</p>
          <p className="text-2xl tabular-data text-red-600 mt-1">{delayedCount}</p>
        </div>
        <div className="cw-card p-4 col-span-2 sm:col-span-1">
          <p className="text-[11px] font-semibold text-[#3B5257]">Open Concerns</p>
          <p className="text-2xl tabular-data text-orange-600 mt-1">{openConcernsCount}</p>
        </div>
      </div>

      {/* 2. Broadcast Delay Alert + Manage Shop Timings */}
      <div className="grid lg:grid-cols-2 gap-5">
        <Card className="p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 cw-pebble bg-red-50 border border-red-200 text-red-600 flex items-center justify-center shrink-0">
              <Megaphone className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#112428]">Broadcast Delay Alert</h2>
              <p className="text-[11px] text-[#3B5257]">
                Push instant banner + notification to students
              </p>
            </div>
          </div>

          <form onSubmit={handleBroadcastSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-[#3B5257] mb-1">
                  Target Wing
                </label>
                <select
                  value={targetWing}
                  onChange={(e) => setTargetWing(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl cw-input text-xs"
                >
                  <option value="All Wings">All Wings</option>
                  <option value="Wing A">Wing A</option>
                  <option value="Wing B">Wing B</option>
                  <option value="Wing C">Wing C</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#3B5257] mb-1">
                  Extra Delay
                </label>
                <select
                  value={delayHours}
                  onChange={(e) => setDelayHours(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl cw-input text-xs tabular-data"
                >
                  <option value={1}>+1 hr</option>
                  <option value={1.5}>+1.5 hrs</option>
                  <option value={2}>+2 hrs</option>
                  <option value={3}>+3 hrs</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {BROADCAST_REASONS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setDelayReason(r)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                    delayReason === r
                      ? 'bg-red-600 text-white border-red-600'
                      : 'cw-card-subtle text-[#3B5257]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
            >
              Push Live Delay Alert ({targetWing})
            </button>
          </form>
        </Card>

        <Card className="p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 cw-pebble bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#112428]">
                Manage Shop Timings &amp; Holidays
              </h2>
              <p className="text-[11px] text-[#3B5257]">
                Reflects live on Top Bar &amp; Book Slot Calendar
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-[#3B5257] mb-1">
                Opens At
              </label>
              <input
                type="text"
                value={shopHours.defaultOpenTime}
                onChange={(e) =>
                  onUpdateShopHours({ ...shopHours, defaultOpenTime: e.target.value })
                }
                className="w-full px-3 py-1.5 rounded-xl cw-input text-xs tabular-data"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#3B5257] mb-1">
                Closes At
              </label>
              <input
                type="text"
                value={shopHours.defaultCloseTime}
                onChange={(e) =>
                  onUpdateShopHours({ ...shopHours, defaultCloseTime: e.target.value })
                }
                className="w-full px-3 py-1.5 rounded-xl cw-input text-xs tabular-data"
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {shopSchedule.map((day) => {
              const selected = day.dateIso === selectedShopDay?.dateIso;
              return (
                <button
                  key={day.dateIso}
                  type="button"
                  onClick={() => setSelectedDateIso(day.dateIso)}
                  className={`px-2.5 py-2 rounded-xl border text-center min-w-[62px] cursor-pointer transition-colors ${
                    selected
                      ? 'border-[#179C96] bg-[#179C96] text-white'
                      : day.status === 'Closed'
                      ? 'border-red-200 bg-red-50 text-red-700'
                      : day.status === 'Modified'
                      ? 'border-amber-200 bg-amber-50 text-amber-700'
                      : 'cw-card-subtle text-[#112428]'
                  }`}
                >
                  <span className="block text-[10px] font-medium">{day.dayShort}</span>
                  <span className="block text-[11px] tabular-data">{day.dateNum}</span>
                </button>
              );
            })}
          </div>

          {selectedShopDay && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <input
                type="text"
                value={holidayNote}
                onChange={(e) => setHolidayNote(e.target.value)}
                placeholder="Reason (e.g. Diwali Break)"
                className="flex-1 min-w-[140px] px-3.5 py-2 rounded-full cw-input text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  onUpdateShopDay(
                    selectedShopDay.dateIso,
                    'Open',
                    'Regular Hostel Hours',
                    shopHours.defaultOpenTime,
                    shopHours.defaultCloseTime
                  )
                }
                className="px-3 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold cursor-pointer"
              >
                Open
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateShopDay(
                    selectedShopDay.dateIso,
                    'Modified',
                    holidayNote || 'Extended Hours',
                    shopHours.defaultOpenTime,
                    '10:00 PM'
                  )
                }
                className="px-3 py-2 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold cursor-pointer"
              >
                Modified
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateShopDay(
                    selectedShopDay.dateIso,
                    'Closed',
                    holidayNote || 'Staff Maintenance',
                    '—',
                    '—'
                  )
                }
                className="px-3 py-2 rounded-full bg-red-600 text-white text-xs font-semibold cursor-pointer"
              >
                Closed
              </button>
            </div>
          )}
        </Card>
      </div>

      {/* 3. Bag Management Queue */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#112428]">Bag Management Queue</h2>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#5F7A80] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Bag #, Name, Room..."
              className="w-full pl-9 pr-3.5 py-2 rounded-full cw-input text-xs"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {(
            [
              'All',
              'Received',
              'Washing',
              'Drying',
              'Ironing & Folding',
              'Ready for Pickup',
              'Delayed',
            ] as const
          ).map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#179C96] text-white border-[#179C96]'
                    : 'bg-white text-[#3B5257] border-[#D5ECEA] hover:border-[#1AA69F]/50'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>

        <div className="grid gap-3.5">
          {filteredAndSortedBags.map((bag) => {
            const hasExpressPaid = bag.items.some((i) => i.expressPaid);
            const hasEarlyPickup = bag.items.some((i) => i.earlyPickupRequested);

            return (
              <Card
                key={bag.id}
                className={`p-4 sm:p-5 space-y-4 ${
                  hasExpressPaid ? 'border-red-300 ring-1 ring-red-200' : ''
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {hasExpressPaid && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-bold tracking-wide">
                          <Zap className="w-3 h-3" />
                          ₹10 EXPRESS
                        </span>
                      )}
                      {hasEarlyPickup && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[11px] font-bold">
                          EARLY PICKUP
                        </span>
                      )}
                      <span className="text-base tabular-data text-[#112428]">#{bag.id}</span>
                      <span className="px-2.5 py-0.5 rounded-full cw-card-subtle text-xs tabular-data">
                        Room {bag.roomNo}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full cw-card-subtle text-xs tabular-data text-[#3B5257]">
                        {bag.itemCount} items
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full cw-card-subtle text-xs tabular-data text-[#5F7A80]">
                        PIN {bag.pickupPin}
                      </span>
                      <BagStatusBadge status={bag.status} />
                    </div>
                    <p className="text-xs text-[#3B5257]">
                      {bag.studentName} · {bag.washMode} · {bag.slotLabel}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {bag.status !== 'Ready for Pickup' && (
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        type="button"
                        onClick={() => onUpdateBagStatus(bag.id, getNextStatus(bag.status))}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs cw-btn-primary cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Mark {getNextStatus(bag.status)}</span>
                      </motion.button>
                    )}

                    {bag.status !== 'Delayed' && bag.status !== 'Ready for Pickup' && (
                      <button
                        type="button"
                        onClick={() => onUpdateBagStatus(bag.id, 'Delayed')}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-semibold cursor-pointer"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Delay</span>
                      </button>
                    )}

                    {bag.status === 'Ready for Pickup' && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 px-2">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Rack Ready</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#D5ECEA] grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {bag.items.map((item) => {
                    const isReady = item.stage === 'Ready';
                    const isEmergency = item.expressPaid || item.earlyPickupRequested;

                    return (
                      <div
                        key={item.id}
                        className={`px-3 py-2 rounded-2xl border flex items-center justify-between gap-2 text-xs ${
                          item.expressPaid
                            ? 'bg-red-50 border-red-200'
                            : item.earlyPickupRequested
                            ? 'bg-emerald-50 border-emerald-200'
                            : 'cw-card-subtle'
                        }`}
                      >
                        <label className="flex items-center gap-2 min-w-0 cursor-pointer flex-1">
                          <button
                            type="button"
                            onClick={() => onToggleItemReady(bag.id, item.id)}
                            aria-label={`Toggle ${item.name} completed`}
                            className={`w-4.5 h-4.5 rounded-full border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                              isReady
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'bg-white border-slate-300'
                            }`}
                          >
                            {isReady && <Check className="w-3 h-3" />}
                          </button>
                          <span
                            className={`truncate ${
                              isReady ? 'line-through text-slate-400' : 'text-[#112428] font-semibold'
                            }`}
                          >
                            {item.name} (×{item.qty})
                          </span>
                        </label>

                        {isEmergency && !isReady ? (
                          <button
                            type="button"
                            onClick={() => onCompleteEmergencyItem(bag.id, item.id)}
                            className="px-2.5 py-0.5 text-[10px] cw-btn-primary shrink-0 cursor-pointer"
                          >
                            Accept &amp; Ready
                          </button>
                        ) : (
                          <span
                            className={`text-[10px] font-semibold shrink-0 ${
                              item.stage === 'Pending' ? 'text-[#5F7A80]' : 'text-emerald-700'
                            }`}
                          >
                            {item.stage === 'Pending' ? 'Unwashed' : item.stage}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* 4. Upcoming Slots + Concerns & Messages Inbox */}
      <div className="grid lg:grid-cols-2 gap-5">
        <Card className="p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-[#117C7B]" />
              <h2 className="text-sm font-bold text-[#112428]">
                Upcoming Pickup Slots Queue
              </h2>
            </div>
            <span className="text-xs tabular-data text-[#5F7A80]">
              Next 1–2 hrs ({upcomingSlotBags.length})
            </span>
          </div>

          <div className="space-y-2.5">
            {upcomingSlotBags.map((bag) => (
              <div
                key={bag.id}
                className="p-3 rounded-2xl cw-card-subtle flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs tabular-data text-[#112428]">#{bag.id}</span>
                    <span className="text-xs text-[#3B5257]">{bag.studentName}</span>
                    <span className="text-[11px] tabular-data text-[#5F7A80]">
                      {bag.roomNo}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#3B5257] mt-0.5 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#117C7B]" />
                    {bag.slotLabel}
                  </p>
                </div>
                <BagStatusBadge status={bag.status} />
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-[#117C7B]" />
              <h2 className="text-sm font-bold text-[#112428]">
                Concerns &amp; Ping Bhaiya Inbox
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('support')}
              className="text-xs font-semibold text-[#117C7B] hover:underline cursor-pointer"
            >
              Open Support →
            </button>
          </div>

          <div className="space-y-2">
            {openConcerns.slice(0, 2).map((ticket) => (
              <div key={ticket.id} className="p-3 rounded-2xl cw-card-subtle space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs tabular-data text-[#112428]">{ticket.id}</span>
                    <span className="text-xs tabular-data text-[#5F7A80]">
                      #{ticket.bagId}
                    </span>
                    {ticket.priorityTag && (
                      <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold">
                        {ticket.priorityTag}
                      </span>
                    )}
                  </div>
                  <ConcernStatusBadge status={ticket.status} />
                </div>
                <p className="text-xs text-[#3B5257] line-clamp-2">{ticket.description}</p>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateConcernStatus(
                      ticket.id,
                      'Resolved',
                      'Checked and resolved by Ramesh Bhaiya.'
                    )
                  }
                  className="px-3.5 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-semibold cursor-pointer"
                >
                  Mark Resolved
                </button>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[#D5ECEA] space-y-2.5">
            <div className="space-y-1.5 max-h-32 overflow-y-auto">
              {recentMessages.map((msg) => (
                <div key={msg.id} className="text-xs flex items-start justify-between gap-2">
                  <p className="text-[#3B5257]">
                    <strong className="text-[#112428]">{msg.senderName}:</strong>{' '}
                    {msg.bagRef && (
                      <span className="tabular-data text-[#117C7B]">[#{msg.bagRef}] </span>
                    )}
                    {msg.text}
                  </p>
                  <span className="text-[10px] text-[#5F7A80] shrink-0">
                    {msg.timestamp}
                  </span>
                </div>
              ))}
            </div>

            <form onSubmit={handleStaffChatSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={msgReply}
                onChange={(e) => setMsgReply(e.target.value)}
                placeholder="Quick reply to student..."
                className="flex-1 px-3.5 py-2 rounded-full cw-input text-xs"
              />
              <button
                type="submit"
                disabled={!msgReply.trim()}
                className="px-4 py-2 text-xs cw-btn-primary disabled:opacity-45 cursor-pointer inline-flex items-center gap-1"
              >
                <Send className="w-3 h-3" />
                Reply
              </button>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
}
