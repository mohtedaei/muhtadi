'use client';

import { useMemo, useState } from 'react';
import {
  Pencil,
  Plus,
  Save,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  AgencyItem,
  AudioLectureItem,
  BioStageItem,
  BookCoverPalette,
  CmsState,
  FridaySermonItem,
  GalleryPlateItem,
  InstitutionItem,
  JourneyStationItem,
  MentorItem,
  QAEntryItem,
  ScholarBookItem,
  YouTubeVideoItem,
} from '@/lib/cms-types';
import { IMAGE_ASSET_OPTIONS, resolveArchiveImage } from '@/lib/image-registry';
import {
  sanitizeHref,
  sanitizeImageSrc,
  sanitizeStreamCode,
} from '@/lib/url-safety';
import ArchivePicture from '../ArchivePicture';

export type ContentSectionKey =
  | 'bio'
  | 'audio'
  | 'videos'
  | 'sermons'
  | 'books'
  | 'gallery'
  | 'qa';

interface AdminContentCrudProps {
  section: ContentSectionKey;
  cms: CmsState;
  saving: boolean;
  onSaveState: (
    next: CmsState,
    audit: {
      action: string;
      section: string;
      details: string;
      kind: 'create' | 'update' | 'delete';
    }
  ) => Promise<void>;
}

const SECTION_META: Record<
  ContentSectionKey,
  { title: string; subtitle: string; addLabel: string }
> = {
  bio: {
    title: 'إدارة السيرة الذاتية والمؤسسات',
    subtitle:
      'تعديل المراحل التاريخية، المحطات الجغرافية وصورها، قائمة المشايخ والأساتذة، المؤسسات المؤسَّسة، ووكالات المراجع.',
    addLabel: 'إضافة سجل جديد',
  },
  audio: {
    title: 'إدارة الصوتيات والمحاضرات (صوت الشيعة)',
    subtitle:
      'إضافة وتحديث المحاضرات الصوتية، التصنيفات، ملخصات الدروس، وروابط البث المباشر.',
    addLabel: 'إضافة محاضرة صوتية',
  },
  videos: {
    title: 'إدارة المرئيات (يوتيوب)',
    subtitle:
      'إدارة السلاسل المرئية، فهارس الدقائق، الصور التوضيحية، وروابط المشاهدة على يوتيوب.',
    addLabel: 'إضافة مرئية جديدة',
  },
  sermons: {
    title: 'إدارة خطب الجمعة',
    subtitle:
      'تحرير خطب الجمعة، التواريخ الهجرية والميلادية، ملخصات الخطبتين، والمقتطفات الكاملة.',
    addLabel: 'إضافة خطبة جمعة',
  },
  books: {
    title: 'إدارة الكتب والمؤلفات',
    subtitle:
      'تحديث خزانة المؤلفات المطبوعة، التصنيفات، المحاور، وروابط الفهرسة والبحث.',
    addLabel: 'إضافة كتاب جديد',
  },
  gallery: {
    title: 'إدارة ألبوم الصور والمعالم',
    subtitle:
      'تعديل اللوحات التوثيقية، اختيار الصور الأرشيفية أو إضافة روابط صور مخصصة وضبط التموضع.',
    addLabel: 'إضافة لوحة صور',
  },
  qa: {
    title: 'إدارة الأسئلة والفتاوى',
    subtitle:
      'تحرير الأسئلة التربوية والعقائدية المنشورة للزوار ومراجعها العلمية.',
    addLabel: 'إضافة سؤال وجواب',
  },
};

type BioSubTab = 'stages' | 'stations' | 'mentors' | 'institutions' | 'agencies';

function linesToArray(val: string): string[] {
  return val
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function chaptersToText(chapters: { time: string; label: string }[]): string {
  return chapters.map((c) => `${c.time} | ${c.label}`).join('\n');
}

function textToChapters(val: string): { time: string; label: string }[] {
  return val
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [timePart, ...labelParts] = line.split('|');
      return {
        time: (timePart ?? '00:00').trim(),
        label: (labelParts.join('|') || timePart || 'فقرة').trim(),
      };
    });
}

const BOOK_PALETTE_LABELS: { key: BookCoverPalette; label: string; bg: string }[] = [
  { key: 'auto', label: 'تلقائي (متدرج حسب الترتيب)', bg: '#142D46' },
  { key: 'lapis', label: 'كحلي لازوردي', bg: '#142D46' },
  { key: 'emerald', label: 'أخضر زمردي', bg: '#13342C' },
  { key: 'crimson', label: 'عنابي تراثي', bg: '#4C1C24' },
  { key: 'amber', label: 'بني جلدي دافئ', bg: '#4A321F' },
  { key: 'obsidian', label: 'أسود فاخر', bg: '#222831' },
];

function getBookCoverSrc(book: ScholarBookItem) {
  const custom = sanitizeImageSrc(book.coverImageUrl);
  if (custom) return custom;
  if (book.coverImageKey && book.coverImageKey !== 'none') {
    return resolveArchiveImage(book.coverImageKey);
  }
  return null;
}

const ALLOWED_IMAGE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);
const MAX_COVER_BYTES = 5 * 1024 * 1024;

function getBookSwatchColor(book: ScholarBookItem, idx = 0) {
  const paletteMap: Record<Exclude<BookCoverPalette, 'auto'>, string> = {
    lapis: '#142D46',
    emerald: '#13342C',
    crimson: '#4C1C24',
    amber: '#4A321F',
    obsidian: '#222831',
  };
  if (book.coverPaletteKey && book.coverPaletteKey !== 'auto') {
    return paletteMap[book.coverPaletteKey];
  }
  const list = ['#142D46', '#13342C', '#4C1C24', '#4A321F', '#222831'];
  return list[idx % list.length];
}

function compressBookCoverImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!ALLOWED_IMAGE_MIMES.has(file.type)) {
      reject(new Error('صيغة الصورة غير مدعومة. يُسمح فقط بـ PNG أو JPEG أو WebP أو GIF.'));
      return;
    }
    if (file.size > MAX_COVER_BYTES) {
      reject(new Error('حجم الصورة يتجاوز الحد الأقصى المسموح به (٥ ميجابايت).'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة'));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('تعذر معالجة الصورة المختارة'));
      img.onload = () => {
        const maxW = 480;
        const maxH = 640;
        const scale = Math.min(1, maxW / img.width, maxH / img.height);
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result ?? ''));
          return;
        }
        ctx.fillStyle = '#0A1622';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = String(reader.result ?? '');
    };
    reader.readAsDataURL(file);
  });
}

