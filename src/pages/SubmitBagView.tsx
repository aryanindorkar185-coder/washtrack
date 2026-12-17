import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Minus,
  Plus,
  Sparkles,
  Tag,
  Trash2,
  Zap,
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  BagGarmentItem,
  CampusConfig,
  CareTag,
  CustomGarmentEntry,
  GarmentCounts,
  LaundryBag,
  NavTab,
  UserRole,
  WashMode,
} from '../types/laundry';
import { Card } from '../components/ui/Card';
import { GarmentSquircleIcon } from '../components/ui/CampusIcons';

interface SubmitBagViewProps {
  role: UserRole;
  campusConfig: CampusConfig;
  existingBags: LaundryBag[];
  onAddBag: (bag: LaundryBag) => void;
  onNavigate: (tab: NavTab) => void;
}

const STANDARD_ITEMS: { key: keyof GarmentCounts; label: string }[] = [
  { key: 'tshirts', label: 'T-Shirts' },
  { key: 'shirts', label: 'Shirts' },
  { key: 'pantsJeans', label: 'Pants / Jeans' },
  { key: 'shortsTrackpants', label: 'Shorts / Trackpants' },
  { key: 'towels', label: 'Towels' },
  { key: 'bedsheets', label: 'Bedsheets' },
  { key: 'undergarmentsSocks', label: 'Undergarments / Socks' },
  { key: 'ethnicFormals', label: 'Ethnic / Formals' },
];

const CARE_PREFERENCES: CareTag[] = [
  'Separate Whites',
  'Cold Wash',
  'No Iron / Fold Only',
];

const WASH_MODES: { mode: WashMode; note: string }[] = [
  { mode: 'Wash + Steam Iron', note: 'Pressed & hung' },
  { mode: 'Regular Wash', note: 'Standard spin & fold' },
  { mode: 'Delicate / Bedsheets', note: 'Low-heat gentle cycle' },
];

const DROP_SLOTS = ['Today · 5–6 PM', 'Today · 7–8 PM', 'Tomorrow · 8–9 AM'];

