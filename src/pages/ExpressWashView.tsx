import { useState } from 'react';
import { CheckCircle2, Info, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { BagGarmentItem, CampusConfig, LaundryBag } from '../types/laundry';
import { Card } from '../components/ui/Card';
import { BagStatusBadge, ItemStageBadge } from '../components/ui/StatusBadge';
import { GarmentSquircleIcon } from '../components/ui/CampusIcons';
import { ExpressPassModal } from '../components/modals/StudentRecoveryModals';

interface ExpressWashViewProps {
  bags: LaundryBag[];
  campusConfig: CampusConfig;
  onTriggerNeedUrgently: (bag: LaundryBag, item: BagGarmentItem) => void;
  onPayExpressPass: (bagId: string, item: BagGarmentItem) => void;
}

export function ExpressWashView({
  bags,
  campusConfig,
  onTriggerNeedUrgently,
  onPayExpressPass,
}: ExpressWashViewProps) {
  const studentBags = bags.filter(
    (b) => b.roomNo.toLowerCase() === campusConfig.roomNo.toLowerCase()
  );
  const [selectedBagId, setSelectedBagId] = useState(
    studentBags[0]?.id ?? campusConfig.assignedBagId
  );
  const [expressTarget, setExpressTarget] = useState<{
    bag: LaundryBag;
    item: BagGarmentItem;
  } | null>(null);

  const activeBag =
    studentBags.find((b) => b.id === selectedBagId) ?? studentBags[0] ?? null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#112428] tracking-tight">
          Express Wash Check
        </h1>
        <p className="text-xs sm:text-sm text-[#3B5257] mt-0.5">
          Smart conditional wash check: free Early Pickup if already washed, or ₹10 priority
          if still unwashed.
        </p>
      </div>

      {/* How It Works Banner */}
      <Card className="p-4 sm:p-5 grid sm:grid-cols-2 gap-4">
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-emerald-800">
              Already Washed / Drying / Ironing / Ready
            </p>
            <p className="text-xs text-emerald-700 mt-0.5">
              Zero ₹10 fee! Sends a free Early Pickup alert directly to Ramesh Bhaiya.
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#F4FBFB] border border-[#D5ECEA] flex items-start gap-3">
          <Info className="w-5 h-5 text-[#117C7B] shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-[#117C7B]">Still Pending / Unwashed</p>
            <p className="text-xs text-[#3B5257] mt-0.5">
              Unlocks ₹10 Emergency Express Pass to pin your bag to the top of the wash queue.
            </p>
          </div>
        </div>
      </Card>

      {activeBag && (
        <Card className="p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="text-xl tabular-data text-[#112428]">
                Bag #{activeBag.id}
              </span>
              <BagStatusBadge status={activeBag.status} />
            </div>

            {studentBags.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {studentBags.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBagId(b.id)}
                    className={`px-3 py-1 rounded-full text-xs tabular-data border cursor-pointer ${
                      b.id === activeBag.id
                        ? 'bg-[#179C96] text-white border-[#179C96]'
                        : 'cw-card-subtle text-[#3B5257]'
                    }`}
                  >
                    #{b.id}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {activeBag.items.map((item) => {
              const isAlreadyWashed = item.stage !== 'Pending';

              return (
                <motion.div
                  key={item.id}
                  whileHover={{ y: -2 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className="p-3.5 rounded-2xl cw-card-subtle flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <GarmentSquircleIcon name={item.name} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#112428] truncate">
                        {item.name}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[11px] tabular-data text-[#3B5257]">
                          ×{item.qty}
                        </span>
                        <ItemStageBadge stage={item.stage} />
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {item.expressPaid ? (
                      <span className="px-3 py-1 rounded-full bg-red-600 text-white text-[11px] font-bold">
                        Express Paid (₹10)
                      </span>
                    ) : item.earlyPickupRequested ? (
                      <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold">
                        Early Pickup Sent
                      </span>
                    ) : (
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        type="button"
                        onClick={() => {
                          if (isAlreadyWashed) {
                            onTriggerNeedUrgently(activeBag, item);
                          }
                          setExpressTarget({ bag: activeBag, item });
                        }}
                        className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                          isAlreadyWashed
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                            : 'cw-btn-primary'
                        }`}
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>{isAlreadyWashed ? 'Free Early Check' : 'Need Urgently?'}</span>
                      </motion.button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </Card>
      )}

      <ExpressPassModal
        target={expressTarget}
        onClose={() => setExpressTarget(null)}
        onPayExpress={(bagId, item) => {
          onPayExpressPass(bagId, item);
          setExpressTarget(null);
        }}
      />
    </div>
  );
}