export default function AdminContentCrud({
  section,
  cms,
  saving,
  onSaveState,
}: AdminContentCrudProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [bioTab, setBioTab] = useState<BioSubTab>('stages');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Generic modal editor states per type
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [editStage, setEditStage] = useState<BioStageItem | null>(null);
  const [editStation, setEditStation] = useState<JourneyStationItem | null>(null);
  const [editMentor, setEditMentor] = useState<MentorItem | null>(null);
  const [editInstitution, setEditInstitution] = useState<InstitutionItem | null>(null);
  const [editAgency, setEditAgency] = useState<AgencyItem | null>(null);
  const [editAudio, setEditAudio] = useState<AudioLectureItem | null>(null);
  const [editVideo, setEditVideo] = useState<YouTubeVideoItem | null>(null);
  const [videoChaptersText, setVideoChaptersText] = useState('');
  const [editSermon, setEditSermon] = useState<FridaySermonItem | null>(null);
  const [editBook, setEditBook] = useState<ScholarBookItem | null>(null);
  const [editGallery, setEditGallery] = useState<GalleryPlateItem | null>(null);
  const [editQA, setEditQA] = useState<QAEntryItem | null>(null);
  const [listTextBuffer, setListTextBuffer] = useState('');
  const [modalError, setModalError] = useState('');
  const [uploadError, setUploadError] = useState('');

  const meta = SECTION_META[section];
  const q = searchQuery.trim();

  const handleOpenAdd = () => {
    setIsNewRecord(true);
    setConfirmDeleteId(null);
    setModalError('');
    setUploadError('');

    if (section === 'bio') {
      if (bioTab === 'stages') {
        setListTextBuffer('');
        setEditStage({
          id: `stage-${Date.now()}`,
          period: '٢٠٢٦',
          title: '',
          location: '',
          summary: '',
          highlights: [],
        });
      } else if (bioTab === 'stations') {
        setEditStation({
          id: `st-${Date.now()}`,
          city: '',
          year: '',
          stageId: cms.bioStages[0]?.id ?? 'stage-1',
          imageKey: 'scholarPortrait',
          caption: '',
        });
      } else if (bioTab === 'mentors') {
        setEditMentor({
          id: `mnt-${Date.now()}`,
          name: '',
          hawza: '',
          subjects: '',
          period: '',
        });
      } else if (bioTab === 'institutions') {
        setEditInstitution({
          id: `inst-${Date.now()}`,
          name: '',
          location: '',
          role: '',
        });
      } else {
        setEditAgency({
          id: `ag-${Date.now()}`,
          marjaName: '',
          scope: '',
          details: '',
        });
      }
      return;
    }

    if (section === 'audio') {
      setListTextBuffer('');
      setEditAudio({
        id: `aud-${Date.now()}`,
        streamCode: '00001',
        title: '',
        category: 'الأخلاق والسلوك',
        sourcePlatform: 'صوت الشيعة (ShiaVoice)',
        durationSec: 1800,
        durationLabel: '٣٠:٠٠',
        year: 'محاضرة صوتية',
        summary: '',
        keyPoints: [],
        streamUrl: 'https://shiavoice.com/save-00001.mp3',
        shiaVoiceUrl: 'https://shiavoice.com/cat-1622.html',
      });
      return;
    }

    if (section === 'videos') {
      setVideoChaptersText('00:00 | المقدمة والمدخل\n15:00 | المحور الرئيسي');
      setEditVideo({
        id: `vid-${Date.now()}`,
        title: '',
        series: 'شرح خطبة المتقين',
        channel: 'القناة الرسمية للعلامة المهتدي',
        duration: '٣٥:٠٠',
        episodeLabel: 'محاضرة جديدة',
        description: '',
        chapters: [
          { time: '00:00', label: 'المقدمة والمدخل' },
          { time: '15:00', label: 'المحور الرئيسي' },
        ],
        imageKey: 'minbarSermon',
        youtubeSearchUrl: 'https://www.youtube.com/',
      });
      return;
    }

    if (section === 'sermons') {
      setListTextBuffer('');
      setEditSermon({
        id: `srm-${Date.now()}`,
        number: `الخطبة ${cms.fridaySermons.length + 1}`,
        title: '',
        topic: 'الأخلاق العامة',
        mosque: 'مسجد الرسول الأعظم (ص) — المحرق',
        hijriDate: '١٤٤٧هـ',
        gregorianDate: '٢٠٢٦م',
        firstSermonSummary: '',
        secondSermonSummary: '',
        fullExcerpts: [],
      });
      return;
    }

    if (section === 'books') {
      setListTextBuffer('');
      setEditBook({
        id: `book-${Date.now()}`,
        title: '',
        category: 'الفكر والعقيدة',
        volumesOrPages: 'مجلد واحد',
        yearOrEdition: 'طبعة جديدة',
        synopsis: '',
        topics: [],
        searchUrl: 'https://www.google.com/search?q=',
        featured: false,
        coverPaletteKey: 'auto',
        coverImageKey: 'none',
        coverImageUrl: '',
      });
      return;
    }

    if (section === 'gallery') {
      setEditGallery({
        id: `gal-${Date.now()}`,
        figureNumber: `لوحة ${cms.gallery.length + 1}`,
        title: '',
        caption: '',
        location: 'مملكة البحرين',
        category: 'بورتريه',
        imageKey: 'scholarPortrait',
        aspectClass: 'aspect-[4/3]',
        focusTop: true,
      });
      return;
    }

    if (section === 'qa') {
      setEditQA({
        id: `qa-${Date.now()}`,
        question: '',
        category: 'الشباب والأسرة',
        answer: '',
        reference: 'أرشيف الأسئلة والفتاوى',
      });
    }
  };

  // Filtered lists
  const filteredAudio = useMemo(
    () =>
      cms.audioLectures.filter(
        (a) => !q || a.title.includes(q) || a.category.includes(q)
      ),
    [cms.audioLectures, q]
  );
  const filteredVideos = useMemo(
    () =>
      cms.youtubeVideos.filter(
        (v) => !q || v.title.includes(q) || v.series.includes(q)
      ),
    [cms.youtubeVideos, q]
  );
  const filteredSermons = useMemo(
    () =>
      cms.fridaySermons.filter(
        (s) => !q || s.title.includes(q) || s.mosque.includes(q)
      ),
    [cms.fridaySermons, q]
  );
  const filteredBooks = useMemo(
    () =>
      cms.books.filter(
        (b) => !q || b.title.includes(q) || b.category.includes(q)
      ),
    [cms.books, q]
  );
  const filteredGallery = useMemo(
    () =>
      cms.gallery.filter(
        (g) => !q || g.title.includes(q) || g.location.includes(q)
      ),
    [cms.gallery, q]
  );
  const filteredQA = useMemo(
    () =>
      cms.qaItems.filter(
        (qa) => !q || qa.question.includes(q) || qa.category.includes(q)
      ),
    [cms.qaItems, q]
  );

  const closeAllModals = () => {
    setEditStage(null);
    setEditStation(null);
    setEditMentor(null);
    setEditInstitution(null);
    setEditAgency(null);
    setEditAudio(null);
    setEditVideo(null);
    setEditSermon(null);
    setEditBook(null);
    setEditGallery(null);
    setEditQA(null);
    setModalError('');
    setUploadError('');
  };

  // Delete helper
  const renderDeleteControl = (id: string, onConfirm: () => void) =>
    confirmDeleteId === id ? (
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onConfirm}
          className="cursor-pointer rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white"
        >
          تأكيد الحذف
        </button>
        <button
          type="button"
          onClick={() => setConfirmDeleteId(null)}
          className="cursor-pointer rounded-lg border border-[#D1D5DB] bg-white px-2 py-1 text-[11px]"
        >
          إلغاء
        </button>
      </div>
    ) : (
      <button
        type="button"
        onClick={() => setConfirmDeleteId(id)}
        aria-label="حذف"
        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-rose-600 hover:border-rose-300"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    );

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs sm:p-6">
        <div>
          <h1 className="text-xl font-extrabold text-[#111827]">{meta.title}</h1>
          <p className="mt-1 text-xs text-[#6B7280]">{meta.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#D4A338] px-4 py-2.5 text-xs font-extrabold text-[#0A3634] transition-colors hover:bg-[#C6952B]"
        >
          <Plus className="h-4 w-4" />
          <span>{meta.addLabel}</span>
        </button>
      </div>

      {/* Sub-tabs for BIO OR Search Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-xs sm:flex-row sm:items-center">
        {section === 'bio' ? (
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { key: 'stages', label: `المراحل الزمنية (${cms.bioStages.length})` },
                { key: 'stations', label: `المحطات الجغرافية (${cms.bioStations.length})` },
                { key: 'mentors', label: `المشايخ والأساتذة (${cms.mentors.length})` },
                { key: 'institutions', label: `المؤسسات (${cms.institutions.length})` },
                { key: 'agencies', label: `وكالات المراجع (${(cms.agencies ?? []).length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setBioTab(tab.key)}
                className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                  bioTab === tab.key
                    ? 'bg-[#0A3634] text-white'
                    : 'bg-[#F3F4F6] text-[#4B5563] hover:bg-[#E5E7EB]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        ) : (
          <div className="text-xs font-bold text-[#0A3634] tabular-nums">
            {section === 'audio' && `إجمالي الصوتيات: ${filteredAudio.length}`}
            {section === 'videos' && `إجمالي المرئيات: ${filteredVideos.length}`}
            {section === 'sermons' && `إجمالي خطب الجمعة: ${filteredSermons.length}`}
            {section === 'books' && `إجمالي المؤلفات: ${filteredBooks.length}`}
            {section === 'gallery' && `إجمالي اللوحات: ${filteredGallery.length}`}
            {section === 'qa' && `إجمالي الأسئلة المنشورة: ${filteredQA.length}`}
          </div>
        )}

        {section !== 'bio' && (
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث داخل هذا القسم..."
              className="w-full rounded-xl border border-[#D1D5DB] bg-[#F9FAFB] py-2 pr-9 pl-3 text-xs focus:border-[#0A3634] focus:bg-white focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* SECTION LISTS */}
      {section === 'bio' && bioTab === 'stages' && (
        <div className="grid grid-cols-1 gap-4">
          {cms.bioStages.map((stage) => (
            <div
              key={stage.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs sm:flex-row sm:items-start"
            >
              <div>
                <span className="text-xs font-bold text-[#D4A338] tabular-nums">
                  {stage.period} · {stage.location}
                </span>
                <h2 className="mt-1 text-base font-extrabold text-[#111827]">
                  {stage.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">
                  {stage.summary}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsNewRecord(false);
                    setListTextBuffer(stage.highlights.join('\n'));
                    setEditStage(stage);
                  }}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#0A3634]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                {renderDeleteControl(stage.id, async () => {
                  setConfirmDeleteId(null);
                  await onSaveState(
                    {
                      ...cms,
                      bioStages: cms.bioStages.filter((s) => s.id !== stage.id),
                    },
                    {
                      action: 'حذف مرحلة من السيرة',
                      section: 'السيرة الذاتية',
                      details: stage.title,
                      kind: 'delete',
                    }
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {section === 'bio' && bioTab === 'stations' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {cms.bioStations.map((st) => (
            <div
              key={st.id}
              className="flex items-center justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-xs"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-[#0A3634]">
                  <ArchivePicture
                    src={resolveArchiveImage(st.imageKey, st.customImageUrl)}
                    alt={st.city}
                    fill
                    sizes="80px"
                    className="object-cover object-top"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#D4A338] tabular-nums">
                    {st.year}
                  </div>
                  <div className="truncate text-sm font-extrabold text-[#111827]">
                    {st.city}
                  </div>
                  <div className="line-clamp-1 text-xs text-[#6B7280]">
                    {st.caption}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsNewRecord(false);
                    setEditStation(st);
                  }}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#0A3634]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                {renderDeleteControl(st.id, async () => {
                  setConfirmDeleteId(null);
                  await onSaveState(
                    {
                      ...cms,
                      bioStations: cms.bioStations.filter((x) => x.id !== st.id),
                    },
                    {
                      action: 'حذف محطة جغرافية',
                      section: 'السيرة الذاتية',
                      details: st.city,
                      kind: 'delete',
                    }
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {section === 'bio' && bioTab === 'mentors' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {cms.mentors.map((mentor) => (
            <div
              key={mentor.id}
              className="flex items-start justify-between gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-xs"
            >
              <div>
                <h3 className="text-sm font-extrabold text-[#111827]">
                  {mentor.name}
                </h3>
                <p className="mt-1 text-xs text-[#4B5563]">
                  {mentor.hawza} · {mentor.subjects}
                </p>
                <span className="mt-1 inline-block text-[11px] font-bold text-[#0A3634] tabular-nums">
                  {mentor.period}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsNewRecord(false);
                    setEditMentor(mentor);
                  }}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#0A3634]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                {renderDeleteControl(mentor.id, async () => {
                  setConfirmDeleteId(null);
                  await onSaveState(
                    {
                      ...cms,
                      mentors: cms.mentors.filter((m) => m.id !== mentor.id),
                    },
                    {
                      action: 'حذف اسم أستاذ',
                      section: 'المشايخ والأساتذة',
                      details: mentor.name,
                      kind: 'delete',
                    }
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {section === 'bio' && bioTab === 'institutions' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {cms.institutions.map((inst) => (
            <div
              key={inst.id}
              className="flex items-start justify-between gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-xs"
            >
              <div>
                <h3 className="text-sm font-extrabold text-[#111827]">
                  {inst.name}
                </h3>
                <p className="mt-0.5 text-xs font-bold text-[#D4A338]">
                  {inst.location}
                </p>
                <p className="mt-1 text-xs text-[#4B5563]">{inst.role}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsNewRecord(false);
                    setEditInstitution(inst);
                  }}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#0A3634]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                {renderDeleteControl(inst.id, async () => {
                  setConfirmDeleteId(null);
                  await onSaveState(
                    {
                      ...cms,
                      institutions: cms.institutions.filter(
                        (i) => i.id !== inst.id
                      ),
                    },
                    {
                      action: 'حذف مؤسسة',
                      section: 'المؤسسات',
                      details: inst.name,
                      kind: 'delete',
                    }
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {section === 'bio' && bioTab === 'agencies' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {(cms.agencies ?? []).map((agency) => (
            <div
              key={agency.id}
              className="flex items-start justify-between gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-xs"
            >
              <div>
                <h3 className="text-sm font-extrabold text-[#111827]">
                  {agency.marjaName}
                </h3>
                <p className="mt-0.5 text-xs font-bold text-[#D4A338]">
                  {agency.scope}
                </p>
                <p className="mt-1 text-xs text-[#4B5563]">{agency.details}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsNewRecord(false);
                    setEditAgency(agency);
                  }}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#0A3634]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                {renderDeleteControl(agency.id, async () => {
                  setConfirmDeleteId(null);
                  await onSaveState(
                    {
                      ...cms,
                      agencies: (cms.agencies ?? []).filter(
                        (a) => a.id !== agency.id
                      ),
                    },
                    {
                      action: 'حذف وكالة مرجعية',
                      section: 'وكالات المراجع',
                      details: agency.marjaName,
                      kind: 'delete',
                    }
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {section === 'audio' && (
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] text-[#6B7280]">
                  <th className="py-3 font-bold">عنوان المحاضرة</th>
                  <th className="py-3 font-bold">التصنيف</th>
                  <th className="py-3 font-bold">المدة</th>
                  <th className="py-3 font-bold">الرمز</th>
                  <th className="py-3 text-left font-bold">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6]">
                {filteredAudio.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F9FAFB]">
                    <td className="py-3.5 font-bold text-[#111827]">{item.title}</td>
                    <td className="py-3.5 text-[#4B5563]">{item.category}</td>
                    <td className="py-3.5 tabular-nums text-[#4B5563]">
                      {item.durationLabel}
                    </td>
                    <td className="py-3.5 font-mono text-[#6B7280]">
                      {item.streamCode}
                    </td>
                    <td className="py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setIsNewRecord(false);
                            setListTextBuffer(item.keyPoints.join('\n'));
                            setEditAudio(item);
                          }}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#0A3634]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        {renderDeleteControl(item.id, async () => {
                          setConfirmDeleteId(null);
                          await onSaveState(
                            {
                              ...cms,
                              audioLectures: cms.audioLectures.filter(
                                (a) => a.id !== item.id
                              ),
                            },
                            {
                              action: 'حذف محاضرة صوتية',
                              section: 'الصوتيات',
                              details: item.title,
                              kind: 'delete',
                            }
                          );
                        })}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === 'videos' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredVideos.map((vid) => (
            <div
              key={vid.id}
              className="flex items-center justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-xs"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-[#0A3634]">
                  <ArchivePicture
                    src={resolveArchiveImage(vid.imageKey, vid.customImageUrl)}
                    alt={vid.title}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] font-bold text-[#D4A338] tabular-nums">
                    {vid.series} · {vid.duration}
                  </span>
                  <h3 className="line-clamp-1 text-sm font-extrabold text-[#111827]">
                    {vid.title}
                  </h3>
                  <p className="line-clamp-1 text-xs text-[#6B7280]">
                    {vid.channel}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsNewRecord(false);
                    setVideoChaptersText(chaptersToText(vid.chapters));
                    setEditVideo(vid);
                  }}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#0A3634]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                {renderDeleteControl(vid.id, async () => {
                  setConfirmDeleteId(null);
                  await onSaveState(
                    {
                      ...cms,
                      youtubeVideos: cms.youtubeVideos.filter(
                        (v) => v.id !== vid.id
                      ),
                    },
                    {
                      action: 'حذف مادة مرئية',
                      section: 'المرئيات',
                      details: vid.title,
                      kind: 'delete',
                    }
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {section === 'sermons' && (
        <div className="grid grid-cols-1 gap-4">
          {filteredSermons.map((sermon) => (
            <div
              key={sermon.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs sm:flex-row sm:items-start"
            >
              <div>
                <span className="text-xs font-bold text-[#D4A338] tabular-nums">
                  {sermon.number} · {sermon.hijriDate} · {sermon.topic}
                </span>
                <h3 className="mt-1 text-base font-extrabold text-[#111827]">
                  {sermon.title}
                </h3>
                <p className="mt-1 text-xs text-[#6B7280]">{sermon.mosque}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsNewRecord(false);
                    setListTextBuffer(sermon.fullExcerpts.join('\n'));
                    setEditSermon(sermon);
                  }}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#0A3634]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                {renderDeleteControl(sermon.id, async () => {
                  setConfirmDeleteId(null);
                  await onSaveState(
                    {
                      ...cms,
                      fridaySermons: cms.fridaySermons.filter(
                        (s) => s.id !== sermon.id
                      ),
                    },
                    {
                      action: 'حذف خطبة جمعة',
                      section: 'خطب الجمعة',
                      details: sermon.title,
                      kind: 'delete',
                    }
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {section === 'books' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredBooks.map((book, idx) => {
            const coverSrc = getBookCoverSrc(book);
            return (
              <div
                key={book.id}
                className="flex items-start justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className="relative aspect-[3/4] w-14 shrink-0 overflow-hidden rounded-lg border border-[#D4A338]/50 shadow-xs"
                    style={{ backgroundColor: getBookSwatchColor(book, idx) }}
                  >
                    {coverSrc ? (
                      <ArchivePicture
                        src={coverSrc}
                        alt={book.title}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col justify-between p-1.5 text-[8px] font-bold text-[#F8F4EC]">
                        <span className="text-[#E2B974] tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="line-clamp-3 leading-tight">
                          {book.title}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-[#0A3634]">
                      {book.category} ·{' '}
                      <span className="text-[#6B7280]">{book.volumesOrPages}</span>
                    </span>
                    <h3 className="mt-1 text-base font-extrabold text-[#111827]">
                      {book.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#4B5563]">
                      {book.synopsis}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setIsNewRecord(false);
                      setListTextBuffer(book.topics.join('\n'));
                      setEditBook({
                        coverPaletteKey: 'auto',
                        coverImageKey: 'none',
                        coverImageUrl: '',
                        ...book,
                      });
                    }}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#0A3634]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  {renderDeleteControl(book.id, async () => {
                    setConfirmDeleteId(null);
                    await onSaveState(
                      {
                        ...cms,
                        books: cms.books.filter((b) => b.id !== book.id),
                      },
                      {
                        action: 'حذف كتاب من الخزانة',
                        section: 'الكتب والمؤلفات',
                        details: book.title,
                        kind: 'delete',
                      }
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {section === 'gallery' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredGallery.map((plate) => (
            <div
              key={plate.id}
              className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-xs"
            >
              <div className="relative aspect-[16/10] w-full bg-[#0A3634]">
                <ArchivePicture
                  src={resolveArchiveImage(plate.imageKey, plate.customImageUrl)}
                  alt={plate.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className={`object-cover ${
                    plate.focusTop ? 'object-top' : 'object-center'
                  }`}
                />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#D4A338]">
                  <span>{plate.figureNumber}</span>
                  <span>{plate.category}</span>
                </div>
                <h3 className="mt-1 line-clamp-1 text-sm font-extrabold text-[#111827]">
                  {plate.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-[#6B7280]">
                  {plate.caption}
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-[#F3F4F6] pt-3">
                  <span className="truncate text-[11px] text-[#6B7280]">
                    {plate.location}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setIsNewRecord(false);
                        setEditGallery(plate);
                      }}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#0A3634]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    {renderDeleteControl(plate.id, async () => {
                      setConfirmDeleteId(null);
                      await onSaveState(
                        {
                          ...cms,
                          gallery: cms.gallery.filter((g) => g.id !== plate.id),
                        },
                        {
                          action: 'حذف لوحة من ألبوم الصور',
                          section: 'ألبوم الصور',
                          details: plate.title,
                          kind: 'delete',
                        }
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {section === 'qa' && (
        <div className="space-y-3">
          {filteredQA.map((qa) => (
            <div
              key={qa.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs sm:flex-row sm:items-start"
            >
              <div>
                <span className="text-xs font-bold text-[#0A3634]">
                  {qa.category}
                </span>
                <h3 className="mt-1 text-base font-extrabold text-[#111827]">
                  {qa.question}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">
                  {qa.answer}
                </p>
                <p className="mt-2 text-[11px] font-semibold text-[#92400E]">
                  المرجع: {qa.reference}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsNewRecord(false);
                    setEditQA(qa);
                  }}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#0A3634]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                {renderDeleteControl(qa.id, async () => {
                  setConfirmDeleteId(null);
                  await onSaveState(
                    {
                      ...cms,
                      qaItems: cms.qaItems.filter((item) => item.id !== qa.id),
                    },
                    {
                      action: 'حذف سؤال من الأرشيف',
                      section: 'الأسئلة والفتاوى',
                      details: qa.question,
                      kind: 'delete',
                    }
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ==================== MODALS ==================== */}
      {/* Bio Stage Modal */}
      {editStage && (
        <ModalFrame
          title={isNewRecord ? 'إضافة مرحلة في السيرة' : 'تعديل مرحلة السيرة'}
          onClose={closeAllModals}
          onSubmit={async (e) => {
            e.preventDefault();
            const payload: BioStageItem = {
              ...editStage,
              highlights: linesToArray(listTextBuffer),
            };
            const next = isNewRecord
              ? [...cms.bioStages, payload]
              : cms.bioStages.map((s) => (s.id === payload.id ? payload : s));
            closeAllModals();
            await onSaveState(
              { ...cms, bioStages: next },
              {
                action: isNewRecord ? 'إضافة مرحلة سيرة' : 'تحديث مرحلة سيرة',
                section: 'السيرة الذاتية',
                details: payload.title,
                kind: isNewRecord ? 'create' : 'update',
              }
            );
          }}
          saving={saving}
        >
          <Field label="الفترة الزمنية" value={editStage.period} onChange={(v) => setEditStage({ ...editStage, period: v })} required />
          <Field label="العنوان" value={editStage.title} onChange={(v) => setEditStage({ ...editStage, title: v })} required />
          <Field label="الموقع الجغرافي" value={editStage.location} onChange={(v) => setEditStage({ ...editStage, location: v })} required />
          <TextArea label="الملخص التاريخي" value={editStage.summary} onChange={(v) => setEditStage({ ...editStage, summary: v })} rows={4} required />
          <TextArea label="أبرز المعالم والمنجزات (كل معلم في سطر)" value={listTextBuffer} onChange={setListTextBuffer} rows={4} />
        </ModalFrame>
      )}

      {/* Bio Station Modal */}
      {editStation && (
        <ModalFrame
          title={isNewRecord ? 'إضافة محطة جغرافية' : 'تعديل محطة جغرافية'}
          error={modalError}
          onClose={closeAllModals}
          onSubmit={async (e) => {
            e.preventDefault();
            const rawImg = editStation.customImageUrl?.trim() ?? '';
            let safeImg: string | undefined;
            if (rawImg) {
              const checked = sanitizeImageSrc(rawImg);
              if (!checked) {
                setModalError('رابط الصورة المخصص غير آمن. يُسمح فقط بروابط http/https أو مسارات نسبية صحيحة.');
                return;
              }
              safeImg = checked;
            }
            const payload = { ...editStation, customImageUrl: safeImg };
            const next = isNewRecord
              ? [...cms.bioStations, payload]
              : cms.bioStations.map((s) =>
                  s.id === payload.id ? payload : s
                );
            closeAllModals();
            await onSaveState(
              { ...cms, bioStations: next },
              {
                action: isNewRecord ? 'إضافة محطة جغرافية' : 'تحديث محطة جغرافية',
                section: 'السيرة الذاتية',
                details: payload.city,
                kind: isNewRecord ? 'create' : 'update',
              }
            );
          }}
          saving={saving}
        >
          <Field label="المدينة / المحطة" value={editStation.city} onChange={(v) => setEditStation({ ...editStation, city: v })} required />
          <Field label="السنة / الحقبة" value={editStation.year} onChange={(v) => setEditStation({ ...editStation, year: v })} required />
          <div>
            <label className="block text-xs font-semibold text-[#374151]">
              المرحلة المرتبطة
            </label>
            <select
              value={editStation.stageId}
              onChange={(e) =>
                setEditStation({ ...editStation, stageId: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2 text-sm focus:border-[#0A3634] focus:outline-none"
            >
              {cms.bioStages.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.period} — {s.title}
                </option>
              ))}
            </select>
          </div>
          <ImageSelector
            imageKey={editStation.imageKey}
            customImageUrl={editStation.customImageUrl}
            onChangeKey={(k) => setEditStation({ ...editStation, imageKey: k })}
            onChangeUrl={(u) =>
              setEditStation({ ...editStation, customImageUrl: u })
            }
          />
          <Field label="التعليق التوضيحي" value={editStation.caption} onChange={(v) => setEditStation({ ...editStation, caption: v })} required />
        </ModalFrame>
      )}

      {/* Mentor Modal */}
      {editMentor && (
        <ModalFrame
          title={isNewRecord ? 'إضافة شيخ / أستاذ' : 'تعديل بيانات الأستاذ'}
          onClose={closeAllModals}
          onSubmit={async (e) => {
            e.preventDefault();
            const next = isNewRecord
              ? [...cms.mentors, editMentor]
              : cms.mentors.map((m) => (m.id === editMentor.id ? editMentor : m));
            closeAllModals();
            await onSaveState(
              { ...cms, mentors: next },
              {
                action: isNewRecord ? 'إضافة أستاذ' : 'تحديث بيانات أستاذ',
                section: 'المشايخ والأساتذة',
                details: editMentor.name,
                kind: isNewRecord ? 'create' : 'update',
              }
            );
          }}
          saving={saving}
        >
          <Field label="اسم الشيخ أو الأستاذ" value={editMentor.name} onChange={(v) => setEditMentor({ ...editMentor, name: v })} required />
          <Field label="الحوزة العلمية" value={editMentor.hawza} onChange={(v) => setEditMentor({ ...editMentor, hawza: v })} required />
          <Field label="المواد والعلوم" value={editMentor.subjects} onChange={(v) => setEditMentor({ ...editMentor, subjects: v })} required />
          <Field label="المرحلة / الحقبة" value={editMentor.period} onChange={(v) => setEditMentor({ ...editMentor, period: v })} required />
        </ModalFrame>
      )}

      {/* Institution Modal */}
      {editInstitution && (
        <ModalFrame
          title={isNewRecord ? 'إضافة مؤسسة أو مسجد' : 'تعديل بيانات المؤسسة'}
          onClose={closeAllModals}
          onSubmit={async (e) => {
            e.preventDefault();
            const next = isNewRecord
              ? [...cms.institutions, editInstitution]
              : cms.institutions.map((i) =>
                  i.id === editInstitution.id ? editInstitution : i
                );
            closeAllModals();
            await onSaveState(
              { ...cms, institutions: next },
              {
                action: isNewRecord ? 'إضافة مؤسسة' : 'تحديث مؤسسة',
                section: 'المؤسسات',
                details: editInstitution.name,
                kind: isNewRecord ? 'create' : 'update',
              }
            );
          }}
          saving={saving}
        >
          <Field label="اسم المؤسسة أو المسجد" value={editInstitution.name} onChange={(v) => setEditInstitution({ ...editInstitution, name: v })} required />
          <Field label="الموقع" value={editInstitution.location} onChange={(v) => setEditInstitution({ ...editInstitution, location: v })} required />
          <TextArea label="الدور والمهام" value={editInstitution.role} onChange={(v) => setEditInstitution({ ...editInstitution, role: v })} rows={3} required />
        </ModalFrame>
      )}

      {/* Agency Modal */}
      {editAgency && (
        <ModalFrame
          title={isNewRecord ? 'إضافة وكالة مرجعية' : 'تعديل بيانات الوكالة المرجعية'}
          onClose={closeAllModals}
          onSubmit={async (e) => {
            e.preventDefault();
            const current = cms.agencies ?? [];
            const next = isNewRecord
              ? [...current, editAgency]
              : current.map((a) => (a.id === editAgency.id ? editAgency : a));
            closeAllModals();
            await onSaveState(
              { ...cms, agencies: next },
              {
                action: isNewRecord ? 'إضافة وكالة مرجعية' : 'تحديث وكالة مرجعية',
                section: 'وكالات المراجع',
                details: editAgency.marjaName,
                kind: isNewRecord ? 'create' : 'update',
              }
            );
          }}
          saving={saving}
        >
          <Field label="اسم المرجع الديني والوكالة" value={editAgency.marjaName} onChange={(v) => setEditAgency({ ...editAgency, marjaName: v })} required />
          <Field label="صفة ونطاق الوكالة" value={editAgency.scope} onChange={(v) => setEditAgency({ ...editAgency, scope: v })} required />
          <TextArea label="تفاصيل الوكالة والمهام الشرعية" value={editAgency.details} onChange={(v) => setEditAgency({ ...editAgency, details: v })} rows={3} required />
        </ModalFrame>
      )}

      {/* Audio Modal */}
      {editAudio && (
        <ModalFrame
          title={isNewRecord ? 'إضافة محاضرة صوتية' : 'تعديل المحاضرة الصوتية'}
          error={modalError}
          onClose={closeAllModals}
          onSubmit={async (e) => {
            e.preventDefault();
            const safeCode = sanitizeStreamCode(editAudio.streamCode);
            const safeStreamUrl = sanitizeHref(editAudio.streamUrl, '');
            const safeShiaVoiceUrl = sanitizeHref(editAudio.shiaVoiceUrl, '');
            if (!safeCode) {
              setModalError('رمز البث (Code) يجب أن يحتوي على حروف إنجليزية وأرقام فقط (من 3 إلى 24 خانة).');
              return;
            }
            if (!safeStreamUrl || !safeShiaVoiceUrl) {
              setModalError('روابط الصوت والمصدر يجب أن تكون روابط http/https صالحة.');
              return;
            }
            const payload: AudioLectureItem = {
              ...editAudio,
              streamCode: safeCode,
              streamUrl: safeStreamUrl,
              shiaVoiceUrl: safeShiaVoiceUrl,
              keyPoints: linesToArray(listTextBuffer),
            };
            const next = isNewRecord
              ? [payload, ...cms.audioLectures]
              : cms.audioLectures.map((a) => (a.id === payload.id ? payload : a));
            closeAllModals();
            await onSaveState(
              { ...cms, audioLectures: next },
              {
                action: isNewRecord ? 'إضافة صوتية جديدة' : 'تحديث محاضرة صوتية',
                section: 'الصوتيات',
                details: payload.title,
                kind: isNewRecord ? 'create' : 'update',
              }
            );
          }}
          saving={saving}
        >
          <Field label="عنوان المحاضرة" value={editAudio.title} onChange={(v) => setEditAudio({ ...editAudio, title: v })} required />
          <SelectField
            label="التصنيف"
            value={editAudio.category}
            options={[
              'الأخلاق والسلوك',
              'المجالس الحسينية',
              'التفسير والقرآن',
              'الأسرة والشباب',
            ]}
            onChange={(v) =>
              setEditAudio({
                ...editAudio,
                category: v as AudioLectureItem['category'],
              })
            }
          />
          <div className="grid grid-cols-2 gap-3">
            <Field label="المدة للعرض" value={editAudio.durationLabel} onChange={(v) => setEditAudio({ ...editAudio, durationLabel: v })} required />
            <Field label="رمز البث (Code)" value={editAudio.streamCode} onChange={(v) => setEditAudio({ ...editAudio, streamCode: v })} required dir="ltr" />
          </div>
          <Field label="رابط ملف الصوت (MP3)" value={editAudio.streamUrl} onChange={(v) => setEditAudio({ ...editAudio, streamUrl: v })} required dir="ltr" />
          <Field label="رابط المصدر (صوت الشيعة)" value={editAudio.shiaVoiceUrl} onChange={(v) => setEditAudio({ ...editAudio, shiaVoiceUrl: v })} required dir="ltr" />
          <TextArea label="ملخص المحاضرة" value={editAudio.summary} onChange={(v) => setEditAudio({ ...editAudio, summary: v })} rows={3} required />
          <TextArea label="أبرز المحاور (كل محور في سطر)" value={listTextBuffer} onChange={setListTextBuffer} rows={3} />
        </ModalFrame>
      )}

      {/* Video Modal */}
      {editVideo && (
        <ModalFrame
          title={isNewRecord ? 'إضافة مادة مرئية' : 'تعديل المادة المرئية'}
          error={modalError}
          onClose={closeAllModals}
          onSubmit={async (e) => {
            e.preventDefault();
            const safeYt = sanitizeHref(editVideo.youtubeSearchUrl, '');
            if (!safeYt) {
              setModalError('رابط يوتيوب غير صالح. يُسمح فقط بروابط http/https.');
              return;
            }
            const rawImg = editVideo.customImageUrl?.trim() ?? '';
            let safeImg: string | undefined;
            if (rawImg) {
              const checked = sanitizeImageSrc(rawImg);
              if (!checked) {
                setModalError('رابط الصورة المخصص غير آمن. يُسمح فقط بروابط http/https أو مسارات نسبية صحيحة.');
                return;
              }
              safeImg = checked;
            }
            const payload: YouTubeVideoItem = {
              ...editVideo,
              youtubeSearchUrl: safeYt,
              customImageUrl: safeImg,
              chapters: textToChapters(videoChaptersText),
            };
            const next = isNewRecord
              ? [payload, ...cms.youtubeVideos]
              : cms.youtubeVideos.map((v) => (v.id === payload.id ? payload : v));
            closeAllModals();
            await onSaveState(
              { ...cms, youtubeVideos: next },
              {
                action: isNewRecord ? 'إضافة مرئية جديدة' : 'تحديث مرئية يوتيوب',
                section: 'المرئيات',
                details: payload.title,
                kind: isNewRecord ? 'create' : 'update',
              }
            );
          }}
          saving={saving}
        >
          <Field label="عنوان المرئية" value={editVideo.title} onChange={(v) => setEditVideo({ ...editVideo, title: v })} required />
          <SelectField
            label="السلسلة"
            value={editVideo.series}
            options={[
              'شرح خطبة المتقين',
              'دقيقة من وقتك',
              'المجالس الحسينية',
              'التدبر القرآني',
            ]}
            onChange={(v) =>
              setEditVideo({
                ...editVideo,
                series: v as YouTubeVideoItem['series'],
              })
            }
          />
          <div className="grid grid-cols-2 gap-3">
            <Field label="وصف الحلقة" value={editVideo.episodeLabel} onChange={(v) => setEditVideo({ ...editVideo, episodeLabel: v })} required />
            <Field label="المدة" value={editVideo.duration} onChange={(v) => setEditVideo({ ...editVideo, duration: v })} required />
          </div>
          <Field label="القناة" value={editVideo.channel} onChange={(v) => setEditVideo({ ...editVideo, channel: v })} required />
          <Field label="رابط يوتيوب" value={editVideo.youtubeSearchUrl} onChange={(v) => setEditVideo({ ...editVideo, youtubeSearchUrl: v })} required dir="ltr" />
          <ImageSelector
            imageKey={editVideo.imageKey}
            customImageUrl={editVideo.customImageUrl}
            onChangeKey={(k) => setEditVideo({ ...editVideo, imageKey: k })}
            onChangeUrl={(u) => setEditVideo({ ...editVideo, customImageUrl: u })}
          />
          <TextArea label="النبذة التعريفية" value={editVideo.description} onChange={(v) => setEditVideo({ ...editVideo, description: v })} rows={3} required />
          <TextArea label="فهرس الدقائق (صيغة: 00:00 | العنوان)" value={videoChaptersText} onChange={setVideoChaptersText} rows={3} />
        </ModalFrame>
      )}

      {/* Sermon Modal */}
      {editSermon && (
        <ModalFrame
          title={isNewRecord ? 'إضافة خطبة جمعة' : 'تعديل خطبة الجمعة'}
          onClose={closeAllModals}
          onSubmit={async (e) => {
            e.preventDefault();
            const payload: FridaySermonItem = {
              ...editSermon,
              fullExcerpts: linesToArray(listTextBuffer),
            };
            const next = isNewRecord
              ? [payload, ...cms.fridaySermons]
              : cms.fridaySermons.map((s) => (s.id === payload.id ? payload : s));
            closeAllModals();
            await onSaveState(
              { ...cms, fridaySermons: next },
              {
                action: isNewRecord ? 'إضافة خطبة جمعة' : 'تحديث خطبة جمعة',
                section: 'خطب الجمعة',
                details: payload.title,
                kind: isNewRecord ? 'create' : 'update',
              }
            );
          }}
          saving={saving}
        >
          <div className="grid grid-cols-2 gap-3">
            <Field label="رقم الخطبة" value={editSermon.number} onChange={(v) => setEditSermon({ ...editSermon, number: v })} required />
            <SelectField
              label="المحور"
              value={editSermon.topic}
              options={[
                'الأخلاق العامة',
                'الأسرة والمجتمع',
                'الوحدة والتعايش',
                'المناسبات الإسلامية',
              ]}
              onChange={(v) =>
                setEditSermon({
                  ...editSermon,
                  topic: v as FridaySermonItem['topic'],
                })
              }
            />
          </div>
          <Field label="عنوان الخطبة" value={editSermon.title} onChange={(v) => setEditSermon({ ...editSermon, title: v })} required />
          <Field label="الجامع / المسجد" value={editSermon.mosque} onChange={(v) => setEditSermon({ ...editSermon, mosque: v })} required />
          <div className="grid grid-cols-2 gap-3">
            <Field label="التاريخ الهجري" value={editSermon.hijriDate} onChange={(v) => setEditSermon({ ...editSermon, hijriDate: v })} required />
            <Field label="التاريخ الميلادي" value={editSermon.gregorianDate} onChange={(v) => setEditSermon({ ...editSermon, gregorianDate: v })} required />
          </div>
          <TextArea label="ملخص الخطبة الأولى" value={editSermon.firstSermonSummary} onChange={(v) => setEditSermon({ ...editSermon, firstSermonSummary: v })} rows={2} required />
          <TextArea label="ملخص الخطبة الثانية" value={editSermon.secondSermonSummary} onChange={(v) => setEditSermon({ ...editSermon, secondSermonSummary: v })} rows={2} required />
          <TextArea label="مقتطفات الخطبة (كل فقرة في سطر)" value={listTextBuffer} onChange={setListTextBuffer} rows={4} />
        </ModalFrame>
      )}

      {/* Book Modal */}
      {editBook && (
        <ModalFrame
          title={isNewRecord ? 'إضافة كتاب جديد' : 'تعديل بيانات الكتاب'}
          error={modalError}
          onClose={closeAllModals}
          onSubmit={async (e) => {
            e.preventDefault();
            const safeSearch = sanitizeHref(editBook.searchUrl, '');
            if (!safeSearch) {
              setModalError('رابط البحث والتحميل غير صالح. يُسمح فقط بروابط http/https.');
              return;
            }
            const rawCover = editBook.coverImageUrl?.trim() ?? '';
            let safeCover: string | undefined;
            if (rawCover) {
              const checked = sanitizeImageSrc(rawCover);
              if (!checked) {
                setModalError('رابط غلاف الكتاب غير آمن. يُسمح فقط بروابط http/https أو الصور النقطية المرفوعة من الزر.');
                return;
              }
              safeCover = checked;
            }
            const payload: ScholarBookItem = {
              ...editBook,
              searchUrl: safeSearch,
              coverImageUrl: safeCover,
              topics: linesToArray(listTextBuffer),
            };
            const next = isNewRecord
              ? [payload, ...cms.books]
              : cms.books.map((b) => (b.id === payload.id ? payload : b));
            closeAllModals();
            await onSaveState(
              { ...cms, books: next },
              {
                action: isNewRecord ? 'إضافة كتاب جديد' : 'تحديث بيانات كتاب',
                section: 'الكتب والمؤلفات',
                details: payload.title,
                kind: isNewRecord ? 'create' : 'update',
              }
            );
          }}
          saving={saving}
        >
          <Field label="عنوان الكتاب" value={editBook.title} onChange={(v) => setEditBook({ ...editBook, title: v })} required />
          <SelectField
            label="التصنيف"
            value={editBook.category}
            options={[
              'الأخلاق والسير',
              'الفكر والعقيدة',
              'التفسير والقرآن',
              'التاريخ والتراجم',
              'الفقه والشباب',
            ]}
            onChange={(v) =>
              setEditBook({
                ...editBook,
                category: v as ScholarBookItem['category'],
              })
            }
          />
          <div className="grid grid-cols-2 gap-3">
            <Field label="المجلدات / الصفحات" value={editBook.volumesOrPages} onChange={(v) => setEditBook({ ...editBook, volumesOrPages: v })} required />
            <Field label="الطبعة / السنة" value={editBook.yearOrEdition} onChange={(v) => setEditBook({ ...editBook, yearOrEdition: v })} required />
          </div>
          <Field label="رابط البحث والتحميل" value={editBook.searchUrl} onChange={(v) => setEditBook({ ...editBook, searchUrl: v })} required dir="ltr" />

          {/* Book Cover & Image Manager */}
          <div className="space-y-3 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-3.5">
            <div className="flex items-start gap-3.5">
              <div
                className="relative aspect-[3/4] w-20 shrink-0 overflow-hidden rounded-lg border-2 border-[#C89B54]/60 shadow-sm"
                style={{ backgroundColor: getBookSwatchColor(editBook) }}
              >
                {getBookCoverSrc(editBook) ? (
                  <ArchivePicture
                    src={getBookCoverSrc(editBook)!}
                    alt={editBook.title || 'غلاف الكتاب'}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col justify-between p-2 text-[9px] font-bold text-[#F8F4EC]">
                    <span className="text-[#E2B974]">غلاف</span>
                    <span className="line-clamp-3 leading-snug">
                      {editBook.title || 'عنوان الكتاب'}
                    </span>
                    <span className="text-[7px] text-[#D5CEC0]">المهتدي</span>
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-2.5">
                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    لون الغلاف الجلدي
                  </label>
                  <select
                    value={editBook.coverPaletteKey ?? 'auto'}
                    onChange={(e) =>
                      setEditBook({
                        ...editBook,
                        coverPaletteKey: e.target.value as BookCoverPalette,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-1.5 text-xs focus:border-[#0A3634] focus:outline-none"
                  >
                    {BOOK_PALETTE_LABELS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    اختيار صورة غلاف من الأرشيف
                  </label>
                  <select
                    value={editBook.coverImageKey ?? 'none'}
                    onChange={(e) =>
                      setEditBook({
                        ...editBook,
                        coverImageKey: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-1.5 text-xs focus:border-[#0A3634] focus:outline-none"
                  >
                    <option value="none">بدون صورة (غلاف جلدي نصي)</option>
                    {IMAGE_ASSET_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#0A3634]/25 bg-white px-3 py-1.5 text-xs font-bold text-[#0A3634] transition-colors hover:bg-[#0A3634]/5">
                <Upload className="h-3.5 w-3.5" />
                <span>رفع صورة غلاف من الجهاز</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploadError('');
                    try {
                      const compressed = await compressBookCoverImage(file);
                      setEditBook((prev) =>
                        prev ? { ...prev, coverImageUrl: compressed } : prev
                      );
                    } catch (err) {
                      setUploadError(
                        err instanceof Error
                          ? err.message
                          : 'تعذر قبول الصورة المختارة.'
                      );
                    }
                    e.target.value = '';
                  }}
                />
              </label>

              {editBook.coverImageUrl?.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    setUploadError('');
                    setEditBook({
                      ...editBook,
                      coverImageUrl: '',
                      coverImageKey: 'none',
                    });
                  }}
                  className="cursor-pointer rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  إزالة الصورة
                </button>
              )}
            </div>
            {uploadError && (
              <p className="text-[11px] font-semibold text-rose-600">
                {uploadError}
              </p>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-[#6B7280]">
                أو رابط صورة غلاف خارجي مخصص (URL)
              </label>
              <input
                type="text"
                dir="ltr"
                value={editBook.coverImageUrl ?? ''}
                onChange={(e) =>
                  setEditBook({ ...editBook, coverImageUrl: e.target.value })
                }
                placeholder="https://... أو ارفع صورة من الزر أعلاه"
                className="mt-1 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-1.5 text-xs focus:border-[#0A3634] focus:outline-none"
              />
            </div>
          </div>

          <TextArea label="التعريف بالكتاب" value={editBook.synopsis} onChange={(v) => setEditBook({ ...editBook, synopsis: v })} rows={3} required />
          <TextArea label="أبرز المحاور (كل محور في سطر)" value={listTextBuffer} onChange={setListTextBuffer} rows={3} />
        </ModalFrame>
      )}

      {/* Gallery Modal */}
      {editGallery && (
        <ModalFrame
          title={isNewRecord ? 'إضافة لوحة صور' : 'تعديل لوحة الصور'}
          error={modalError}
          onClose={closeAllModals}
          onSubmit={async (e) => {
            e.preventDefault();
            const rawImg = editGallery.customImageUrl?.trim() ?? '';
            let safeImg: string | undefined;
            if (rawImg) {
              const checked = sanitizeImageSrc(rawImg);
              if (!checked) {
                setModalError('رابط الصورة المخصص غير آمن. يُسمح فقط بروابط http/https أو مسارات نسبية صحيحة.');
                return;
              }
              safeImg = checked;
            }
            const payload = { ...editGallery, customImageUrl: safeImg };
            const next = isNewRecord
              ? [payload, ...cms.gallery]
              : cms.gallery.map((g) => (g.id === payload.id ? payload : g));
            closeAllModals();
            await onSaveState(
              { ...cms, gallery: next },
              {
                action: isNewRecord ? 'إضافة لوحة إلى المعرض' : 'تحديث لوحة في المعرض',
                section: 'ألبوم الصور',
                details: payload.title,
                kind: isNewRecord ? 'create' : 'update',
              }
            );
          }}
          saving={saving}
        >
          <div className="grid grid-cols-2 gap-3">
            <Field label="رقم اللوحة" value={editGallery.figureNumber} onChange={(v) => setEditGallery({ ...editGallery, figureNumber: v })} required />
            <SelectField
              label="التصنيف"
              value={editGallery.category}
              options={['بورتريه', 'العمارة والمساجد', 'المكتبة والمخطوطات']}
              onChange={(v) =>
                setEditGallery({
                  ...editGallery,
                  category: v as GalleryPlateItem['category'],
                })
              }
            />
          </div>
          <Field label="عنوان اللوحة" value={editGallery.title} onChange={(v) => setEditGallery({ ...editGallery, title: v })} required />
          <Field label="الموقع" value={editGallery.location} onChange={(v) => setEditGallery({ ...editGallery, location: v })} required />
          <TextArea label="التعليق التوثيقي" value={editGallery.caption} onChange={(v) => setEditGallery({ ...editGallery, caption: v })} rows={2} required />
          <ImageSelector
            imageKey={editGallery.imageKey}
            customImageUrl={editGallery.customImageUrl}
            onChangeKey={(k) => setEditGallery({ ...editGallery, imageKey: k })}
            onChangeUrl={(u) => setEditGallery({ ...editGallery, customImageUrl: u })}
          />
          <label className="flex items-center gap-2 text-xs font-semibold text-[#374151]">
            <input
              type="checkbox"
              checked={!!editGallery.focusTop}
              onChange={(e) =>
                setEditGallery({ ...editGallery, focusTop: e.target.checked })
              }
            />
            <span>تركيز الإطار على الجزء العلوي (للبورتريه الشخصي)</span>
          </label>
        </ModalFrame>
      )}

      {/* QA Modal */}
      {editQA && (
        <ModalFrame
          title={isNewRecord ? 'إضافة سؤال وجواب' : 'تعديل السؤال والجواب'}
          onClose={closeAllModals}
          onSubmit={async (e) => {
            e.preventDefault();
            const next = isNewRecord
              ? [editQA, ...cms.qaItems]
              : cms.qaItems.map((qItem) =>
                  qItem.id === editQA.id ? editQA : qItem
                );
            closeAllModals();
            await onSaveState(
              { ...cms, qaItems: next },
              {
                action: isNewRecord ? 'إضافة سؤال وجواب' : 'تحديث سؤال وجواب',
                section: 'الأسئلة والفتاوى',
                details: editQA.question,
                kind: isNewRecord ? 'create' : 'update',
              }
            );
          }}
          saving={saving}
        >
          <SelectField
            label="مجال السؤال"
            value={editQA.category}
            options={[
              'الشباب والأسرة',
              'الأخلاق والآداب',
              'العقيدة والفكر',
              'المنبر والشعائر',
            ]}
            onChange={(v) =>
              setEditQA({ ...editQA, category: v as QAEntryItem['category'] })
            }
          />
          <TextArea label="نص السؤال" value={editQA.question} onChange={(v) => setEditQA({ ...editQA, question: v })} rows={2} required />
          <TextArea label="الإجابة المؤصلة" value={editQA.answer} onChange={(v) => setEditQA({ ...editQA, answer: v })} rows={4} required />
          <Field label="المرجع العلمي" value={editQA.reference} onChange={(v) => setEditQA({ ...editQA, reference: v })} required />
        </ModalFrame>
      )}
    </div>
  );
}

/* ---------- Reusable Form Helpers ---------- */
function ModalFrame({
  title,
  error,
  onClose,
  onSubmit,
  saving,
  children,
}: {
  title: string;
  error?: string;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  saving: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <form
        onSubmit={onSubmit}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-3">
          <h3 className="text-base font-extrabold text-[#111827]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1 text-[#6B7280] hover:bg-[#F3F4F6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        <div className="space-y-3.5">{children}</div>

        <div className="flex justify-end gap-2 border-t border-[#F3F4F6] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-[#D1D5DB] px-4 py-2 text-xs font-semibold text-[#374151]"
          >
            إلغاء
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#D4A338] px-5 py-2 text-xs font-extrabold text-[#0A3634] hover:bg-[#C6952B] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? 'جارٍ الحفظ...' : 'حفظ ونشر التعديل'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  required,
  dir,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  required?: boolean;
  dir?: 'ltr' | 'rtl';
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-[#374151]">{label}</label>
      <input
        type="text"
        required={required}
        dir={dir}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-[#F9FAFB] px-3.5 py-2 text-sm focus:border-[#0A3634] focus:bg-white focus:outline-none"
      />
    </div>
  );
}

function TextArea({
  label,
  value,
  onChange,
  rows = 3,
  required,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  rows?: number;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-[#374151]">{label}</label>
      <textarea
        rows={rows}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-[#F9FAFB] px-3.5 py-2 text-sm leading-relaxed focus:border-[#0A3634] focus:bg-white focus:outline-none"
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-[#374151]">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-[#F9FAFB] px-3.5 py-2 text-sm focus:border-[#0A3634] focus:outline-none"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}

function ImageSelector({
  imageKey,
  customImageUrl,
  onChangeKey,
  onChangeUrl,
}: {
  imageKey: string;
  customImageUrl?: string;
  onChangeKey: (k: string) => void;
  onChangeUrl: (u: string) => void;
}) {
  return (
    <div className="space-y-2.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-3">
      <div className="flex items-center gap-3">
        <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-[#0A3634]">
          <ArchivePicture
            src={resolveArchiveImage(imageKey, customImageUrl)}
            alt="معاينة الصورة"
            fill
            sizes="80px"
            className="object-cover object-top"
          />
        </div>
        <div className="flex-1">
          <label className="block text-xs font-semibold text-[#374151]">
            اختيار صورة من الأرشيف المحلي
          </label>
          <select
            value={imageKey}
            onChange={(e) => onChangeKey(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-1.5 text-xs focus:border-[#0A3634] focus:outline-none"
          >
            {IMAGE_ASSET_OPTIONS.map((opt) => (
              <option key={opt.key} value={opt.key}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-semibold text-[#6B7280]">
          أو رابط صورة خارجي مخصص (اختياري)
        </label>
        <input
          type="url"
          dir="ltr"
          value={customImageUrl ?? ''}
          onChange={(e) => onChangeUrl(e.target.value)}
          placeholder="https://..."
          className="mt-1 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-1.5 text-xs focus:border-[#0A3634] focus:outline-none"
        />
      </div>
    </div>
  );
}
