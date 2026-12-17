import { useEffect, useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { ToastStack } from './components/ui/ToastStack';
import {
  DEFAULT_CAMPUS_CONFIG,
  INITIAL_BAGS,
  INITIAL_BROADCAST_ALERT,
  INITIAL_CONCERNS,
  INITIAL_LOST_FOUND_POSTS,
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_SHOP_HOURS,
  INITIAL_SHOP_SCHEDULE,
  INITIAL_SLOTS,
  STUDENT_PAST_ORDERS,
} from './data/mockData';
import {
  isSupabaseConfigured,
  subscribeToCampusWashRealtime,
  supabase,
} from './lib/supabase';
import {
  AppNotification,
  BagGarmentItem,
  BagStatus,
  BroadcastAlert,
  CampusConfig,
  ChatMessage,
  ConcernStatus,
  ConcernTicket,
  ItemStage,
  LaundryBag,
  LostFoundPost,
  NavTab,
  ShopDaySchedule,
  ShopDayStatus,
  ShopHoursConfig,
  SlotBookingRecord,
  TimeSlot,
  ToastItem,
  UserRole,
} from './types/laundry';
import { DashboardView } from './pages/DashboardView';
import { BookSlotView } from './pages/BookSlotView';
import { BagTrackerView } from './pages/BagTrackerView';
import { ExpressWashView } from './pages/ExpressWashView';
import { LostAndFoundView } from './pages/LostAndFoundView';
import { SupportConcernsView } from './pages/SupportConcernsView';

const STORAGE_KEY = 'campuswash_state_v3';

interface PersistedState {
  campusConfig: CampusConfig;
  bags: LaundryBag[];
  slots: TimeSlot[];
  messages: ChatMessage[];
  concerns: ConcernTicket[];
  lostFoundPosts: LostFoundPost[];
  notifications: AppNotification[];
  broadcastAlert: BroadcastAlert | null;
  shopSchedule: ShopDaySchedule[];
  shopHours: ShopHoursConfig;
  latestBooking: SlotBookingRecord | null;
}

function getDefaultState(): PersistedState {
  return {
    campusConfig: DEFAULT_CAMPUS_CONFIG,
    bags: INITIAL_BAGS,
    slots: INITIAL_SLOTS,
    messages: INITIAL_MESSAGES,
    concerns: INITIAL_CONCERNS,
    lostFoundPosts: INITIAL_LOST_FOUND_POSTS,
    notifications: INITIAL_NOTIFICATIONS,
    broadcastAlert: INITIAL_BROADCAST_ALERT,
    shopSchedule: INITIAL_SHOP_SCHEDULE,
    shopHours: INITIAL_SHOP_HOURS,
    latestBooking: null,
  };
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const defaults = getDefaultState();
    const rawPosts = parsed.lostFoundPosts ?? defaults.lostFoundPosts;
    const upgradedPosts = rawPosts.map((post) => {
      if (!post.imageDataUrl.startsWith('data:image/svg+xml')) return post;
      const matchingDefault = defaults.lostFoundPosts.find((d) => d.id === post.id);
      return matchingDefault
        ? { ...post, itemName: matchingDefault.itemName, imageDataUrl: matchingDefault.imageDataUrl }
        : post;
    });
    const loadedConfig = parsed.campusConfig ?? defaults.campusConfig;
    const migratedConfig =
      loadedConfig.brandName === 'CAMPUSWASH' || loadedConfig.brandName === 'CampusWash'
        ? { ...loadedConfig, brandName: 'WASHTRACK' }
        : loadedConfig;
    const loadedBags = (parsed.bags ?? defaults.bags).map((bag) => {
      if (bag.id !== 'B-104') return bag;
      const itm2 = bag.items.find((i) => i.id === 'itm-104-2');
      const itm6 = bag.items.find((i) => i.id === 'itm-104-6');
      if (
        itm2?.reconciledQty === 3 &&
        itm2.stage === 'Washed' &&
        itm6?.reconciledQty === 2 &&
        itm6.stage === 'Ironing'
      ) {
        return {
          ...bag,
          items: bag.items.map((item) =>
            item.id === 'itm-104-2' || item.id === 'itm-104-6'
              ? { ...item, reconciledQty: 0 }
              : item
          ),
        };
      }
      return bag;
    });
    return {
      campusConfig: migratedConfig,
      bags: loadedBags,
      slots: parsed.slots ?? defaults.slots,
      messages: parsed.messages ?? defaults.messages,
      concerns: parsed.concerns ?? defaults.concerns,
      lostFoundPosts: upgradedPosts,
      notifications: parsed.notifications ?? defaults.notifications,
      broadcastAlert:
        parsed.broadcastAlert !== undefined
          ? parsed.broadcastAlert
          : defaults.broadcastAlert,
      shopSchedule: parsed.shopSchedule ?? defaults.shopSchedule,
      shopHours: parsed.shopHours ?? defaults.shopHours,
      latestBooking: parsed.latestBooking ?? null,
    };
  } catch {
    return getDefaultState();
  }
}