export function SubmitBagView({
  role,
  campusConfig,
  existingBags,
  onAddBag,
  onNavigate,
}: SubmitBagViewProps) {
  const nextBagNum = useMemo(() => {
    const nums = existingBags
      .map((b) => parseInt(b.id.replace(/\D/g, ''), 10))
      .filter((n) => !Number.isNaN(n));
    const maxNum = nums.length > 0 ? Math.max(...nums) : 106;
    return `B-${maxNum + 1}`;
  }, [existingBags]);

  const [studentName, setStudentName] = useState(campusConfig.studentName);
  const [roomNo, setRoomNo] = useState(campusConfig.roomNo);
  const [bagNumber, setBagNumber] = useState(nextBagNum);

  const [counts, setCounts] = useState<GarmentCounts>({
    tshirts: 3,
    shirts: 2,
    pantsJeans: 2,
    shortsTrackpants: 1,
    towels: 1,
    bedsheets: 1,
    undergarmentsSocks: 2,
    ethnicFormals: 0,
  });

  const [customItems, setCustomItems] = useState<CustomGarmentEntry[]>([]);
  const [customInput, setCustomInput] = useState('');

  const [careTags, setCareTags] = useState<CareTag[]>(['Separate Whites']);
  const [urgentExpress, setUrgentExpress] = useState(false);
  const [urgentNote, setUrgentNote] = useState('');
  const [washMode, setWashMode] = useState<WashMode>('Wash + Steam Iron');
  const [slotLabel, setSlotLabel] = useState(DROP_SLOTS[0]);
  const [submittedBag, setSubmittedBag] = useState<LaundryBag | null>(null);

  const totalCount =
    Object.values(counts).reduce((sum, val) => sum + val, 0) +
    customItems.reduce((sum, item) => sum + item.qty, 0);

  const estimatedReady = useMemo(() => {
    if (urgentExpress) return 'Today, 07:30 PM (Express ~3.5 hrs)';
    if (counts.bedsheets > 0 || washMode === 'Delicate / Bedsheets') {
      return 'Tomorrow, 12:30 PM';
    }
    return 'Tomorrow, 09:00 AM';
  }, [urgentExpress, counts.bedsheets, washMode]);

  const updateStandardCount = (key: keyof GarmentCounts, delta: number) => {
    setCounts((prev) => ({
      ...prev,
      [key]: Math.max(0, Math.min(25, prev[key] + delta)),
    }));
  };

  const handleAddCustomItem = () => {
    const trimmed = customInput.trim();
    if (!trimmed) return;
    setCustomItems((prev) => [
      ...prev,
      { id: `custom-${Date.now()}`, name: trimmed, qty: 1 },
    ]);
    setCustomInput('');
  };

  const updateCustomQty = (id: string, delta: number) => {
    setCustomItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, qty: Math.max(0, item.qty + delta) } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const toggleCareTag = (tag: CareTag) => {
    setCareTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (totalCount === 0) return;

    const cleanBagId = bagNumber.trim().toUpperCase() || nextBagNum;
    const pin = String(Math.floor(1000 + Math.random() * 9000));

    const bagItems: BagGarmentItem[] = [
      ...STANDARD_ITEMS.filter((item) => counts[item.key] > 0).map((item, idx) => ({
        id: `itm-${Date.now()}-${item.key}`,
        name: item.label,
        qty: counts[item.key],
        reconciledQty: 0,
        tagCode: `TAG-${cleanBagId.replace(/\D/g, '')}${String.fromCharCode(65 + idx)}`,
        stage: 'Pending' as const,
      })),
      ...customItems.map((item, idx) => ({
        id: `itm-${Date.now()}-${item.id}`,
        name: item.name,
        qty: item.qty,
        reconciledQty: 0,
        tagCode: `TAG-${cleanBagId.replace(/\D/g, '')}X${idx + 1}`,
        stage: 'Pending' as const,
      })),
    ];

    const finalTags: CareTag[] = urgentExpress
      ? [...careTags, 'Express Priority']
      : careTags;

    const newBag: LaundryBag = {
      id: cleanBagId,
      studentName: studentName.trim() || campusConfig.studentName,
      rollNo: campusConfig.rollNo,
      hostel: campusConfig.hostelName,
      wing: campusConfig.hostelWing,
      roomNo: roomNo.trim().toUpperCase() || campusConfig.roomNo,
      itemCount: totalCount,
      items: bagItems,
      careTags: finalTags,
      urgentExpress,
      urgentNote: urgentExpress ? urgentNote.trim() || undefined : undefined,
      washMode,
      status: 'Received',
      slotLabel,
      submittedAt: '17 Dec, Just now',
      expectedReadyAt: estimatedReady,
      etaLabel: urgentExpress ? 'Priority Express Queue' : `Est. ${estimatedReady}`,
      pickupPin: pin,
      counterLabel: 'Counter 02',
    };

    onAddBag(newBag);
    setSubmittedBag(newBag);
  };

  if (submittedBag) {
    return (
      <Card className="p-8 sm:p-10 text-center max-w-lg mx-auto">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-16 h-16 cw-pebble bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto"
        >
          <CheckCircle2 className="w-8 h-8" />
        </motion.div>

        <h2 className="text-xl font-bold text-[#112428] mt-4">
          Bag #{submittedBag.id} Submitted
        </h2>
        <p className="text-sm text-[#3B5257] mt-1">
          Live on both Student &amp; Laundry Staff dashboards.
        </p>

        <div className="mt-6 p-4 rounded-2xl cw-card-subtle space-y-1.5">
          <div className="text-3xl tabular-data text-[#117C7B]">#{submittedBag.id}</div>
          <div className="text-xs tabular-data text-[#112428]">
            {submittedBag.itemCount} items · Room {submittedBag.roomNo}
          </div>
          <div className="text-xs text-[#3B5257]">
            Estimated Ready:{' '}
            <strong className="text-[#112428]">{submittedBag.expectedReadyAt}</strong>
          </div>
        </div>

        <div className="mt-7 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSubmittedBag(null);
              setBagNumber(nextBagNum);
            }}
            className="px-4 py-2.5 rounded-full cw-card-subtle text-xs font-semibold text-[#112428] cursor-pointer"
          >
            Submit Another
          </button>
          <button
            type="button"
            onClick={() => onNavigate('bag-tracker')}
            className="px-5 py-2.5 text-xs cw-btn-primary cursor-pointer"
          >
            Open My Bag Tracker
          </button>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="px-4 py-2 rounded-full cw-card flex items-center gap-2.5">
          <span className="text-xs font-medium text-[#3B5257]">Total Clothes</span>
          <span className="text-lg tabular-data text-[#117C7B]">{totalCount} items</span>
        </div>
        <span className="text-xs font-semibold text-[#117C7B] bg-[#E3F5F3] px-3.5 py-1.5 rounded-full border border-[#D5ECEA]">
          {role === 'admin' ? 'Walk-in Counter Drop' : 'Digital Laundry Bag Slip'}
        </span>
      </div>

      <Card className="p-5 grid sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#3B5257] mb-1.5">
            Student Name
          </label>
          <input
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl cw-input text-sm"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#3B5257] mb-1.5">
            Hostel Room / Cell
          </label>
          <input
            type="text"
            value={roomNo}
            onChange={(e) => setRoomNo(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl cw-input text-sm tabular-data"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#3B5257] mb-1.5">
            Bag Number
          </label>
          <input
            type="text"
            value={bagNumber}
            onChange={(e) => setBagNumber(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl cw-input text-sm tabular-data"
            required
          />
        </div>
      </Card>

      <div className="grid lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-3 p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#112428]">Clothes Breakdown</h2>
            <span className="text-xs text-[#5F7A80]">Tap + / − to update counts</span>
          </div>

          <div className="divide-y divide-[#D5ECEA]/70">
            {STANDARD_ITEMS.map(({ key, label }) => (
              <div
                key={key}
                className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <GarmentSquircleIcon name={label} />
                  <span className="text-sm font-medium text-[#112428] truncate">{label}</span>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateStandardCount(key, -1)}
                    aria-label={`Decrease ${label}`}
                    className="w-8 h-8 rounded-full cw-card-subtle flex items-center justify-center text-[#112428] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>

                  <span className="w-7 text-center text-base tabular-data text-[#112428]">
                    {counts[key]}
                  </span>

                  <button
                    type="button"
                    onClick={() => updateStandardCount(key, 1)}
                    aria-label={`Increase ${label}`}
                    className="w-8 h-8 rounded-full bg-[#E3F5F3] border border-[#D5ECEA] flex items-center justify-center text-[#117C7B] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}

            {customItems.map((item) => (
              <div
                key={item.id}
                className="py-3 flex items-center justify-between gap-4 bg-[#F4FBFB] -mx-2 px-2 rounded-2xl"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <GarmentSquircleIcon name={item.name} />
                  <div className="min-w-0">
                    <span className="text-sm font-medium text-[#112428] truncate block">
                      {item.name}
                    </span>
                    <span className="text-[10px] font-semibold text-[#117C7B]">Custom Item</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateCustomQty(item.id, -1)}
                    className="w-8 h-8 rounded-full cw-card-subtle flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-7 text-center text-base tabular-data">{item.qty}</span>
                  <button
                    type="button"
                    onClick={() => updateCustomQty(item.id, 1)}
                    className="w-8 h-8 rounded-full bg-[#E3F5F3] border border-[#D5ECEA] text-[#117C7B] flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateCustomQty(item.id, -item.qty)}
                    aria-label={`Remove ${item.name}`}
                    className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#D5ECEA]">
            <label className="block text-xs font-semibold text-[#3B5257] mb-2">
              Add Custom Item (e.g. Blazer, Lab Coat, Blanket)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomItem();
                  }
                }}
                placeholder="Type item name..."
                className="flex-1 px-3.5 py-2.5 rounded-full cw-input text-sm"
              />
              <button
                type="button"
                onClick={handleAddCustomItem}
                className="px-4 py-2.5 text-xs cw-btn-primary cursor-pointer shrink-0"
              >
                + Add
              </button>
            </div>
          </div>
        </Card>

        <div className="lg:col-span-2 space-y-5">
          <Card className="p-5 sm:p-6 space-y-3.5">
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#117C7B]" />
              <h2 className="text-sm font-bold text-[#112428]">Care Preferences</h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {CARE_PREFERENCES.map((tag) => {
                const active = careTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleCareTag(tag)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#E3F5F3] text-[#117C7B] border-[#D5ECEA]'
                        : 'cw-card-subtle text-[#3B5257]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[#D5ECEA] space-y-2.5">
              <button
                type="button"
                onClick={() => setUrgentExpress((prev) => !prev)}
                className={`w-full p-3.5 rounded-2xl border text-left transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                  urgentExpress
                    ? 'bg-orange-50 border-orange-200'
                    : 'cw-card-subtle'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Zap
                    className={`w-4 h-4 ${
                      urgentExpress ? 'text-orange-600' : 'text-[#5F7A80]'
                    }`}
                  />
                  <div>
                    <p className="text-xs font-bold text-[#112428]">
                      Urgent / Express Priority
                    </p>
                    <p className="text-[11px] text-[#3B5257]">
                      Same-evening turnaround request
                    </p>
                  </div>
                </div>
                <span
                  className={`w-10 h-5.5 rounded-full p-0.5 transition-colors flex items-center ${
                    urgentExpress ? 'bg-orange-500 justify-end' : 'bg-slate-300 justify-start'
                  }`}
                >
                  <span className="w-4.5 h-4.5 rounded-full bg-white shadow-xs" />
                </span>
              </button>

              {urgentExpress && (
                <input
                  type="text"
                  value={urgentNote}
                  onChange={(e) => setUrgentNote(e.target.value)}
                  placeholder="e.g. Need 1 white shirt for tomorrow's presentation"
                  className="w-full px-3.5 py-2.5 rounded-xl cw-input text-xs"
                />
              )}
            </div>
          </Card>

          <Card className="p-5 sm:p-6 space-y-4">
            <div>
              <h2 className="text-sm font-bold text-[#112428] mb-2.5">Wash Cycle</h2>
              <div className="grid gap-2">
                {WASH_MODES.map((item) => (
                  <button
                    key={item.mode}
                    type="button"
                    onClick={() => setWashMode(item.mode)}
                    className={`p-3 rounded-2xl border text-left transition-colors cursor-pointer ${
                      washMode === item.mode
                        ? 'border-[#179C96] bg-[#E3F5F3]/70'
                        : 'cw-card-subtle'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#112428]">{item.mode}</p>
                    <p className="text-[11px] text-[#3B5257]">{item.note}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-sm font-bold text-[#112428] mb-2">Pickup Slot</h2>
              <div className="flex flex-wrap gap-1.5">
                {DROP_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSlotLabel(slot)}
                    className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                      slotLabel === slot
                        ? 'border-[#D5ECEA] bg-[#E3F5F3] text-[#117C7B]'
                        : 'cw-card-subtle text-[#3B5257]'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl cw-card-subtle flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-[#3B5257]">
                <Clock className="w-4 h-4 text-[#117C7B] shrink-0" />
                <span>Est. Ready:</span>
              </div>
              <span className="text-xs font-bold text-[#112428] text-right">
                {estimatedReady}
              </span>
            </div>

            <button
              type="submit"
              disabled={totalCount === 0}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm cw-btn-primary disabled:opacity-45 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Submit Bag #{bagNumber} ({totalCount} items)</span>
            </button>
          </Card>
        </div>
      </div>
    </form>
  );
}
