import type { StaticImageData } from 'next/image';
import { sanitizeImageSrc } from './url-safety';
import heroLibraryImg from '@/src/assets/images/hero_scholar_library_1796559518756.jpg';
import scholarPortraitImg from '@/src/assets/images/scholar_portrait_library_1796741169610.jpg';
import youthPortraitImg from '@/src/assets/images/scholar_youth_library_1796742521582.jpg';
import scholarRooftopImg from '@/src/assets/images/scholar_rooftop_restored_1796743146982.jpg';
import scholarReadingImg from '@/src/assets/images/scholar_reading_restored_1796769825888.jpg';
import scholarWritingImg from '@/src/assets/images/scholar_writing_cleanbox_1796770433858.jpg';
import bahrainMosqueImg from '@/src/assets/images/bahrain_mosque_courtyard_1796559519729.jpg';
import manuscriptBooksImg from '@/src/assets/images/islamic_manuscript_books_1796559520194.jpg';
import minbarSermonImg from '@/src/assets/images/minbar_friday_sermon_1796559519730.jpg';
import najafSeminaryImg from '@/src/assets/images/najaf_qom_seminary_1796559520537.jpg';

export const IMAGE_ASSET_OPTIONS: {
  key: string;
  label: string;
  asset: StaticImageData | string;
}[] = [
  { key: 'scholarPortrait', label: 'البورتريه الأرشيفي في المكتبة', asset: scholarPortraitImg },
  { key: 'youthPortrait', label: 'بورتريه الشباب في النجف الأشرف', asset: youthPortraitImg },
  { key: 'earlyPortrait', label: 'صورة بواكير طلب العلم', asset: '/assets/aistudio/PHOTO-2026-05-09-16-12-40_2_dc8179fb.jpg' },
  { key: 'scholarRooftop', label: 'النجف الأشرف — رحلة طلب العلم منذ الصغر', asset: scholarRooftopImg },
  { key: 'scholarReading', label: 'المطالعة والبحث في قم ومشهد', asset: scholarReadingImg },
  { key: 'scholarWriting', label: 'التأليف في المكتبة الخاصة — البحرين', asset: scholarWritingImg },
  { key: 'heroLibrary', label: 'رحاب المكتبة والمطالعة العلمية', asset: heroLibraryImg },
  { key: 'manuscriptBooks', label: 'نصوص ومخطوطات التفسير والتراجم', asset: manuscriptBooksImg },
  { key: 'bahrainMosque', label: 'عمارة المساجد البحرينية — المحرق', asset: bahrainMosqueImg },
  { key: 'minbarSermon', label: 'المنبر الحسيني وخطب الجمعة', asset: minbarSermonImg },
  { key: 'najafSeminary', label: 'أروقة الحوزة العلمية', asset: najafSeminaryImg },
];

const ASSET_MAP: Record<string, StaticImageData | string> = Object.fromEntries(
  IMAGE_ASSET_OPTIONS.map((item) => [item.key, item.asset])
);

export function resolveArchiveImage(
  imageKey: string,
  customImageUrl?: string
): StaticImageData | string {
  const safeCustom = sanitizeImageSrc(customImageUrl);
  if (safeCustom) return safeCustom;
  return ASSET_MAP[imageKey] ?? heroLibraryImg;
}
