import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Gift,
  HeartHandshake,
  IndianRupee,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { BagGarmentItem, ConcernTicket, LaundryBag } from '../../types/laundry';

interface WrongBagModalProps {
  open: boolean;
  bag: LaundryBag | null;
  activeSwapTicket: ConcernTicket | undefined;
  onClose: () => void;
  onConfirmWrongBag: (bag: LaundryBag) => void;
}

const SWAP_STEPS = ['Swap Requested', 'Staff Verifying', 'Resolved'] as const;

export function WrongBagModal({
  open,
  bag,
  activeSwapTicket,
  onClose,
  onConfirmWrongBag,
}: WrongBagModalProps) {
  if (!bag) return null;

  const currentStage = activeSwapTicket?.swapStage ?? 'Swap Requested';
  const currentIdx = SWAP_STEPS.indexOf(currentStage);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20, filter: 'blur(4px)' }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.94, y: 14, filter: 'blur(4px)' }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md cw-card p-6 space-y-5 group"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="w-12 h-12 cw-pebble bg-[#E3F5F3] border border-[#D5ECEA] text-[#117C7B] flex items-center justify-center shrink-0">
                <HeartHandshake className="w-6 h-6" />
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full bg-[#F4FBFB] border border-[#D5ECEA] flex items-center justify-center text-[#3B5257] hover:text-[#112428] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <h2 className="text-lg font-bold text-[#112428]">
                Oops! We&apos;re really sorry about the mix-up.
              </h2>
              <p className="text-xs sm:text-sm text-[#3B5257] mt-1.5 leading-relaxed">
                Don&apos;t worry — we take bag mix-ups seriously. Your report for{' '}
                <strong className="tabular-data text-[#112428]">Bag #{bag.id}</strong> is
                escalated as <strong className="text-[#112428]">High Priority</strong> so
                Ramesh Bhaiya can locate and swap your clothes right away.
              </p>
            </div>

            <div className="p-4 rounded-2xl cw-card-subtle space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#3B5257]">Priority Swap Status</span>
                <span className="tabular-data text-[#117C7B]">Bag #{bag.id}</span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {SWAP_STEPS.map((step, idx) => {
                  const active = idx <= (activeSwapTicket ? currentIdx : 0);
                  return (
                    <div key={step} className="space-y-1.5">
                      <div
                        className={`h-1.5 rounded-full ${
                          active
                            ? currentStage === 'Resolved'
                              ? 'bg-emerald-500'
                              : 'bg-gradient-to-r from-[#1AA69F] to-[#117C7B]'
                            : 'bg-slate-200'
                        }`}
                      />
                      <p
                        className={`text-[10px] font-semibold ${
                          active ? 'text-[#112428]' : 'text-[#5F7A80]'
                        }`}
                      >
                        {step}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-3.5 rounded-full bg-emerald-50 border border-emerald-200 flex items-center gap-3">
              <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <Gift className="w-4 h-4" />
              </div>
              <p className="text-xs font-semibold text-emerald-800">
                Goodwill Credit: 1 Free Express Pass added to your account
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-full text-xs font-semibold text-[#3B5257] hover:text-[#112428] cursor-pointer"
              >
                Close
              </button>

              {!activeSwapTicket ? (
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  type="button"
                  onClick={() => onConfirmWrongBag(bag)}
                  className="px-4 py-2.5 rounded-full bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition-colors cursor-pointer"
                >
                  Alert Bhaiya &amp; Request Swap
                </motion.button>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                  <ShieldCheck className="w-4 h-4" />
                  High-Priority Alert Sent ({activeSwapTicket.id})
                </span>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface ExpressPassModalProps {
  target: { bag: LaundryBag; item: BagGarmentItem } | null;
  onClose: () => void;
  onPayExpress: (bagId: string, item: BagGarmentItem) => void;
}

export function ExpressPassModal({
  target,
  onClose,
  onPayExpress,
}: ExpressPassModalProps) {
  if (!target) return null;

  const { bag, item } = target;
  const isAlreadyWashed = item.stage !== 'Pending';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20, filter: 'blur(4px)' }}
          animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, scale: 0.94, y: 14, filter: 'blur(4px)' }}
          transition={{ type: 'spring', stiffness: 300, damping: 24 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md cw-card p-6 space-y-5 group"
        >
          <div className="flex items-start justify-between gap-3">
            <div
              className={`w-12 h-12 cw-pebble flex items-center justify-center shrink-0 border ${
                isAlreadyWashed
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-[#E3F5F3] border-[#D5ECEA] text-[#117C7B]'
              }`}
            >
              {isAlreadyWashed ? (
                <CheckCircle2 className="w-6 h-6" />
              ) : (
                <Zap className="w-6 h-6" />
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="w-8 h-8 rounded-full bg-[#F4FBFB] border border-[#D5ECEA] flex items-center justify-center text-[#3B5257] hover:text-[#112428] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {isAlreadyWashed ? (
            <>
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold mb-2">
                  Free Pickup • Already Washed
                </span>
                <h2 className="text-lg font-bold text-[#112428]">
                  Good news! Your {item.name} is already {item.stage.toLowerCase()}.
                </h2>
                <p className="text-xs sm:text-sm text-[#3B5257] mt-1.5 leading-relaxed">
                  No ₹10 charge needed — we&apos;ve notified Ramesh Bhaiya with a free{' '}
                  <strong className="text-[#112428]">Early Pickup Request</strong> for{' '}
                  <span className="tabular-data text-[#112428]">Bag #{bag.id}</span> so you
                  can pick it up right away.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl cw-card-subtle flex items-center justify-between text-xs">
                <span className="font-medium text-[#3B5257]">Current Item Status</span>
                <span className="px-3 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                  {item.stage}
                </span>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                type="button"
                onClick={onClose}
                className="w-full py-2.5 rounded-full bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
              >
                Got It — Thanks!
              </motion.button>
            </>
          ) : (
            <>
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-[#E3F5F3] text-[#117C7B] border border-[#D5ECEA] text-[11px] font-bold mb-2">
                  Unwashed · Pending in Queue
                </span>
                <h2 className="text-lg font-bold text-[#112428]">
                  Fast-Track {item.name} for ₹10?
                </h2>
                <p className="text-xs sm:text-sm text-[#3B5257] mt-1.5 leading-relaxed">
                  Your <strong className="text-[#112428]">{item.name}</strong> in{' '}
                  <span className="tabular-data text-[#112428]">Bag #{bag.id}</span> hasn&apos;t
                  been washed yet. Activate an Emergency Express Pass to push it to the very
                  top of Bhaiya&apos;s wash queue.
                </p>
              </div>

              <div className="p-4 rounded-2xl cw-card-subtle space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#117C7B]" />
                    <span className="text-xs font-bold text-[#112428]">
                      Emergency Express Priority
                    </span>
                  </div>
                  <span className="inline-flex items-center text-lg tabular-data text-[#112428]">
                    <IndianRupee className="w-4 h-4" />
                    10
                  </span>
                </div>
                <p className="text-[11px] text-[#3B5257]">
                  Instant mock UPI · Pins Bag #{bag.id} to top of Staff Admin queue with{' '}
                  <span className="text-red-600 font-bold">₹10 EXPRESS</span> badge.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-full text-xs font-semibold text-[#3B5257] hover:text-[#112428] cursor-pointer"
                >
                  Cancel
                </button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  type="button"
                  onClick={() => onPayExpress(bag.id, item)}
                  className="px-5 py-2.5 text-xs cw-btn-primary cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Pay ₹10 &amp; Prioritize</span>
                </motion.button>
              </div>
            </>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
