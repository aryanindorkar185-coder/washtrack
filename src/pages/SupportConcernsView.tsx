import { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  MessageCircle,
  MessageSquareText,
  PhoneCall,
  Plus,
  Search,
  SearchCheck,
  Send,
  X,
} from 'lucide-react';
import {
  CampusConfig,
  ChatMessage,
  ConcernCategory,
  ConcernStatus,
  ConcernTicket,
  LaundryBag,
  UserRole,
} from '../types/laundry';
import { Card } from '../components/ui/Card';
import { ConcernStatusBadge } from '../components/ui/StatusBadge';

interface SupportConcernsViewProps {
  role: UserRole;
  concerns: ConcernTicket[];
  messages: ChatMessage[];
  bags: LaundryBag[];
  campusConfig: CampusConfig;
  onAddConcern: (ticket: ConcernTicket) => void;
  onUpdateConcernStatus: (
    ticketId: string,
    status: ConcernStatus,
    staffReply?: string
  ) => void;
  onSendMessage: (text: string, bagRef?: string) => void;
}

const CATEGORIES: ConcernCategory[] = [
  'Missing Item',
  'Damaged / Color Bleed',
  'Stain Not Removed',
  'Wrong Bag Swapped',
  'Excessive Delay',
  'Other',
];

const STUDENT_QUICK_CHIPS = [
  'I am coming in 10 mins, please keep my bag ready.',
  'Can you please hold my bag until tomorrow?',
  'Urgent: please prioritize my white shirt.',
  'Please double-check my room number on the bag.',
];

const STAFF_QUICK_CHIPS = [
  'Bag is packed on Rack B2. Come collect anytime.',
  'Noted, holding your bag until tomorrow 10 AM.',
  'White shirt prioritized in Steam Iron queue.',
];

