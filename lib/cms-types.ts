export type AudioCategory =
  | 'الكل'
  | 'الأخلاق والسلوك'
  | 'المجالس الحسينية'
  | 'التفسير والقرآن'
  | 'الأسرة والشباب';

export type VideoSeries =
  | 'الكل'
  | 'شرح خطبة المتقين'
  | 'دقيقة من وقتك'
  | 'المجالس الحسينية'
  | 'التدبر القرآني';

export type SermonTopic =
  | 'الكل'
  | 'الأخلاق العامة'
  | 'الأسرة والمجتمع'
  | 'الوحدة والتعايش'
  | 'المناسبات الإسلامية';

export type BookCategory =
  | 'الكل'
  | 'الأخلاق والسير'
  | 'الفكر والعقيدة'
  | 'التفسير والقرآن'
  | 'التاريخ والتراجم'
  | 'الفقه والشباب';

export type BookCoverPalette =
  | 'auto'
  | 'lapis'
  | 'emerald'
  | 'crimson'
  | 'amber'
  | 'obsidian';

export type GalleryCategory =
  | 'الكل'
  | 'بورتريه'
  | 'العمارة والمساجد'
  | 'المكتبة والمخطوطات';

export type QACategory =
  | 'الكل'
  | 'الشباب والأسرة'
  | 'الأخلاق والآداب'
  | 'العقيدة والفكر'
  | 'المنبر والشعائر';

export interface BioStageItem {
  id: string;
  period: string;
  title: string;
  location: string;
  summary: string;
  highlights: string[];
}

export interface JourneyStationItem {
  id: string;
  city: string;
  year: string;
  stageId: string;
  imageKey: string;
  customImageUrl?: string;
  caption: string;
}

export interface MentorItem {
  id: string;
  name: string;
  hawza: string;
  subjects: string;
  period: string;
}

export interface InstitutionItem {
  id: string;
  name: string;
  location: string;
  role: string;
}

export interface AgencyItem {
  id: string;
  marjaName: string;
  scope: string;
  details: string;
}

export interface AudioLectureItem {
  id: string;
  streamCode: string;
  title: string;
  category: Exclude<AudioCategory, 'الكل'>;
  sourcePlatform: string;
  durationSec: number;
  durationLabel: string;
  year: string;
  summary: string;
  keyPoints: string[];
  streamUrl: string;
  shiaVoiceUrl: string;
}

export interface YouTubeVideoItem {
  id: string;
  title: string;
  series: Exclude<VideoSeries, 'الكل'>;
  channel: string;
  duration: string;
  episodeLabel: string;
  description: string;
  chapters: { time: string; label: string }[];
  imageKey: string;
  customImageUrl?: string;
  youtubeSearchUrl: string;
}

export interface FridaySermonItem {
  id: string;
  number: string;
  title: string;
  topic: Exclude<SermonTopic, 'الكل'>;
  mosque: string;
  hijriDate: string;
  gregorianDate: string;
  firstSermonSummary: string;
  secondSermonSummary: string;
  fullExcerpts: string[];
}

export interface ScholarBookItem {
  id: string;
  title: string;
  category: Exclude<BookCategory, 'الكل'>;
  volumesOrPages: string;
  yearOrEdition: string;
  synopsis: string;
  topics: string[];
  searchUrl: string;
  featured?: boolean;
  coverPaletteKey?: BookCoverPalette;
  coverImageKey?: string;
  coverImageUrl?: string;
}

export interface GalleryPlateItem {
  id: string;
  figureNumber: string;
  title: string;
  caption: string;
  location: string;
  category: Exclude<GalleryCategory, 'الكل'>;
  imageKey: string;
  customImageUrl?: string;
  aspectClass: string;
  focusTop?: boolean;
}

export interface QAEntryItem {
  id: string;
  question: string;
  category: Exclude<QACategory, 'الكل'>;
  answer: string;
  reference: string;
}

export interface NavMenuItem {
  id: string;
  label: string;
  href: string;
  placement: 'header' | 'footer' | 'portal';
  sub?: string;
  iconKey?: 'landmark' | 'headphones' | 'video' | 'mic' | 'book' | 'image' | 'help';
}

export interface HeroShowcaseEntry {
  id: string;
  label: string;
  caption: string;
  imageKey: string;
  customImageUrl?: string;
  isPortrait: boolean;
}

export interface CuratedQuoteEntry {
  id: string;
  text: string;
  source: string;
}

export interface SiteAppearanceSettings {
  siteBrandTitle: string;
  heroTopTagline: string;
  heroLine1: string;
  heroNameGold: string;
  heroNameSuffix: string;
  heroLead: string;
  footerLine1: string;
  footerNameGold: string;
  footerNameSuffix: string;
  footerDescription: string;
  footerCopyright: string;
  primaryColor: string;
  accentGoldColor: string;
  cacheVersion: number;
  lastCachePurgeAt: string;
}

export interface IncomingInquiryItem {
  id: string;
  senderName: string;
  category: Exclude<QACategory, 'الكل'>;
  question: string;
  submittedAt: string;
  status: 'جديد' | 'تمت المراجعة' | 'منشور';
  adminReply?: string;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  section: string;
  details: string;
  actor: string;
  timestamp: string;
  kind: 'create' | 'update' | 'delete' | 'cache' | 'inquiry';
}

export interface CmsState {
  settings: SiteAppearanceSettings;
  menus: NavMenuItem[];
  heroShowcases: HeroShowcaseEntry[];
  heroQuotes: CuratedQuoteEntry[];
  bioStages: BioStageItem[];
  bioStations: JourneyStationItem[];
  mentors: MentorItem[];
  institutions: InstitutionItem[];
  agencies: AgencyItem[];
  audioLectures: AudioLectureItem[];
  youtubeVideos: YouTubeVideoItem[];
  fridaySermons: FridaySermonItem[];
  books: ScholarBookItem[];
  gallery: GalleryPlateItem[];
  qaItems: QAEntryItem[];
  inquiries: IncomingInquiryItem[];
  auditLogs: AuditLogEntry[];
}
