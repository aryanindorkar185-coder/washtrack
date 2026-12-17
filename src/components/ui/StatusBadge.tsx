import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  Droplets,
  Wind,
  Sparkles,
  PackageCheck,
} from 'lucide-react';
import { BagStatus, ConcernStatus, ItemStage, LostFoundTag } from '../../types/laundry';

export function BagStatusBadge({ status }: { status: BagStatus }) {
  const styles: Record<BagStatus, { wrapper: string; icon: JSX.Element }> = {
    'Ready for Pickup': {
      wrapper: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    },
    Delayed: {
      wrapper: 'bg-red-50 text-red-700 border-red-200',
      icon: <AlertTriangle className="w-3.5 h-3.5" />,
    },
    Washing: {
      wrapper: 'bg-[#E2F5F3] text-[#0D736E] border-[#C7E8E4]',
      icon: <Droplets className="w-3.5 h-3.5" />,
    },
    Drying: {
      wrapper: 'bg-[#E2F5F3] text-[#0D736E] border-[#C7E8E4]',
      icon: <Wind className="w-3.5 h-3.5" />,
    },
    'Ironing & Folding': {
      wrapper: 'bg-amber-50 text-amber-700 border-amber-200',
      icon: <Sparkles className="w-3.5 h-3.5" />,
    },
    Received: {
      wrapper: 'bg-[#F7FCFC] text-[#678085] border-[#C7E8E4]',
      icon: <PackageCheck className="w-3.5 h-3.5" />,
    },
  };

  const current = styles[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${current.wrapper}`}
    >
      {current.icon}
      <span>{status}</span>
    </span>
  );
}

export function ItemStageBadge({ stage }: { stage: ItemStage }) {
  const styles: Record<ItemStage, { wrapper: string; icon: JSX.Element }> = {
    Ready: {
      wrapper: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: <CheckCircle2 className="w-3 h-3" />,
    },
    Washed: {
      wrapper: 'bg-sky-50 text-[#0D736E] border-sky-200',
      icon: <Droplets className="w-3 h-3" />,
    },
    Drying: {
      wrapper: 'bg-cyan-50 text-[#149690] border-cyan-200',
      icon: <Wind className="w-3 h-3" />,
    },
    Ironing: {
      wrapper: 'bg-amber-50 text-amber-700 border-amber-200',
      icon: <Sparkles className="w-3 h-3" />,
    },
    Pending: {
      wrapper: 'bg-slate-100 text-[#678085] border-slate-200',
      icon: <Clock className="w-3 h-3" />,
    },
  };

  const current = styles[stage];

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${current.wrapper}`}
    >
      {current.icon}
      <span>{stage}</span>
    </span>
  );
}

export function ConcernStatusBadge({ status }: { status: ConcernStatus }) {
  const styles: Record<ConcernStatus, string> = {
    Open: 'bg-red-50 text-red-700 border-red-200',
    'Under Review': 'bg-[#E3F5F3] text-[#117C7B] border-[#D5ECEA]',
    Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${styles[status]}`}
    >
      {status}
    </span>
  );
}

export function LostFoundTagBadge({ tag }: { tag: LostFoundTag }) {
  const styles: Record<LostFoundTag, string> = {
    'Found Item': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Lost My Item': 'bg-red-50 text-red-700 border-red-200',
    'Mismatched Cloth': 'bg-[#E3F5F3] text-[#117C7B] border-[#D5ECEA]',
  };

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border whitespace-nowrap ${styles[tag]}`}
    >
      {tag}
    </span>
  );
}