export function SupportConcernsView({
  role,
  concerns,
  messages,
  bags,
  campusConfig,
  onAddConcern,
  onUpdateConcernStatus,
  onSendMessage,
}: SupportConcernsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [bagId, setBagId] = useState(bags[0]?.id ?? campusConfig.assignedBagId);
  const [category, setCategory] = useState<ConcernCategory>('Missing Item');
  const [description, setDescription] = useState('');
  const [photoPreviewLabel, setPhotoPreviewLabel] = useState<string | undefined>(undefined);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const studentBags = bags.filter(
    (b) => b.roomNo.toLowerCase() === campusConfig.roomNo.toLowerCase()
  );
  const [selectedBagRef, setSelectedBagRef] = useState(
    studentBags[0]?.id ?? campusConfig.assignedBagId
  );
  const [chatDraft, setChatDraft] = useState('');

  const filteredConcerns = concerns.filter((c) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      c.id.toLowerCase().includes(q) ||
      c.bagId.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.roomNo.toLowerCase().includes(q)
    );
  });

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    const newTicket: ConcernTicket = {
      id: `TKT-${Math.floor(215 + Math.random() * 700)}`,
      bagId,
      roomNo: campusConfig.roomNo,
      studentName: campusConfig.studentName,
      category,
      description: description.trim(),
      photoPreviewLabel,
      status: 'Open',
      priorityTag: category === 'Wrong Bag Swapped' ? 'WRONG BAG SWAP' : undefined,
      swapStage: category === 'Wrong Bag Swapped' ? 'Swap Requested' : undefined,
      createdAt: 'Just now',
    };

    onAddConcern(newTicket);
    setDescription('');
    setPhotoPreviewLabel(undefined);
    setShowForm(false);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatDraft.trim();
    if (!trimmed) return;
    onSendMessage(trimmed, selectedBagRef);
    setChatDraft('');
  };

  const quickChips = role === 'student' ? STUDENT_QUICK_CHIPS : STAFF_QUICK_CHIPS;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#112428] tracking-tight">
          Support &amp; Concerns
        </h1>
        <p className="text-xs sm:text-sm text-[#3B5257] mt-0.5">
          Raise garment tickets or message {campusConfig.bhaiyaName} directly with one-tap
          chips.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          <Card className="p-3.5 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#5F7A80] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Ticket ID, Bag #B-104, room..."
                className="w-full pl-10 pr-4 py-2 rounded-full cw-input text-sm"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowForm((prev) => !prev)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm cw-btn-primary cursor-pointer shrink-0"
            >
              {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{showForm ? 'Close Form' : 'Raise Concern'}</span>
            </button>
          </Card>

          {showForm && (
            <Card className="p-5">
              <form onSubmit={handleSubmitTicket} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#3B5257] mb-1">
                      Bag Number
                    </label>
                    <select
                      value={bagId}
                      onChange={(e) => setBagId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl cw-input text-sm tabular-data"
                    >
                      {bags.map((bag) => (
                        <option key={bag.id} value={bag.id}>
                          #{bag.id} · Room {bag.roomNo}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#3B5257] mb-1">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as ConcernCategory)}
                      className="w-full px-3 py-2 rounded-xl cw-input text-sm"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3B5257] mb-1">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe missing cloth, stain, or issue..."
                    className="w-full px-3.5 py-2.5 rounded-xl cw-input text-sm"
                    required
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setPhotoPreviewLabel((prev) =>
                          prev ? undefined : `garment-photo-${bagId.toLowerCase()}.jpg`
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full cw-card-subtle text-xs font-semibold cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5 text-[#117C7B]" />
                      <span>{photoPreviewLabel ? 'Remove Photo' : 'Attach Mock Photo'}</span>
                    </button>
                    {photoPreviewLabel && (
                      <span className="text-xs font-semibold text-emerald-700">
                        {photoPreviewLabel}
                      </span>
                    )}
                  </div>

                  <button type="submit" className="px-4 py-2 text-xs cw-btn-primary cursor-pointer">
                    Submit Ticket
                  </button>
                </div>
              </form>
            </Card>
          )}

          {/* My Tickets List */}
          <div className="space-y-3">
            {filteredConcerns.map((ticket) => (
              <Card key={ticket.id} className="p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm tabular-data text-[#112428]">
                        {ticket.id}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full cw-card-subtle text-xs tabular-data">
                        #{ticket.bagId}
                      </span>
                      <span className="text-xs font-semibold text-[#117C7B]">
                        {ticket.category}
                      </span>
                      {ticket.priorityTag && (
                        <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold">
                          {ticket.priorityTag}
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-[#3B5257]">
                      {ticket.description}
                    </p>
                    <p className="text-[11px] text-[#5F7A80]">
                      {ticket.studentName} (Room {ticket.roomNo}) · {ticket.createdAt}
                    </p>
                  </div>

                  <ConcernStatusBadge status={ticket.status} />
                </div>

                {ticket.staffReply && (
                  <div className="p-3 rounded-2xl cw-card-subtle flex items-start gap-2 text-xs">
                    <MessageSquareText className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-[#112428]">Staff Reply: </strong>
                      <span className="text-[#3B5257]">{ticket.staffReply}</span>
                    </div>
                  </div>
                )}

                {role === 'admin' && ticket.status !== 'Resolved' && (
                  <div className="pt-2.5 border-t border-[#E3F5F3] flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={replyDrafts[ticket.id] ?? ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [ticket.id]: e.target.value,
                        }))
                      }
                      placeholder="Quick staff reply..."
                      className="flex-1 px-3 py-1.5 rounded-full cw-input text-xs"
                    />
                    <div className="flex items-center gap-1.5">
                      {ticket.status === 'Open' && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateConcernStatus(
                              ticket.id,
                              'Under Review',
                              replyDrafts[ticket.id]?.trim() || undefined
                            )
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full cw-card-subtle text-xs font-semibold cursor-pointer"
                        >
                          <SearchCheck className="w-3.5 h-3.5 text-[#117C7B]" />
                          Review
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateConcernStatus(
                            ticket.id,
                            'Resolved',
                            replyDrafts[ticket.id]?.trim() ||
                              'Resolved by hostel laundry desk.'
                          )
                        }
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Resolve
                      </button>
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>

        {/* Right 5 cols: Ping Bhaiya Chat */}
        <Card className="lg:col-span-5 overflow-hidden flex flex-col h-[540px]">
          <div className="px-4 py-3.5 border-b border-[#D5ECEA] bg-[#F4FBFB] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#1AA69F] to-[#117C7B] text-white text-xs font-bold flex items-center justify-center">
                {role === 'student' ? 'RB' : 'AS'}
              </div>
              <div>
                <p className="text-sm font-bold text-[#112428] flex items-center gap-1.5">
                  <MessageCircle className="w-3.5 h-3.5 text-[#117C7B]" />
                  Ping Bhaiya
                </p>
                <p className="text-[11px] text-emerald-700 font-semibold">
                  {role === 'student' ? campusConfig.bhaiyaName : campusConfig.studentName}
                </p>
              </div>
            </div>

            <select
              value={selectedBagRef}
              onChange={(e) => setSelectedBagRef(e.target.value)}
              className="px-2.5 py-1 rounded-full cw-input text-xs tabular-data"
            >
              {(role === 'student' ? studentBags : bags).map((b) => (
                <option key={b.id} value={b.id}>
                  #{b.id}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-[#EFF9F9]/50">
            {messages.map((msg) => {
              const isSelf =
                (role === 'student' && msg.sender === 'student') ||
                (role === 'admin' && msg.sender === 'bhaiya');
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] px-3.5 py-2 rounded-2xl text-xs leading-relaxed ${
                      isSelf
                        ? 'bg-gradient-to-br from-[#1AA69F] to-[#117C7B] text-white rounded-br-sm'
                        : 'bg-white border border-[#D5ECEA] text-[#112428] rounded-bl-sm'
                    }`}
                  >
                    {msg.bagRef && (
                      <span
                        className={`inline-block mb-1 px-2 py-0.5 rounded-full text-[10px] tabular-data ${
                          isSelf
                            ? 'bg-white/20 text-white'
                            : 'bg-[#E3F5F3] text-[#117C7B]'
                        }`}
                      >
                        #{msg.bagRef}
                      </span>
                    )}
                    <p>{msg.text}</p>
                  </div>
                  <span className="text-[10px] text-[#5F7A80] mt-0.5 px-1">
                    {msg.senderName} · {msg.timestamp}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="p-3 border-t border-[#D5ECEA] bg-white space-y-2.5">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {quickChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => onSendMessage(chip, selectedBagRef)}
                  className="px-3 py-1 rounded-full cw-card-subtle text-[11px] font-medium text-[#3B5257] hover:text-[#117C7B] hover:border-[#1AA69F] whitespace-nowrap cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>

            <form onSubmit={handleSendChat} className="flex items-center gap-2">
              <input
                type="text"
                value={chatDraft}
                onChange={(e) => setChatDraft(e.target.value)}
                placeholder={`Ping about #${selectedBagRef}...`}
                className="flex-1 px-3.5 py-2 rounded-full cw-input text-xs"
              />
              <button
                type="submit"
                disabled={!chatDraft.trim()}
                aria-label="Send message"
                className="w-9 h-9 cw-btn-primary flex items-center justify-center disabled:opacity-45 cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
            <div className="flex items-center justify-end text-[10px] text-[#5F7A80] gap-1">
              <PhoneCall className="w-3 h-3" /> Desk Ext. 402
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
