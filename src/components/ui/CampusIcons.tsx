import { motion } from 'framer-motion';
import { BagStatus } from '../../types/laundry';

export function BrandDrumSvg({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className}>
      <defs>
        <linearGradient id="cwDrumGrad" x1="4" y1="3" x2="24" y2="25" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id="cwWaterGrad" x1="9" y1="12" x2="19" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#818CF8" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      <rect x="4" y="2.5" width="20" height="23" rx="5.5" fill="url(#cwDrumGrad)" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="9.5" cy="7" r="1" fill="currentColor" />
      <circle cx="13" cy="7" r="1" fill="currentColor" />
      <circle cx="14" cy="16" r="5.5" fill="url(#cwWaterGrad)" stroke="currentColor" strokeWidth="1.7" />
      <path d="M10.5 16.5C11.8 15 13.5 17.5 17.5 15.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Dual-tone soft gradient SVG garment illustration inside a squircle (rounded-[22px]).
 */
export function GarmentSquircleIcon({ name }: { name: string }) {
  const lower = name.toLowerCase();

  let palette = {
    bg: 'from-[#EA580C]/20 via-[#EA580C]/10 to-indigo-500/15',
    primary: '#FB923C',
    secondary: '#818CF8',
  };
  let kind: 'shirt' | 'jeans' | 'bedsheet' | 'towel' | 'blazer' | 'socks' = 'shirt';

  if (lower.includes('jean') || lower.includes('trouser') || lower.includes('chino') || lower.includes('pant') || lower.includes('short') || lower.includes('track')) {
    kind = 'jeans';
    palette = {
      bg: 'from-indigo-500/22 via-blue-500/12 to-cyan-500/15',
      primary: '#818CF8',
      secondary: '#38BDF8',
    };
  } else if (lower.includes('bedsheet') || lower.includes('cover') || lower.includes('blanket')) {
    kind = 'bedsheet';
    palette = {
      bg: 'from-emerald-500/22 via-teal-500/12 to-indigo-500/10',
      primary: '#34D399',
      secondary: '#60A5FA',
    };
  } else if (lower.includes('towel')) {
    kind = 'towel';
    palette = {
      bg: 'from-amber-500/22 via-orange-500/12 to-rose-500/10',
      primary: '#FBBF24',
      secondary: '#FB923C',
    };
  } else if (lower.includes('blazer') || lower.includes('coat') || lower.includes('kurta') || lower.includes('ethnic') || lower.includes('hoodie')) {
    kind = 'blazer';
    palette = {
      bg: 'from-rose-500/20 via-orange-500/12 to-indigo-500/15',
      primary: '#F472B6',
      secondary: '#FB923C',
    };
  } else if (lower.includes('sock') || lower.includes('undergarment')) {
    kind = 'socks';
    palette = {
      bg: 'from-teal-500/20 via-emerald-500/10 to-sky-500/15',
      primary: '#2DD4BF',
      secondary: '#10B981',
    };
  }

  return (
    <div
      className={`w-10 h-10 rounded-[22px] bg-gradient-to-br ${palette.bg} border border-white/15 flex items-center justify-center shrink-0 shadow-xs`}
    >
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
        {kind === 'shirt' && (
          <>
            <path
              d="M7 4L4 7L6.5 9.5L8 8.5V19.5H16V8.5L17.5 9.5L20 7L17 4H14.5C14 5.2 13.1 6 12 6C10.9 6 10 5.2 9.5 4H7Z"
              fill={palette.primary}
              fillOpacity="0.35"
              stroke={palette.primary}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M12 6V12" stroke={palette.secondary} strokeWidth="1.5" strokeLinecap="round" />
          </>
        )}
        {kind === 'jeans' && (
          <path
            d="M7 4H17L18 20H13.5L12 11.5L10.5 20H6L7 4Z"
            fill={palette.primary}
            fillOpacity="0.32"
            stroke={palette.secondary}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        )}
        {kind === 'bedsheet' && (
          <>
            <rect
              x="4"
              y="6"
              width="16"
              height="12"
              rx="3"
              fill={palette.primary}
              fillOpacity="0.28"
              stroke={palette.primary}
              strokeWidth="1.6"
            />
            <path d="M4 11H20" stroke={palette.secondary} strokeWidth="1.5" />
          </>
        )}
        {kind === 'towel' && (
          <>
            <rect
              x="6"
              y="4"
              width="12"
              height="16"
              rx="2.5"
              fill={palette.primary}
              fillOpacity="0.3"
              stroke={palette.primary}
              strokeWidth="1.6"
            />
            <path d="M6 15H18M6 17.5H18" stroke={palette.secondary} strokeWidth="1.4" />
          </>
        )}
        {kind === 'blazer' && (
          <>
            <path
              d="M8 4L4.5 7.5L6.5 10L8 9V20H16V9L17.5 10L19.5 7.5L16 4L12 9L8 4Z"
              fill={palette.primary}
              fillOpacity="0.3"
              stroke={palette.primary}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M12 9V20" stroke={palette.secondary} strokeWidth="1.4" />
          </>
        )}
        {kind === 'socks' && (
          <path
            d="M9 4H14V13L17.5 15.5C18.5 16.2 18.7 17.6 17.9 18.6C17.1 19.6 15.7 19.8 14.6 19.1L9.5 15.6C9.2 15.3 9 14.9 9 14.5V4Z"
            fill={palette.primary}
            fillOpacity="0.35"
            stroke={palette.secondary}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </div>
  );
}

/**
 * Animated icon for the 5-step Live Laundry Tracker.
 * Pure GPU-accelerated transform / opacity animations.
 */
export function AnimatedStageIcon({
  step,
  active,
  completed,
}: {
  step: BagStatus;
  active: boolean;
  completed: boolean;
}) {
  if (step === 'Washing') {
    return (
      <motion.svg
        viewBox="0 0 20 20"
        fill="none"
        className="w-4 h-4 shrink-0"
        animate={active ? { rotate: 360 } : { rotate: 0 }}
        transition={
          active
            ? { duration: 2.6, repeat: Infinity, ease: 'linear' }
            : { duration: 0.2 }
        }
      >
        <circle
          cx="10"
          cy="10"
          r="7.5"
          stroke={completed ? '#EA580C' : 'currentColor'}
          strokeWidth="1.7"
        />
        <path
          d="M6.5 10.5C8 8.5 12 12 13.5 9.5"
          stroke={completed ? '#818CF8' : 'currentColor'}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </motion.svg>
    );
  }

  if (step === 'Drying') {
    return (
      <motion.svg
        viewBox="0 0 20 20"
        fill="none"
        className="w-4 h-4 shrink-0"
        animate={active ? { x: [-1.5, 2, -1.5], opacity: [0.75, 1, 0.75] } : {}}
        transition={
          active ? { duration: 2, repeat: Infinity, ease: 'easeInOut' } : {}
        }
      >
        <path
          d="M3 7H13.5C15 7 16 6 16 4.8C16 3.7 15 3 13.8 3"
          stroke={completed ? '#FB923C' : 'currentColor'}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M3 11H15.5C16.8 11 17.5 11.8 17.5 12.8C17.5 14 16.5 14.8 15.2 14.8"
          stroke={completed ? '#38BDF8' : 'currentColor'}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M5 15H11"
          stroke={completed ? '#FB923C' : 'currentColor'}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </motion.svg>
    );
  }

  if (step === 'Ironing & Folding') {
    return (
      <motion.svg
        viewBox="0 0 20 20"
        fill="none"
        className="w-4 h-4 shrink-0"
        animate={active ? { y: [0, -1.5, 0], scale: [1, 1.08, 1] } : {}}
        transition={
          active ? { duration: 1.8, repeat: Infinity, ease: 'easeInOut' } : {}
        }
      >
        <path
          d="M4 14H16.5L15 9.5C14.5 8.2 13.3 7.5 12 7.5H7.5L5.5 11H14"
          stroke={completed ? '#FBBF24' : 'currentColor'}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </motion.svg>
    );
  }

  if (step === 'Ready for Pickup') {
    return (
      <motion.svg
        viewBox="0 0 20 20"
        fill="none"
        className="w-4 h-4 shrink-0"
        animate={
          completed
            ? { scale: [1, 1.18, 1], rotate: [0, 8, 0] }
            : {}
        }
        transition={
          completed ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' } : {}
        }
      >
        <path
          d="M10 2.5L11.8 7.6L17 9.5L11.8 11.4L10 16.5L8.2 11.4L3 9.5L8.2 7.6L10 2.5Z"
          fill={completed ? '#10B981' : 'none'}
          fillOpacity={completed ? 0.3 : 0}
          stroke={completed ? '#10B981' : 'currentColor'}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </motion.svg>
    );
  }

  // Received
  return (
    <motion.svg
      viewBox="0 0 20 20"
      fill="none"
      className="w-4 h-4 shrink-0"
      animate={active ? { scale: [1, 1.12, 1] } : {}}
      transition={active ? { duration: 1.8, repeat: Infinity } : {}}
    >
      <circle
        cx="10"
        cy="10"
        r="7"
        fill={completed ? '#EA580C' : 'none'}
        fillOpacity={completed ? 0.18 : 0}
        stroke={completed ? '#EA580C' : 'currentColor'}
        strokeWidth="1.6"
      />
      <path
        d="M7 10.2L9.2 12.2L13.5 7.8"
        stroke={completed ? '#EA580C' : 'currentColor'}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </motion.svg>
  );
}

/**
 * Deterministic SVG QR badge seeded by Bag ID + PIN for counter verification.
 */
export function PickupQrSvg({
  seed,
  unlocked,
  className = 'w-12 h-12',
}: {
  seed: string;
  unlocked: boolean;
  className?: string;
}) {
  const hash = seed.split('').reduce((acc, ch, i) => acc + ch.charCodeAt(0) * (i + 7), 0);
  const cells: { x: number; y: number }[] = [];
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      const inTopLeft = r < 3 && c < 3;
      const inTopRight = r < 3 && c > 3;
      const inBottomLeft = r > 3 && c < 3;
      if (inTopLeft || inTopRight || inBottomLeft) continue;
      if (((hash + r * 13 + c * 7) % 3) !== 0) {
        cells.push({ x: c * 3 + 2, y: r * 3 + 2 });
      }
    }
  }

  const fill = unlocked ? '#047857' : '#94A3B8';

  return (
    <svg viewBox="0 0 25 25" fill="none" className={className} aria-label="Pickup QR badge">
      <rect x="0.5" y="0.5" width="24" height="24" rx="4" fill="white" stroke={unlocked ? '#A7F3D0' : '#E2E8F0'} />
      {/* 3 finder squares */}
      <rect x="2" y="2" width="7" height="7" rx="1.2" stroke={fill} strokeWidth="1.4" />
      <rect x="4.3" y="4.3" width="2.4" height="2.4" rx="0.5" fill={fill} />
      <rect x="16" y="2" width="7" height="7" rx="1.2" stroke={fill} strokeWidth="1.4" />
      <rect x="18.3" y="4.3" width="2.4" height="2.4" rx="0.5" fill={fill} />
      <rect x="2" y="16" width="7" height="7" rx="1.2" stroke={fill} strokeWidth="1.4" />
      <rect x="4.3" y="18.3" width="2.4" height="2.4" rx="0.5" fill={fill} />
      {/* Data modules */}
      {cells.map((cell, idx) => (
        <rect key={idx} x={cell.x} y={cell.y} width="2.1" height="2.1" rx="0.4" fill={fill} />
      ))}
    </svg>
  );
}
