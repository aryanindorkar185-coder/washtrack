import { useState, useRef, useEffect } from 'react';
import {
  Bell,
  CalendarClock,
  CheckCheck,
  LayoutDashboard,
  LifeBuoy,
  PackageSearch,
  ShieldCheck,
  Shirt,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AppNotification,
  CampusConfig,
  NavTab,
  ShopDaySchedule,
  ShopHoursConfig,
  UserRole,
} from '../../types/laundry';

export interface TopNavTab {
  id: NavTab;
  label: string;
  icon: typeof LayoutDashboard;
}

export const TOP_NAV_TABS: TopNavTab[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'book-slot', label: 'Book Slot', icon: CalendarClock },
  { id: 'bag-tracker', label: 'My Bag Tracker', icon: PackageSearch },
  { id: 'express-wash', label: 'Express Wash', icon: Zap },
  { id: 'lost-found', label: 'Lost & Found', icon: Shirt },
  { id: 'support', label: 'Support & Concerns', icon: LifeBuoy },
];

function HangerMarkSvg({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 6a2 2 0 1 0-2-2c0 1.1.9 2 2 2v1.5" />
      <path d="M12 7.5 3.5 14a1.5 1.5 0 0 0 .9 2.7h15.2a1.5 1.5 0 0 0 .9-2.7L12 7.5Z" />
      <path d="M8 20h8" opacity="0.65" />
    </svg>
  );
}

interface TopBarProps {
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
  openConcernsCount: number;
  onOpenCustomize: () => void;
}

