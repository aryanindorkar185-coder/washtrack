import { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  MapPin,
  Plus,
  Send,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { PRESET_GARMENT_PHOTOS } from '../data/mockData';
import { CampusConfig, LostFoundPost, LostFoundTag, UserRole } from '../types/laundry';
import { Card } from '../components/ui/Card';
import { LostFoundTagBadge } from '../components/ui/StatusBadge';

interface LostAndFoundViewProps {
  role: UserRole;
  posts: LostFoundPost[];
  campusConfig: CampusConfig;
  onAddPost: (post: LostFoundPost) => void;
  onResolvePost: (postId: string) => void;
}

const TAG_OPTIONS: LostFoundTag[] = [
  'Found Item',
  'Lost My Item',
  'Mismatched Cloth',
];

const FILTER_TABS = ['All', 'Found', 'Lost', 'Mismatched'] as const;
type FilterTab = (typeof FILTER_TABS)[number];

export function LostAndFoundView({
  role,
  posts,
  campusConfig,
  onAddPost,
  onResolvePost,
}: LostAndFoundViewProps) {
  const [filter, setFilter] = useState<FilterTab>('All');
  const [showComposer, setShowComposer] = useState(false);

  const [tag, setTag] = useState<LostFoundTag>('Found Item');
  const [itemName, setItemName] = useState('');
  const [description, setDescription] = useState('');
  const [locationNote, setLocationNote] = useState('Held at Counter 02');
  const [bagRef, setBagRef] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState(PRESET_GARMENT_PHOTOS[0].url);

  const filteredPosts = posts.filter((post) => {
    if (filter === 'All') return true;
    if (filter === 'Found') return post.tag === 'Found Item';
    if (filter === 'Lost') return post.tag === 'Lost My Item';
    return post.tag === 'Mismatched Cloth';
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim() || !description.trim()) return;

    const newPost: LostFoundPost = {
      id: `LF-${Math.floor(310 + Math.random() * 600)}`,
      tag,
      itemName: itemName.trim(),
      description: description.trim(),
      imageDataUrl,
      postedBy: role === 'admin' ? campusConfig.bhaiyaName : campusConfig.studentName,
      roomNo: role === 'admin' ? 'Desk Counter 02' : campusConfig.roomNo,
      hostelWing: campusConfig.hostelWing,
      bagRef: bagRef.trim() || undefined,
      locationNote: locationNote.trim() || `Room ${campusConfig.roomNo}`,
      createdAt: 'Just now',
      status: 'Active',
    };

    onAddPost(newPost);
    setItemName('');
    setDescription('');
    setBagRef('');
    setShowComposer(false);
  };

  const getActionLabel = (post: LostFoundPost) => {
    if (post.tag === 'Found Item') return 'Claim / Pick Up';
    if (post.tag === 'Lost My Item') return 'I Found It';
    return 'Notify / Claim';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E3F5F3] border border-[#D5ECEA] text-xs font-bold text-[#117C7B]">
            <Sparkles className="w-3.5 h-3.5" />
            Community Clothing Recovery
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#112428] tracking-tight mt-2">
            Lost &amp; Found Feed
          </h1>
          <p className="text-xs sm:text-sm text-[#3B5257] mt-0.5">
            Post photos of found, lost, or mismatched clothes so hostel mates &amp; Bhaiya can
            match them quickly.
          </p>
        </div>

        <motion.button
          whileTap={{ scale: 0.96 }}
          type="button"
          onClick={() => setShowComposer((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm cw-btn-primary cursor-pointer self-start sm:self-auto"
        >
          {showComposer ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showComposer ? 'Close Post Form' : 'Post Photo'}</span>
        </motion.button>
      </div>

      {/* Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {FILTER_TABS.map((tab) => {
          const active = filter === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#179C96] text-white border-[#179C96]'
                  : 'bg-white text-[#3B5257] border-[#D5ECEA] hover:border-[#1AA69F]'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        {showComposer && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <Card className="p-5 sm:p-6">
              <form onSubmit={handleCreatePost} className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-[#112428]">
                    Post a Garment Photo
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {TAG_OPTIONS.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTag(t)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                          tag === t
                            ? 'bg-[#179C96] text-white border-[#179C96]'
                            : 'cw-card-subtle text-[#3B5257]'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid md:grid-cols-5 gap-5">
                  <div className="md:col-span-2 space-y-3">
                    <div className="relative rounded-2xl overflow-hidden border border-[#D5ECEA] aspect-[4/3] bg-[#F4FBFB]">
                      <img
                        src={imageDataUrl}
                        alt="Garment preview"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs cw-btn-primary cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          className="sr-only"
                        />
                      </label>

                      <span className="text-[11px] text-[#5F7A80]">or sample:</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {PRESET_GARMENT_PHOTOS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setImageDataUrl(preset.url)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                            imageDataUrl === preset.url
                              ? 'bg-[#E3F5F3] border-[#1AA69F] text-[#117C7B]'
                              : 'cw-card-subtle text-[#3B5257]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="md:col-span-3 space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-[#3B5257] mb-1">
                        Garment Name &amp; Color
                      </label>
                      <input
                        type="text"
                        value={itemName}
                        onChange={(e) => setItemName(e.target.value)}
                        placeholder="e.g. Grey Hoodie / Olive Striped Shirt"
                        className="w-full px-3.5 py-2.5 rounded-xl cw-input text-sm"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#3B5257] mb-1">
                        Details / Identifying Marks
                      </label>
                      <textarea
                        rows={3}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Describe brand tag, collar detail, or which bag it came from..."
                        className="w-full px-3.5 py-2.5 rounded-xl cw-input text-sm"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#3B5257] mb-1">
                          Pickup / Contact Point
                        </label>
                        <input
                          type="text"
                          value={locationNote}
                          onChange={(e) => setLocationNote(e.target.value)}
                          placeholder="e.g. Room B-314 or Counter 02"
                          className="w-full px-3.5 py-2 rounded-xl cw-input text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#3B5257] mb-1">
                          Bag Ref (Optional)
                        </label>
                        <input
                          type="text"
                          value={bagRef}
                          onChange={(e) => setBagRef(e.target.value)}
                          placeholder="e.g. B-104"
                          className="w-full px-3.5 py-2 rounded-xl cw-input text-xs tabular-data"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-xs cw-btn-primary cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Publish to Lost &amp; Found</span>
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Community Feed Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredPosts.map((post) => {
          const isResolved = post.status !== 'Active';

          return (
            <Card key={post.id} interactive className="overflow-hidden flex flex-col">
              <div className="relative aspect-[4/3] bg-[#F4FBFB] overflow-hidden border-b border-[#D5ECEA]">
                <img
                  src={post.imageDataUrl}
                  alt={post.itemName}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3">
                  <LostFoundTagBadge tag={post.tag} />
                </div>
                <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-white/90 backdrop-blur-xs text-[#112428] border border-[#D5ECEA] text-[10px] tabular-data">
                  {post.id}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <h3 className="text-base font-bold text-[#112428] leading-snug">
                    {post.itemName}
                  </h3>

                  <p className="text-xs text-[#3B5257] leading-relaxed">
                    {post.description}
                  </p>

                  <div className="pt-1 space-y-1 text-[11px] text-[#5F7A80]">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#117C7B] shrink-0" />
                      <span>{post.locationNote}</span>
                    </p>
                    <p>
                      Posted by <strong className="text-[#112428]">{post.postedBy}</strong> (
                      <span className="tabular-data">{post.roomNo}</span>) · {post.createdAt}
                    </p>
                  </div>
                </div>

                {isResolved ? (
                  <div className="px-3.5 py-2.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {post.status} {post.actionBy ? `· ${post.actionBy}` : ''}
                    </span>
                  </div>
                ) : (
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={() => onResolvePost(post.id)}
                    className={`w-full py-2.5 text-xs flex items-center justify-center gap-1.5 cursor-pointer ${
                      post.tag === 'Found Item' ? 'cw-btn-primary' : 'cw-btn-coral'
                    }`}
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{getActionLabel(post)}</span>
                  </motion.button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
