import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Clock,
  KeyRound,
  Lock,
  MapPin,
  Plus,
  QrCode,
  Shirt,
  ShoppingBag,
  Tag,
  X,
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  BagStatus,
  CampusConfig,
  ConcernTicket,
  LaundryBag,
  NavTab,
  PastOrderRecord,
  UserRole,
} from '../types/laundry';
import { Card } from '../components/ui/Card';
import { BagStatusBadge, ItemStageBadge } from '../components/ui/StatusBadge';
import {
  AnimatedStageIcon,
  GarmentSquircleIcon,
  PickupQrSvg,
} from '../components/ui/CampusIcons';
import { WrongBagModal } from '../components/modals/StudentRecoveryModals';
import { SubmitBagView } from './SubmitBagView';

interface BagTrackerViewProps {
  role: UserRole;
  bags: LaundryBag[];
  pastOrders: PastOrderRecord[];
  concerns: ConcernTicket[];
  campusConfig: CampusConfig;
  onAddBag: (bag: LaundryBag) => void;
  onCycleItemStage: (bagId: string, itemId: string) => void;
  onConfirmWrongBag: (bag: LaundryBag) => void;
  onNavigate: (tab: NavTab) => void;
}

const PROGRESS_STEPS: BagStatus[] = [
  'Received',
  'Washing',
  'Drying',
  'Ironing & Folding',
  'Ready for Pickup',
];

function getStepIndex(status: BagStatus): number {
  if (status === 'Delayed') return 2;
  const idx = PROGRESS_STEPS.indexOf(status);
  return idx === -1 ? 0 : idx;
}

