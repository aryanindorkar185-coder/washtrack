import { motion } from 'framer-motion';

export function WaterBubbleBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden -z-0"
    >
      <motion.div
        animate={{
          x: ['0%', '4%', '0%'],
          y: ['0%', '5%', '0%'],
          scale: [1, 1.06, 1],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-28 -right-24 w-[440px] h-[440px] rounded-full will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(26, 166, 159, 0.14) 0%, rgba(223, 242, 240, 0) 72%)',
        }}
      />

      <motion.div
        animate={{
          x: ['0%', '-4%', '0%'],
          y: ['0%', '6%', '0%'],
          scale: [1.04, 0.96, 1.04],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-1/3 -left-32 w-[460px] h-[460px] rounded-full will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 255, 255, 0.65) 0%, rgba(239, 249, 249, 0) 70%)',
        }}
      />

      <div className="absolute top-28 right-[14%] w-20 h-20 rounded-full bg-white/35 border border-white/55" />
      <div className="absolute top-52 right-[8%] w-10 h-10 rounded-full bg-white/40 border border-white/65" />
      <div className="absolute bottom-24 left-[10%] w-28 h-28 rounded-full bg-white/25 border border-white/45" />
      <div className="absolute bottom-44 left-[19%] w-12 h-12 rounded-full bg-white/35 border border-white/55" />
    </div>
  );
}
