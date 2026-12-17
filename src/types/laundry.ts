export type UserRole = 'student' | 'admin';

export type NavTab =
  | 'dashboard'
  | 'book-slot'
  | 'bag-tracker'
  | 'express-wash'
  | 'lost-found'
  | 'support';

export type BagStatus =
  | 'Received'
  | 'Washing'
  | 'Drying'
  | 'Ironing & Folding'
  | 'Ready for Pickup'
  | 'Delayed';

export type WashMode = 'Regular Wash' | 'Wash + Steam Iron' | 'Delicate / Bedsheets';

export type CareTag =
  | 'Separate Whites'
  | 'Cold Wash'
  | 'No Iron / Fold Only'
  | 'Express Priority';

export type ItemStage = 'Pending' | 'Washed' | 'Drying' | 'Ironing' | 'Ready';

export interface BagGarmentItem {
  id: string;
  name: string;
  qty: number;
  reconciledQty?: number;
  tagCode?: string;
  stage: ItemStage;
  expressPaid?: boolean;
  earlyPickupRequested?: boolean;
}

export interface GarmentCounts {
  tshirts: number;
  shirts: number;
  pantsJeans: number;
  shortsTrackpants: number;
  towels: number;
  bedsheets: number;
  undergarmentsSocks: number;
  ethnicFormals: number;
}

export interface CustomGarmentEntry {
  id: string;
  name: string;
  qty: number;
}

export interface LaundryBag {
  id: string;
  studentName: string;
  rollNo: string;
  hostel: string;
  wing: string;
  roomNo: string;
  itemCount: number;
  items: BagGarmentItem[];
  careTags: CareTag[];
  urgentExpress?: boolean;
  urgentNote?: string;
  washMode: WashMode;
  status: BagStatus;
  slotLabel: string;
  submittedAt: string;
  expectedReadyAt: string;
  etaLabel: string;
  pickupPin: string;
  counterLabel?: string;
  delayReason?: string;
  wrongBagReported?: boolean;
}

export interface BroadcastAlert {
  id: string;
  title: string;
  reason: string;
  targetWing: string;
  extraDelayHours: number;
  revisedEta: string;
  severity: 'urgent' | 'warning';
  createdAt: string;
}

export interface PastOrderRecord {
  bagId: string;
  submittedDate: string;
  itemCount: number;
  washMode: WashMode;
  status: 'Picked Up' | 'Delayed Return';
  turnaround: string;
}

export interface TimeSlot {
  id: string;
  dayKey: 'today' | 'tomorrow';
  dayLabel: string;
  dateIso: string;
  window: string;
  hostelBlock: string;
  booked: number;
  capacity: number;
  bookedByStudent?: boolean;
}

export interface SlotBookingRecord {
  id: string;
  dateIso: string;
  dateLabel: string;
  window: string;
  bagId?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'student' | 'bhaiya';
  senderName: string;
  text: string;
  timestamp: string;
  bagRef?: string;
  roomNo?: string;
}

export type ConcernStatus = 'Open' | 'Under Review' | 'Resolved';

export type ConcernCategory =
  | 'Missing Item'
  | 'Damaged / Color Bleed'
  | 'Stain Not Removed'
  | 'Wrong Bag Swapped'
  | 'Excessive Delay'
  | 'Other';

export type SwapStage = 'Swap Requested' | 'Staff Verifying' | 'Resolved';

export interface ConcernTicket {
  id: string;
  bagId: string;
  roomNo: string;
  studentName: string;
  category: ConcernCategory;
  description: string;
  photoPreviewLabel?: string;
  status: ConcernStatus;
  staffReply?: string;
  priorityTag?: 'WRONG BAG SWAP' | '₹10 EXPRESS' | 'EARLY PICKUP';
  swapStage?: SwapStage;
  createdAt: string;
}

export type LostFoundTag = 'Found Item' | 'Lost My Item' | 'Mismatched Cloth';

export interface LostFoundPost {
  id: string;
  tag: LostFoundTag;
  itemName: string;
  description: string;
  imageDataUrl: string;
  postedBy: string;
  roomNo: string;
  hostelWing: string;
  bagRef?: string;
  locationNote: string;
  createdAt: string;
  status: 'Active' | 'Claimed / Matched' | 'Owner Notified';
  actionBy?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  tone: 'ready' | 'urgent' | 'info';
  read: boolean;
  targetTab: NavTab;
}

export interface ToastItem {
  id: string;
  title: string;
  body: string;
  tone: 'ready' | 'urgent' | 'info';
}

export type ShopDayStatus = 'Open' | 'Modified' | 'Closed';

export interface ShopDaySchedule {
  dateIso: string;
  dayShort: string;
  dateNum: string;
  status: ShopDayStatus;
  openTime: string;
  closeTime: string;
  note?: string;
}

export interface ShopHoursConfig {
  defaultOpenTime: string;
  defaultCloseTime: string;
}

export interface CampusConfig {
  brandName: string;
  campusName: string;
  hostelName: string;
  hostelWing: string;
  studentName: string;
  roomNo: string;
  rollNo: string;
  assignedBagId: string;
  bhaiyaName: string;
  expressPasses: number;
}
