import { ReactNode, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, X } from 'lucide-react';
import {
  AppNotification,
  CampusConfig,
  NavTab,
  ShopDaySchedule,
  ShopHoursConfig,
  UserRole,
} from '../../types/laundry';
import { WaterBubbleBackdrop } from '../ui/WaterBubbleBackdrop';
import { TopBar } from './TopBar';

interface AppShellProps {
  role: UserRole;
  onRoleChange: (role: UserRole) => void;
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  onSelectNotification: (notif: AppNotification) => void;
  campusConfig: CampusConfig;
  shopSchedule: ShopDaySchedule[];
  shopHours: ShopHoursConfig;
  onUpdateCampusConfig: (config: CampusConfig) => void;
  onResetDemoData: () => void;
  openConcernsCount: number;
  isSupabaseLive: boolean;
  children: ReactNode;
}

export function AppShell({
  role,
  onRoleChange,
  activeTab,
  onSelectTab,
  notifications,
  onMarkAllRead,
  onSelectNotification,
  campusConfig,
  shopSchedule,
  shopHours,
  onUpdateCampusConfig,
  onResetDemoData,
  openConcernsCount,
  isSupabaseLive,
  children,
}: AppShellProps) {
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [draftConfig, setDraftConfig] = useState<CampusConfig>(campusConfig);

  const openModal = () => {
    setDraftConfig(campusConfig);
    setCustomizeOpen(true);
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateCampusConfig(draftConfig);
    setCustomizeOpen(false);
  };

  return (
    <div className="campuswash-canvas flex flex-col">
      <WaterBubbleBackdrop />

      <TopBar
        role={role}
        onRoleChange={onRoleChange}
        activeTab={activeTab}
        onSelectTab={onSelectTab}
        notifications={notifications}
        onMarkAllRead={onMarkAllRead}
        onSelectNotification={onSelectNotification}
        campusConfig={campusConfig}
        shopSchedule={shopSchedule}
        shopHours={shopHours}
        openConcernsCount={openConcernsCount}
        onOpenCustomize={openModal}
      />

      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 pb-16">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${role}-${activeTab}`}
            initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -6, filter: 'blur(4px)' }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Settings & Reset Demo Data Modal */}
      <AnimatePresence>
        {customizeOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setCustomizeOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16, filter: 'blur(4px)' }}
              animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 0.95, y: 12, filter: 'blur(4px)' }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md cw-card p-6"
            >
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-base font-bold text-[#112428]">
                    Campus &amp; Demo Settings
                  </h2>
                  <p className="text-xs text-[#3B5257] mt-0.5">
                    {isSupabaseLive
                      ? 'Supabase Realtime active + localStorage cache.'
                      : 'Persisted in localStorage Demo Mode.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCustomizeOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#F4FBFB] border border-[#D5ECEA] flex items-center justify-center text-[#3B5257] hover:text-[#112428] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveConfig} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#3B5257] mb-1">
                      Student Name
                    </label>
                    <input
                      type="text"
                      value={draftConfig.studentName}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, studentName: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl cw-input text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3B5257] mb-1">
                      Room Number
                    </label>
                    <input
                      type="text"
                      value={draftConfig.roomNo}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, roomNo: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl cw-input text-sm tabular-data"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3B5257] mb-1">
                    Campus / University
                  </label>
                  <input
                    type="text"
                    value={draftConfig.campusName}
                    onChange={(e) =>
                      setDraftConfig({ ...draftConfig, campusName: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl cw-input text-sm"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#3B5257] mb-1">
                      Hostel / Bhavan
                    </label>
                    <input
                      type="text"
                      value={draftConfig.hostelName}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, hostelName: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl cw-input text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3B5257] mb-1">
                      Wing
                    </label>
                    <input
                      type="text"
                      value={draftConfig.hostelWing}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, hostelWing: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl cw-input text-sm"
                      required
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-[#D5ECEA] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetDemoData();
                      setCustomizeOpen(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-red-200 bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Demo Data</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCustomizeOpen(false)}
                      className="px-3.5 py-2 rounded-full text-xs font-semibold text-[#3B5257] hover:text-[#112428] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs cw-btn-primary cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