function mapBagStatusToItemStage(status: BagStatus): ItemStage {
  switch (status) {
    case 'Ready for Pickup':
      return 'Ready';
    case 'Ironing & Folding':
      return 'Ironing';
    case 'Drying':
      return 'Drying';
    case 'Washing':
      return 'Washed';
    default:
      return 'Pending';
  }
}

export function App() {
  const [role, setRole] = useState<UserRole>('student');
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    const unsubscribe = subscribeToCampusWashRealtime((table) => {
      pushToast({
        title: 'Live Sync Update',
        body: `Synced update from ${table.replace('_', ' ')} channel.`,
        tone: 'info',
      });
    });

    return unsubscribe;
  }, []);

  const pushToast = (toast: Omit<ToastItem, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [{ ...toast, id }, ...prev.slice(0, 3)]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const pushAlert = (
    notif: Omit<AppNotification, 'id' | 'read' | 'timestamp'>,
    showToast = true
  ) => {
    setState((prev) => ({
      ...prev,
      notifications: [
        {
          ...notif,
          id: `notif-${Date.now()}`,
          timestamp: 'Just now',
          read: false,
        },
        ...prev.notifications,
      ],
    }));
    if (showToast) {
      pushToast({
        title: notif.title,
        body: notif.body,
        tone: notif.tone,
      });
    }
  };

  const handleResetDemoData = () => {
    const defaults = getDefaultState();
    setState(defaults);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
    pushToast({
      title: 'Demo Data Reset',
      body: 'Restored 6 students (B-101 to B-106), Lost & Found posts, and slots.',
      tone: 'info',
    });
  };

  const handleAddBag = (newBag: LaundryBag) => {
    setState((prev) => ({
      ...prev,
      bags: [newBag, ...prev.bags],
    }));
    pushAlert({
      title: `Bag #${newBag.id} Submitted`,
      body: `${newBag.itemCount} items logged for Room ${newBag.roomNo}.`,
      tone: 'ready',
      targetTab: 'bag-tracker',
    });
  };

  const handleUpdateBagStatus = (bagId: string, nextStatus: BagStatus) => {
    setState((prev) => ({
      ...prev,
      bags: prev.bags.map((bag) => {
        if (bag.id !== bagId) return bag;
        const mappedStage = mapBagStatusToItemStage(nextStatus);
        return {
          ...bag,
          status: nextStatus,
          items:
            nextStatus === 'Delayed'
              ? bag.items
              : bag.items.map((item) => ({
                  ...item,
                  stage: nextStatus === 'Ready for Pickup' ? 'Ready' : mappedStage,
                })),
          etaLabel:
            nextStatus === 'Ready for Pickup'
              ? 'Ready at Counter 02 (Rack B2)'
              : nextStatus === 'Delayed'
              ? '+1.5 hr delay'
              : `In ${nextStatus} stage`,
          counterLabel: nextStatus === 'Ready for Pickup' ? 'Rack B2' : bag.counterLabel,
          delayReason:
            nextStatus === 'Delayed' ? 'High load in afternoon batch' : undefined,
        };
      }),
    }));

    if (nextStatus === 'Ready for Pickup') {
      pushAlert({
        title: `Bag #${bagId} Ready for Pickup`,
        body: 'Packed on Rack B2. Show your 4-digit Pickup PIN at Counter 02.',
        tone: 'ready',
        targetTab: 'bag-tracker',
      });
    } else if (nextStatus === 'Delayed') {
      pushAlert({
        title: `Delay Alert · Bag #${bagId}`,
        body: 'Turnaround delayed by ~1.5 hrs due to wash load.',
        tone: 'urgent',
        targetTab: 'bag-tracker',
      });
    } else {
      pushAlert({
        title: `Bag #${bagId} → ${nextStatus}`,
        body: `Stage updated by ${state.campusConfig.bhaiyaName}.`,
        tone: 'info',
        targetTab: 'bag-tracker',
      });
    }
  };

  const handleToggleItemReady = (bagId: string, itemId: string) => {
    let toggledName = '';
    let isNowReady = false;

    setState((prev) => ({
      ...prev,
      bags: prev.bags.map((bag) => {
        if (bag.id !== bagId) return bag;
        return {
          ...bag,
          items: bag.items.map((item) => {
            if (item.id !== itemId) return item;
            toggledName = item.name;
            isNowReady = item.stage !== 'Ready';
            return {
              ...item,
              stage: isNowReady ? 'Ready' : 'Pending',
              reconciledQty: isNowReady ? item.qty : 0,
            };
          }),
        };
      }),
    }));

    if (toggledName) {
      pushAlert({
        title: `${toggledName} ${isNowReady ? 'Completed' : 'Marked Pending'}`,
        body: `Updated on Bag #${bagId}.`,
        tone: isNowReady ? 'ready' : 'info',
        targetTab: 'bag-tracker',
      });
    }
  };

  const handleCycleItemStage = (bagId: string, itemId: string) => {
    const stageOrder: ItemStage[] = ['Pending', 'Washed', 'Drying', 'Ironing', 'Ready'];
    const targetBag = state.bags.find((b) => b.id === bagId);
    const targetItem = targetBag?.items.find((i) => i.id === itemId);
    if (!targetItem) return;

    const currentIdx = stageOrder.indexOf(targetItem.stage);
    const nextStage: ItemStage = stageOrder[(currentIdx + 1) % stageOrder.length];

    setState((prev) => ({
      ...prev,
      bags: prev.bags.map((bag) =>
        bag.id !== bagId
          ? bag
          : {
              ...bag,
              items: bag.items.map((item) =>
                item.id !== itemId
                  ? item
                  : {
                      ...item,
                      stage: nextStage,
                      reconciledQty: nextStage === 'Ready' ? item.qty : 0,
                    }
              ),
            }
      ),
    }));

    pushAlert({
      title: `${targetItem.name} → ${nextStage}`,
      body: `Tag status updated on Bag #${bagId} and saved.`,
      tone: nextStage === 'Ready' ? 'ready' : 'info',
      targetTab: 'bag-tracker',
    });
  };

  const handleCompleteEmergencyItem = (bagId: string, itemId: string) => {
    let itemName = '';
    setState((prev) => ({
      ...prev,
      bags: prev.bags.map((bag) => {
        if (bag.id !== bagId) return bag;
        return {
          ...bag,
          items: bag.items.map((item) => {
            if (item.id !== itemId) return item;
            itemName = item.name;
            return { ...item, stage: 'Ready' };
          }),
        };
      }),
      concerns: prev.concerns.map((c) =>
        c.bagId === bagId &&
        (c.priorityTag === '₹10 EXPRESS' || c.priorityTag === 'EARLY PICKUP')
          ? {
              ...c,
              status: 'Resolved',
              staffReply: `${itemName || 'Item'} washed, pressed, and ready at Counter 02.`,
            }
          : c
      ),
    }));

    pushAlert({
      title: `Emergency Item Ready · #${bagId}`,
      body: `${itemName || 'Your garment'} is ready for immediate counter pickup.`,
      tone: 'ready',
      targetTab: 'express-wash',
    });
  };

  const handleTriggerNeedUrgently = (bag: LaundryBag, item: BagGarmentItem) => {
    if (item.stage === 'Pending') return;

    const newTicket: ConcernTicket = {
      id: `TKT-${Math.floor(300 + Math.random() * 600)}`,
      bagId: bag.id,
      roomNo: bag.roomNo,
      studentName: bag.studentName,
      category: 'Other',
      description: `Free Early Pickup Request: ${item.name} is already ${item.stage}. Student needs early handover.`,
      status: 'Open',
      priorityTag: 'EARLY PICKUP',
      createdAt: 'Just now',
    };

    setState((prev) => ({
      ...prev,
      bags: prev.bags.map((b) =>
        b.id !== bag.id
          ? b
          : {
              ...b,
              items: b.items.map((i) =>
                i.id === item.id ? { ...i, earlyPickupRequested: true } : i
              ),
            }
      ),
      concerns: [newTicket, ...prev.concerns],
    }));

    pushAlert({
      title: `Early Pickup Sent · ${item.name}`,
      body: 'No ₹10 charge needed—Bhaiya has been notified for early handover.',
      tone: 'ready',
      targetTab: 'express-wash',
    });
  };

  const handlePayExpressPass = (bagId: string, item: BagGarmentItem) => {
    const bag = state.bags.find((b) => b.id === bagId);
    const newTicket: ConcernTicket = {
      id: `TKT-${Math.floor(300 + Math.random() * 600)}`,
      bagId,
      roomNo: bag?.roomNo ?? state.campusConfig.roomNo,
      studentName: bag?.studentName ?? state.campusConfig.studentName,
      category: 'Other',
      description: `₹10 Emergency Express Pass paid for unwashed item: ${item.name}. Prioritize immediately.`,
      status: 'Open',
      priorityTag: '₹10 EXPRESS',
      createdAt: 'Just now',
    };

    setState((prev) => ({
      ...prev,
      bags: prev.bags.map((b) =>
        b.id !== bagId
          ? b
          : {
              ...b,
              urgentExpress: true,
              items: b.items.map((i) =>
                i.id === item.id ? { ...i, expressPaid: true } : i
              ),
            }
      ),
      concerns: [newTicket, ...prev.concerns],
    }));

    pushAlert({
      title: `₹10 Express Activated · #${bagId}`,
      body: `${item.name} moved to the very top of Ramesh Bhaiya's queue.`,
      tone: 'urgent',
      targetTab: 'express-wash',
    });
  };

  const handleConfirmWrongBag = (bag: LaundryBag) => {
    const alreadyExists = state.concerns.some(
      (c) => c.bagId === bag.id && c.priorityTag === 'WRONG BAG SWAP'
    );
    if (alreadyExists) return;

    const swapTicket: ConcernTicket = {
      id: `SWP-${Math.floor(400 + Math.random() * 500)}`,
      bagId: bag.id,
      roomNo: bag.roomNo,
      studentName: bag.studentName,
      category: 'Wrong Bag Swapped',
      description: `High-priority wrong bag handover reported for #${bag.id}. 1 Free Express Pass credited.`,
      status: 'Open',
      priorityTag: 'WRONG BAG SWAP',
      swapStage: 'Swap Requested',
      createdAt: 'Just now',
    };

    setState((prev) => ({
      ...prev,
      campusConfig: {
        ...prev.campusConfig,
        expressPasses: prev.campusConfig.expressPasses + 1,
      },
      bags: prev.bags.map((b) =>
        b.id === bag.id ? { ...b, wrongBagReported: true } : b
      ),
      concerns: [swapTicket, ...prev.concerns],
    }));

    pushAlert({
      title: `Priority Swap Alert · #${bag.id}`,
      body: 'Logged as High Priority. 1 Free Express Pass credited to your account.',
      tone: 'urgent',
      targetTab: 'support',
    });
  };

  const handleBroadcastDelay = ({
    targetWing,
    reason,
    extraDelayHours,
  }: {
    targetWing: string;
    reason: string;
    extraDelayHours: number;
  }) => {
    const newAlert: BroadcastAlert = {
      id: `alert-${Date.now()}`,
      title: `${reason} Broadcast · ${targetWing}`,
      reason: `Laundry turnaround adjusted by +${extraDelayHours} hrs due to ${reason.toLowerCase()}.`,
      targetWing,
      extraDelayHours,
      revisedEta: `Revised ETA (+${extraDelayHours} hrs)`,
      severity: 'urgent',
      createdAt: 'Just now',
    };

    setState((prev) => ({
      ...prev,
      broadcastAlert: newAlert,
    }));

    pushAlert({
      title: newAlert.title,
      body: newAlert.reason,
      tone: 'urgent',
      targetTab: 'dashboard',
    });
  };

  const handleUpdateShopDay = (
    dateIso: string,
    status: ShopDayStatus,
    note?: string,
    openTime?: string,
    closeTime?: string
  ) => {
    setState((prev) => ({
      ...prev,
      shopSchedule: prev.shopSchedule.map((day) =>
        day.dateIso === dateIso
          ? {
              ...day,
              status,
              note: note ?? day.note,
              openTime: openTime ?? day.openTime,
              closeTime: closeTime ?? day.closeTime,
            }
          : day
      ),
    }));

    pushToast({
      title: 'Shop Schedule Updated',
      body: `${dateIso} marked as ${status}.`,
      tone: status === 'Closed' ? 'urgent' : 'info',
    });
  };

  const handleConfirmSlotBooking = ({
    dateIso,
    dateLabel,
    window,
    bagId,
  }: {
    dateIso: string;
    dateLabel: string;
    window: string;
    bagId?: string;
  }) => {
    const newBooking: SlotBookingRecord = {
      id: `BKG-${Date.now()}`,
      dateIso,
      dateLabel,
      window,
      bagId,
      createdAt: 'Just now',
    };

    const fullLabel = `${dateLabel} · ${window}`;

    setState((prev) => {
      const targetBagId = bagId || prev.campusConfig.assignedBagId;
      const hasMatchingSlot = prev.slots.some(
        (s) => s.dateIso === dateIso && s.window === window
      );

      const updatedSlots = hasMatchingSlot
        ? prev.slots.map((s) =>
            s.dateIso === dateIso && s.window === window
              ? {
                  ...s,
                  bookedByStudent: true,
                  booked: Math.min(s.capacity, s.booked + 1),
                }
              : s
          )
        : [
            {
              id: `slot-${Date.now()}`,
              dayKey: dateIso === '2026-12-18' ? ('tomorrow' as const) : ('today' as const),
              dayLabel: dateLabel,
              dateIso,
              window,
              hostelBlock: `${prev.campusConfig.hostelName} · ${prev.campusConfig.hostelWing}`,
              booked: 1,
              capacity: 40,
              bookedByStudent: true,
            },
            ...prev.slots,
          ];

      return {
        ...prev,
        latestBooking: newBooking,
        slots: updatedSlots,
        bags: prev.bags.map((bag) =>
          bag.id.toLowerCase() === targetBagId.toLowerCase()
            ? { ...bag, slotLabel: fullLabel }
            : bag
        ),
      };
    });

    pushAlert({
      title: 'Laundry Slot Confirmed',
      body: bagId
        ? `${fullLabel} reserved for Bag #${bagId}.`
        : `${fullLabel} reserved for your pickup.`,
      tone: 'ready',
      targetTab: 'book-slot',
    });
  };

  const handleAdjustSlotCapacity = (slotId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      slots: prev.slots.map((slot) => {
        if (slot.id !== slotId) return slot;
        const nextCap = Math.max(slot.booked, Math.max(10, slot.capacity + delta));
        return { ...slot, capacity: nextCap };
      }),
    }));
  };

  const handleSendMessage = (text: string, bagRef?: string) => {
    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: role === 'student' ? 'student' : 'bhaiya',
      senderName:
        role === 'student'
          ? state.campusConfig.studentName
          : state.campusConfig.bhaiyaName,
      bagRef,
      roomNo: state.campusConfig.roomNo,
      text,
      timestamp: 'Just now',
    };

    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, newMessage],
    }));

    if (role === 'admin') {
      pushAlert({
        title: `${state.campusConfig.bhaiyaName} replied`,
        body: bagRef ? `[#${bagRef}] ${text}` : text,
        tone: 'info',
        targetTab: 'support',
      });
    } else {
      setTimeout(() => {
        setState((prev) => ({
          ...prev,
          messages: [
            ...prev.messages,
            {
              id: `msg-reply-${Date.now()}`,
              sender: 'bhaiya',
              senderName: prev.campusConfig.bhaiyaName,
              bagRef,
              roomNo: prev.campusConfig.roomNo,
              text: `Haan beta, noted for Room ${prev.campusConfig.roomNo}${
                bagRef ? ` (#${bagRef})` : ''
              }. Checking rack now!`,
              timestamp: 'Just now',
            },
          ],
        }));
      }, 650);
    }
  };

  const handleSendStaffReply = (text: string, bagRef?: string) => {
    const replyMsg: ChatMessage = {
      id: `msg-staff-${Date.now()}`,
      sender: 'bhaiya',
      senderName: state.campusConfig.bhaiyaName,
      bagRef,
      roomNo: state.campusConfig.roomNo,
      text,
      timestamp: 'Just now',
    };

    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, replyMsg],
    }));

    pushAlert({
      title: `${state.campusConfig.bhaiyaName} replied`,
      body: bagRef ? `[#${bagRef}] ${text}` : text,
      tone: 'info',
      targetTab: 'support',
    });
  };

  const handleAddConcern = (ticket: ConcernTicket) => {
    setState((prev) => ({
      ...prev,
      concerns: [ticket, ...prev.concerns],
    }));

    pushAlert({
      title: `Concern ${ticket.id} Logged`,
      body: `${ticket.category} for Bag #${ticket.bagId}.`,
      tone: 'urgent',
      targetTab: 'support',
    });
  };

  const handleUpdateConcernStatus = (
    ticketId: string,
    status: ConcernStatus,
    staffReply?: string
  ) => {
    setState((prev) => ({
      ...prev,
      concerns: prev.concerns.map((ticket) => {
        if (ticket.id !== ticketId) return ticket;
        const nextSwapStage =
          ticket.priorityTag === 'WRONG BAG SWAP'
            ? status === 'Resolved'
              ? 'Resolved'
              : 'Staff Verifying'
            : ticket.swapStage;

        return {
          ...ticket,
          status,
          swapStage: nextSwapStage,
          staffReply: staffReply ?? ticket.staffReply,
        };
      }),
    }));

    pushAlert({
      title: `Ticket ${ticketId} → ${status}`,
      body: staffReply || 'Updated by laundry desk staff.',
      tone: status === 'Resolved' ? 'ready' : 'info',
      targetTab: 'support',
    });
  };

  // Lost & Found Handlers
  const handleAddLostFoundPost = (post: LostFoundPost) => {
    setState((prev) => ({
      ...prev,
      lostFoundPosts: [post, ...prev.lostFoundPosts],
    }));

    pushAlert({
      title: `Posted to Lost & Found · ${post.id}`,
      body: `${post.tag}: ${post.itemName}`,
      tone: 'info',
      targetTab: 'lost-found',
    });
  };

  const handleResolveLostFoundPost = (postId: string) => {
    const target = state.lostFoundPosts.find((p) => p.id === postId);
    if (!target) return;

    const actor =
      role === 'admin'
        ? state.campusConfig.bhaiyaName
        : `${state.campusConfig.studentName.split(' ')[0]} (${state.campusConfig.roomNo})`;

    const nextStatus =
      target.tag === 'Found Item' ? 'Claimed / Matched' : 'Owner Notified';

    setState((prev) => ({
      ...prev,
      lostFoundPosts: prev.lostFoundPosts.map((p) =>
        p.id === postId ? { ...p, status: nextStatus, actionBy: actor } : p
      ),
    }));

    pushAlert({
      title: `${nextStatus} · ${target.itemName}`,
      body: `${actor} responded on post #${target.id}.`,
      tone: 'ready',
      targetTab: 'lost-found',
    });
  };

  const handleMarkAllRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const handleSelectNotification = (notif: AppNotification) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notif.id ? { ...n, read: true } : n
      ),
    }));
    setActiveTab(notif.targetTab);
  };

  const openConcernsCount = state.concerns.filter((c) => c.status !== 'Resolved').length;

  return (
    <>
      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />

      <AppShell
        role={role}
        onRoleChange={setRole}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        notifications={state.notifications}
        onMarkAllRead={handleMarkAllRead}
        onSelectNotification={handleSelectNotification}
        campusConfig={state.campusConfig}
        shopSchedule={state.shopSchedule}
        shopHours={state.shopHours}
        onUpdateCampusConfig={(campusConfig) =>
          setState((prev) => ({ ...prev, campusConfig }))
        }
        onResetDemoData={handleResetDemoData}
        openConcernsCount={openConcernsCount}
        isSupabaseLive={isSupabaseConfigured}
      >
        {activeTab === 'dashboard' && (
          <DashboardView
            role={role}
            bags={state.bags}
            slots={state.slots}
            concerns={state.concerns}
            lostFoundPosts={state.lostFoundPosts}
            messages={state.messages}
            broadcastAlert={state.broadcastAlert}
            shopSchedule={state.shopSchedule}
            shopHours={state.shopHours}
            campusConfig={state.campusConfig}
            latestBooking={state.latestBooking}
            onDismissBroadcast={() =>
              setState((prev) => ({ ...prev, broadcastAlert: null }))
            }
            onNavigate={setActiveTab}
            onUpdateBagStatus={handleUpdateBagStatus}
            onToggleItemReady={handleToggleItemReady}
            onCompleteEmergencyItem={handleCompleteEmergencyItem}
            onBroadcastDelay={handleBroadcastDelay}
            onUpdateShopDay={handleUpdateShopDay}
            onUpdateShopHours={(shopHours) =>
              setState((prev) => ({ ...prev, shopHours }))
            }
            onUpdateConcernStatus={handleUpdateConcernStatus}
            onSendStaffReply={handleSendStaffReply}
          />
        )}

        {activeTab === 'book-slot' && (
          <BookSlotView
            role={role}
            slots={state.slots}
            shopSchedule={state.shopSchedule}
            shopHours={state.shopHours}
            latestBooking={state.latestBooking}
            onConfirmBooking={handleConfirmSlotBooking}
            onAdjustCapacity={handleAdjustSlotCapacity}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'bag-tracker' && (
          <BagTrackerView
            role={role}
            bags={state.bags}
            pastOrders={STUDENT_PAST_ORDERS}
            concerns={state.concerns}
            campusConfig={state.campusConfig}
            onAddBag={handleAddBag}
            onCycleItemStage={handleCycleItemStage}
            onConfirmWrongBag={handleConfirmWrongBag}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'express-wash' && (
          <ExpressWashView
            bags={state.bags}
            campusConfig={state.campusConfig}
            onTriggerNeedUrgently={handleTriggerNeedUrgently}
            onPayExpressPass={handlePayExpressPass}
          />
        )}

        {activeTab === 'lost-found' && (
          <LostAndFoundView
            role={role}
            posts={state.lostFoundPosts}
            campusConfig={state.campusConfig}
            onAddPost={handleAddLostFoundPost}
            onResolvePost={handleResolveLostFoundPost}
          />
        )}

        {activeTab === 'support' && (
          <SupportConcernsView
            role={role}
            concerns={state.concerns}
            messages={state.messages}
            bags={state.bags}
            campusConfig={state.campusConfig}
            onAddConcern={handleAddConcern}
            onUpdateConcernStatus={handleUpdateConcernStatus}
            onSendMessage={handleSendMessage}
          />
        )}
      </AppShell>
    </>
  );
}

export default App;