export function BagTrackerView({
  role,
  bags,
  pastOrders,
  concerns,
  campusConfig,
  onAddBag,
  onCycleItemStage,
  onConfirmWrongBag,
  onNavigate,
}: BagTrackerViewProps) {
  const studentBags = bags.filter(
    (b) => b.roomNo.toLowerCase() === campusConfig.roomNo.toLowerCase()
  );
  const [selectedBagId, setSelectedBagId] = useState(
    studentBags[0]?.id ?? campusConfig.assignedBagId
  );
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [wrongBagTarget, setWrongBagTarget] = useState<LaundryBag | null>(null);

  const activeBag =
    studentBags.find((b) => b.id === selectedBagId) ?? studentBags[0] ?? null;
  const activeStep = activeBag ? getStepIndex(activeBag.status) : 0;
  const isReadyForPickup = activeBag?.status === 'Ready for Pickup';
  const progressRatio = (activeStep / (PROGRESS_STEPS.length - 1)) * 100;

  const totalIntakeCount =
    activeBag?.items.reduce((sum, i) => sum + i.qty, 0) ?? 0;
  const totalReconciledCount =
    activeBag?.items.reduce(
      (sum, i) => sum + (i.stage === 'Ready' ? i.qty : i.reconciledQty ?? 0),
      0
    ) ?? 0;

  const activeSwapTicket = activeBag
    ? concerns.find(
        (c) => c.bagId === activeBag.id && c.priorityTag === 'WRONG BAG SWAP'
      )
    : undefined;

  return (
    <div className="space-y-6">
      {/* Page Header & "+ Submit New Bag" Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={() => (showSubmitForm ? setShowSubmitForm(false) : onNavigate('dashboard'))}
            aria-label={showSubmitForm ? 'Back to bag tracker' : 'Back to dashboard'}
            className="mt-0.5 w-9 h-9 rounded-full bg-[#F7FCFC] border border-[#C7E8E4] text-[#0F2327] hover:text-[#0D736E] hover:border-[#149690] flex items-center justify-center shrink-0 cursor-pointer shadow-xs transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </motion.button>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F2327] tracking-tight">
              My Bag Tracker
            </h1>
            <p className="text-xs sm:text-sm text-[#678085] font-medium mt-0.5">
              Track every garment, from laundry intake to final pickup.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowSubmitForm((prev) => !prev)}
          className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-[#149690] hover:bg-[#0D736E] text-white text-xs sm:text-sm font-bold shadow-sm cursor-pointer self-start sm:self-auto transition-colors"
        >
          {showSubmitForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showSubmitForm ? 'Back to Tracker' : 'Submit New Bag'}</span>
        </button>
      </div>

      {showSubmitForm ? (
        <SubmitBagView
          role={role}
          campusConfig={campusConfig}
          existingBags={bags}
          onAddBag={(bag) => {
            onAddBag(bag);
            setSelectedBagId(bag.id);
            setShowSubmitForm(false);
          }}
          onNavigate={onNavigate}
        />
      ) : (
        <>
          {activeBag ? (
            <Card className="p-5 sm:p-7 space-y-6 group bg-white/95 border-[#C7E8E4]">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                <div className="flex items-start gap-4">
                  <div className="hidden sm:flex w-13 h-13 rounded-2xl bg-[#E2F5F3] border border-[#C7E8E4] text-[#0D736E] items-center justify-center shrink-0">
                    <ShoppingBag className="w-6 h-6" />
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xl sm:text-2xl font-extrabold tabular-data text-[#0F2327]">
                        Bag #{activeBag.id}
                      </span>
                      <BagStatusBadge status={activeBag.status} />
                      <span className="px-3 py-1 rounded-full bg-[#F7FCFC] border border-[#C7E8E4] text-xs tabular-data text-[#0F2327]">
                        {activeBag.itemCount} items
                      </span>
                    </div>

                    {studentBags.length > 1 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-medium text-[#678085] mr-1">
                          Your bags:
                        </span>
                        {studentBags.map((b) => {
                          const isSelected = b.id === activeBag.id;
                          return (
                            <button
                              key={b.id}
                              type="button"
                              onClick={() => setSelectedBagId(b.id)}
                              className={`px-3 py-1 rounded-full text-xs tabular-data border transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-[#149690] text-white border-[#149690] shadow-xs'
                                  : 'bg-[#F7FCFC] text-[#678085] border-[#C7E8E4] hover:border-[#149690] hover:text-[#0F2327]'
                              }`}
                            >
                              #{b.id} · {b.status === 'Ready for Pickup' ? 'Ready' : b.status}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#678085]">
                      <span>
                        Submitted:{' '}
                        <strong className="text-[#0F2327]">{activeBag.submittedAt}</strong>
                      </span>
                      <span>
                        Expected Ready:{' '}
                        <strong className="text-[#0F2327]">{activeBag.expectedReadyAt}</strong>
                      </span>
                      <span className="font-medium text-[#3B5257]">{activeBag.washMode}</span>
                    </div>

                    {activeBag.careTags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <Tag className="w-3.5 h-3.5 text-[#678085] mr-0.5" />
                        {activeBag.careTags.map((tag) => (
                          <span
                            key={tag}
                            className={`px-3 py-0.5 rounded-full text-[11px] font-semibold border ${
                              tag === 'Express Priority'
                                ? 'bg-orange-50 text-orange-700 border-orange-200'
                                : 'bg-[#F7FCFC] border-[#C7E8E4] text-[#3B5257]'
                            }`}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* 4-Digit Pickup Verification PIN + QR Badge + Wrong Bag Trigger */}
                <div className="space-y-2 shrink-0">
                  <div
                    className={`rounded-2xl px-4 py-3 border transition-all flex items-center gap-3.5 ${
                      isReadyForPickup
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800 shadow-xs'
                        : 'bg-[#F7FCFC] border-[#C7E8E4] text-[#678085]'
                    }`}
                  >
                    <PickupQrSvg
                      seed={`${activeBag.id}-${activeBag.pickupPin}`}
                      unlocked={isReadyForPickup}
                      className="w-12 h-12 shrink-0"
                    />

                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider">
                        {isReadyForPickup ? (
                          <KeyRound className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Lock className="w-3.5 h-3.5" />
                        )}
                        <span>Pickup PIN &amp; QR</span>
                      </div>

                      <div className="mt-1 flex items-baseline gap-3">
                        <span
                          className={`text-2xl tabular-data tracking-[0.18em] ${
                            isReadyForPickup ? 'text-emerald-700' : 'text-slate-300'
                          }`}
                        >
                          {isReadyForPickup ? activeBag.pickupPin : '••••'}
                        </span>
                        <span className="text-[11px] font-medium inline-flex items-center gap-1">
                          <QrCode className="w-3 h-3" />
                          {isReadyForPickup
                            ? activeBag.counterLabel ?? 'Counter 02'
                            : 'Unlocks when Ready'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setWrongBagTarget(activeBag)}
                    className="w-full text-right text-[11px] font-semibold text-[#678085] hover:text-red-600 underline cursor-pointer"
                  >
                    {activeSwapTicket
                      ? `Swap Status: ${activeSwapTicket.swapStage} →`
                      : 'Received the wrong bag?'}
                  </button>
                </div>
              </div>

              {/* 5-Stage Horizontal Progress Stepper */}
              <div className="pt-2">
                <div className="relative px-2 sm:px-6">
                  <div className="absolute top-4 left-6 right-6 h-1 bg-[#E2F5F3] rounded-full" />
                  <motion.div
                    key={`${activeBag.id}-${activeStep}`}
                    initial={{ width: '0%' }}
                    animate={{ width: `calc(${progressRatio}% - 0px)` }}
                    transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                    className={`absolute top-4 left-6 h-1 rounded-full ${
                      activeBag.status === 'Delayed'
                        ? 'bg-red-500'
                        : isReadyForPickup
                        ? 'bg-emerald-500'
                        : 'bg-gradient-to-r from-[#149690] to-[#0D736E]'
                    }`}
                    style={{ maxWidth: 'calc(100% - 3rem)' }}
                  />

                  <div className="relative grid grid-cols-5 gap-1">
                    {PROGRESS_STEPS.map((step, index) => {
                      const completed = index <= activeStep;
                      const isCurrent = index === activeStep;

                      return (
                        <div key={step} className="flex flex-col items-center text-center">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all ${
                              isCurrent && !isReadyForPickup
                                ? 'bg-[#149690] text-white border-[#149690] ring-4 ring-[#E2F5F3]'
                                : completed
                                ? isReadyForPickup
                                  ? 'bg-emerald-500 text-white border-emerald-500'
                                  : 'bg-[#E2F5F3] text-[#0D736E] border-[#C7E8E4]'
                                : 'bg-white text-[#678085] border-[#C7E8E4]'
                            }`}
                          >
                            <AnimatedStageIcon
                              step={step}
                              active={isCurrent && !isReadyForPickup}
                              completed={completed}
                            />
                          </div>
                          <span
                            className={`mt-2 text-[10px] sm:text-xs leading-tight ${
                              completed ? 'font-bold text-[#0F2327]' : 'text-[#678085]'
                            }`}
                          >
                            {step}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Garment Tag Reconciliation Checklist (2-Column Grid) */}
              <div className="pt-4 border-t border-[#C7E8E4] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-[#0F2327]">
                      Garment Tag Reconciliation Checklist
                    </h2>
                    <p className="text-[11px] text-[#678085]">
                      Intake vs. return count per garment tag · Click any status pill to toggle (Staff/Demo)
                    </p>
                  </div>
                  <span className="px-3.5 py-1 rounded-full bg-[#E2F5F3] border border-[#C7E8E4] text-xs tabular-data text-[#0D736E]">
                    Reconciled: {totalReconciledCount} / {totalIntakeCount} clothes
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  {activeBag.items.map((item, idx) => {
                    const returnCount =
                      item.stage === 'Ready' ? item.qty : item.reconciledQty ?? 0;
                    const tagCode =
                      item.tagCode ??
                      `TAG-${activeBag.id.replace(/\D/g, '')}${String.fromCharCode(65 + idx)}`;

                    return (
                      <motion.div
                        key={item.id}
                        whileHover={{ y: -1 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                        className="px-3.5 py-2.5 rounded-2xl bg-[#F7FCFC] border border-[#C7E8E4] flex items-center justify-between gap-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <GarmentSquircleIcon name={item.name} />
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-semibold text-[#0F2327] truncate">
                              {item.name}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#678085] mt-0.5">
                              <span className="tabular-data text-[#0D736E]">{tagCode}</span>
                              <span>·</span>
                              <span className="tabular-data">
                                Intake {item.qty} / Return {returnCount}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onCycleItemStage(activeBag.id, item.id)}
                            title="Click to update garment wash stage"
                            className="cursor-pointer transition-transform active:scale-95"
                          >
                            <ItemStageBadge stage={item.stage} />
                          </button>
                          {item.expressPaid && (
                            <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold">
                              Express Paid (₹10)
                            </span>
                          )}
                          {item.earlyPickupRequested && !item.expressPaid && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                              Early Pickup Sent
                            </span>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-[#C7E8E4] flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  {isReadyForPickup ? (
                    <>
                      <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="font-semibold text-emerald-700">
                        {activeBag.etaLabel}
                      </span>
                    </>
                  ) : activeBag.status === 'Delayed' ? (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                      <span className="font-semibold text-red-700">
                        {activeBag.delayReason}
                      </span>
                    </>
                  ) : (
                    <>
                      <Clock className="w-3.5 h-3.5 text-[#0D736E]" />
                      <span className="text-[#678085]">{activeBag.etaLabel}</span>
                    </>
                  )}
                </div>
                <span className="text-[#678085]">{activeBag.slotLabel}</span>
              </div>
            </Card>
          ) : (
            <Card className="p-8 text-center">
              <Shirt className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#0F2327]">
                No active bags for Room {campusConfig.roomNo}
              </p>
            </Card>
          )}

          {/* Past Orders History Table */}
          <Card className="overflow-hidden border-[#C7E8E4]">
            <div className="px-5 py-4 border-b border-[#C7E8E4] bg-[#F7FCFC] flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#0F2327]">Past Orders History</h2>
              <span className="text-xs tabular-data text-[#678085]">
                {pastOrders.length} recent drops
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#EEF9F8] border-b border-[#C7E8E4] text-[11px] font-semibold uppercase tracking-wider text-[#678085]">
                    <th className="py-3 px-5">Bag ID</th>
                    <th className="py-3 px-4">Submitted</th>
                    <th className="py-3 px-4">Clothes</th>
                    <th className="py-3 px-4 hidden sm:table-cell">Wash Type</th>
                    <th className="py-3 px-4">Turnaround</th>
                    <th className="py-3 px-5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF9F8] text-xs sm:text-sm">
                  {pastOrders.map((order) => (
                    <tr key={order.bagId} className="hover:bg-[#F7FCFC] transition-colors">
                      <td className="py-3.5 px-5 tabular-data text-[#0F2327]">
                        #{order.bagId}
                      </td>
                      <td className="py-3.5 px-4 text-[#678085] whitespace-nowrap">
                        {order.submittedDate}
                      </td>
                      <td className="py-3.5 px-4 tabular-data text-[#0F2327]">
                        {order.itemCount} items
                      </td>
                      <td className="py-3.5 px-4 text-[#678085] hidden sm:table-cell">
                        {order.washMode}
                      </td>
                      <td className="py-3.5 px-4 tabular-data text-[#678085]">
                        {order.turnaround}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${
                            order.status === 'Picked Up'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-red-50 text-red-700 border-red-200'
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      <WrongBagModal
        open={Boolean(wrongBagTarget)}
        bag={wrongBagTarget}
        activeSwapTicket={
          wrongBagTarget
            ? concerns.find(
                (c) =>
                  c.bagId === wrongBagTarget.id && c.priorityTag === 'WRONG BAG SWAP'
              )
            : undefined
        }
        onClose={() => setWrongBagTarget(null)}
        onConfirmWrongBag={onConfirmWrongBag}
      />
    </div>
  );
}