export function TopBar({
  role,
  onRoleChange,
  activeTab,
  onSelectTab,
  notifications,
  onMarkAllRead,
  onSelectNotification,
  campusConfig,
  openConcernsCount,
  onOpenCustomize,
}: TopBarProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const toneBadgeColor = (tone: AppNotification['tone']) => {
    if (tone === 'ready') return 'bg-[#149690]';
    if (tone === 'urgent') return 'bg-red-500';
    return 'bg-[#0D736E]';
  };

  const avatarInitial =
    (role === 'student'
      ? campusConfig.studentName
      : campusConfig.bhaiyaName
    )
      .trim()
      .charAt(0)
      .toUpperCase() || 'A';

  return (
    <header className="sticky top-0 z-30 bg-white/92 backdrop-blur-xl border-b border-[#C7E8E4]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        {/* Main Horizontal Bar */}
        <div className="h-16 flex items-center justify-between gap-3">
          {/* Left: Minimalist Hanger Icon + Bold WASHTRACK Wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('dashboard')}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer group"
          >
            <motion.div
              whileHover={{ scale: 1.05 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              className="w-9 h-9 rounded-xl bg-[#E2F5F3] border border-[#C7E8E4] text-[#0D736E] flex items-center justify-center shrink-0"
            >
              <HangerMarkSvg className="w-5 h-5" />
            </motion.div>
            <span className="font-extrabold text-[#0F2327] text-lg tracking-tight">
              {campusConfig.brandName || 'WASHTRACK'}
            </span>
          </button>

          {/* Center: Clean Navigation Tabs on Desktop */}
          <nav
            aria-label="Primary pages"
            className="hidden xl:flex items-center gap-1"
          >
            {TOP_NAV_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-white'
                      : 'text-[#678085] hover:text-[#0F2327] hover:bg-[#F7FCFC]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="topNavActivePill"
                      transition={{ type: 'spring', stiffness: 340, damping: 26 }}
                      className="absolute inset-0 rounded-full bg-[#149690] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                  {tab.id === 'support' && openConcernsCount > 0 && (
                    <span
                      className={`relative z-10 px-1.5 py-0.5 rounded-full text-[10px] tabular-data ${
                        isActive
                          ? 'bg-white/25 text-white'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {openConcernsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Notification Bell + Clean Profile / User Menu */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Compact Role Pill */}
            <div
              role="group"
              aria-label="Role switcher"
              className="hidden sm:inline-flex items-center p-1 rounded-full bg-[#F4FBFB] border border-[#D5ECEA]"
            >
              <button
                type="button"
                onClick={() => onRoleChange('student')}
                className={`relative px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors flex items-center gap-1 cursor-pointer ${
                  role === 'student' ? 'text-white' : 'text-[#3B5257]'
                }`}
              >
                {role === 'student' && (
                  <motion.span
                    layoutId="roleTogglePill"
                    transition={{ type: 'spring', stiffness: 340, damping: 26 }}
                    className="absolute inset-0 rounded-full bg-[#179C96]"
                  />
                )}
                <span className="relative z-10">Student</span>
              </button>

              <button
                type="button"
                onClick={() => onRoleChange('admin')}
                className={`relative px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors flex items-center gap-1 cursor-pointer ${
                  role === 'admin' ? 'text-white' : 'text-[#3B5257]'
                }`}
              >
                {role === 'admin' && (
                  <motion.span
                    layoutId="roleTogglePill"
                    transition={{ type: 'spring', stiffness: 340, damping: 26 }}
                    className="absolute inset-0 rounded-full bg-[#112428]"
                  />
                )}
                <span className="relative z-10">Staff Admin</span>
              </button>
            </div>

            {/* Notification Bell */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label={`Notifications (${unreadCount} unread)`}
                className="relative w-9 h-9 rounded-full bg-[#F7FCFC] border border-[#C7E8E4] text-[#0F2327] hover:text-[#0D736E] flex items-center justify-center cursor-pointer transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#149690] text-white text-[10px] tabular-data flex items-center justify-center ring-2 ring-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                    className="absolute right-0 mt-2.5 w-80 sm:w-96 cw-card overflow-hidden z-50"
                  >
                    <div className="px-4 py-3 border-b border-[#D5ECEA] bg-[#F4FBFB] flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#112428]">Live Alerts</span>
                        {unreadCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-[#E3F5F3] text-[#117C7B] text-[11px] tabular-data">
                            {unreadCount} new
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={onMarkAllRead}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#117C7B] hover:underline cursor-pointer"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          Mark read
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-[#EFF9F9]">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-sm text-[#3B5257]">
                          All caught up. No alerts right now.
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <button
                            key={notif.id}
                            type="button"
                            onClick={() => {
                              onSelectNotification(notif);
                              setNotifOpen(false);
                            }}
                            className={`w-full text-left px-4 py-3.5 hover:bg-[#F4FBFB] transition-colors flex items-start gap-3 cursor-pointer ${
                              !notif.read ? 'bg-[#EFF9F9]' : ''
                            }`}
                          >
                            <span
                              className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${toneBadgeColor(
                                notif.tone
                              )}`}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-xs font-semibold text-[#112428] truncate">
                                  {notif.title}
                                </p>
                                <span className="text-[11px] text-[#5F7A80] shrink-0">
                                  {notif.timestamp}
                                </span>
                              </div>
                              <p className="text-xs text-[#3B5257] mt-0.5 line-clamp-2">
                                {notif.body}
                              </p>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Circular User Avatar Pill ("A") */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-label="User profile and settings"
                className="w-9 h-9 rounded-full bg-[#149690] text-white hover:bg-[#0D736E] flex items-center justify-center cursor-pointer transition-colors shadow-xs text-sm font-bold tabular-data ring-2 ring-[#E2F5F3]"
              >
                {avatarInitial}
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                    className="absolute right-0 mt-2.5 w-64 cw-card p-3 space-y-2.5 z-50"
                  >
                    <div className="px-2 py-1">
                      <p className="text-xs font-bold text-[#112428]">
                        {role === 'student' ? campusConfig.studentName : campusConfig.bhaiyaName}
                      </p>
                      <p className="text-[11px] text-[#3B5257]">
                        {campusConfig.hostelName} · Room{' '}
                        <span className="tabular-data">{campusConfig.roomNo}</span>
                      </p>
                    </div>

                    <div className="sm:hidden grid grid-cols-2 gap-1.5 pt-1 border-t border-[#D5ECEA]">
                      <button
                        type="button"
                        onClick={() => {
                          onRoleChange('student');
                          setProfileOpen(false);
                        }}
                        className={`py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                          role === 'student'
                            ? 'bg-[#179C96] text-white'
                            : 'bg-[#F4FBFB] text-[#3B5257]'
                        }`}
                      >
                        Student
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onRoleChange('admin');
                          setProfileOpen(false);
                        }}
                        className={`py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                          role === 'admin'
                            ? 'bg-[#112428] text-white'
                            : 'bg-[#F4FBFB] text-[#3B5257]'
                        }`}
                      >
                        Staff Admin
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onOpenCustomize();
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-[#F4FBFB] border border-[#D5ECEA] text-xs font-semibold text-[#112428] hover:bg-[#E3F5F3] flex items-center gap-2 cursor-pointer"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5 text-[#117C7B]" />
                      <span>Campus &amp; Demo Settings</span>
                    </button>

                    <div className="px-2 pt-1 flex items-center gap-1.5 text-[11px] text-[#5F7A80]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#179C96]" />
                      <span>localStorage persistence active</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Tablet/Mobile Scrollable Tab Row (< xl) */}
        <nav
          aria-label="Mobile navigation"
          className="xl:hidden flex items-center gap-1.5 overflow-x-auto py-2 border-t border-[#EFF9F9]"
        >
          {TOP_NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-[#149690] text-white shadow-xs'
                    : 'bg-[#F7FCFC] text-[#678085] border border-[#C7E8E4]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
