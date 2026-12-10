import type { StaticImageData } from 'next/image';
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

export const ARCHIVE_IMAGES = {
  heroLibrary: heroLibraryImg,
  scholarPortrait: scholarPortraitImg,
  youthPortrait: youthPortraitImg,
  scholarRooftop: scholarRooftopImg,
  scholarReading: scholarReadingImg,
  scholarWriting: scholarWritingImg,
  bahrainMosque: bahrainMosqueImg,
  manuscriptBooks: manuscriptBooksImg,
  minbarSermon: minbarSermonImg,
  najafSeminary: najafSeminaryImg,
};

export interface BioStage {
  id: string;
  period: string;
  title: string;
  location: string;
  summary: string;
  highlights: string[];
}

export interface MentorItem {
  name: string;
  hawza: string;
  subjects: string;
  period: string;
}

export interface InstitutionItem {
  name: string;
  location: string;
  role: string;
}

export const BIOGRAPHY_STAGES: BioStage[] = [
  {
    id: 'early-najaf',
    period: '١٩٦٠م — ١٩٧٩م',
    title: 'المولد في المحرق والهجرة إلى النجف الأشرف',
    location: 'المحرق، البحرين · النجف الأشرف، العراق',
    summary:
      'وُلد سماحة العلامة الشيخ عبدالعظيم غلوم عباس درويش المهتدي البحراني في مدينة المحرق في ٢١ شوال ١٣٧٩هـ الموافق ١٨ أبريل ١٩٦٠م. نشأ في بيئة علمية وإيمانية، ثم هاجر في سن مبكرة عام ١٩٧٤م إلى حوزة النجف الأشرف لطلب العلوم الدينية قبل بلوغ الحلم، فنهل من معين المقدمات والسطوح وعلوم الحديث والتفسير والأخلاق، وعاد في أواخر السبعينيات ليؤم المصلين ويخطب في مساجد المحرق ولا سيما مسجد الرضا.',
    highlights: [
      'المولد في مدينة المحرق بالبحرين (٢١ شوال ١٣٧٩هـ / ١٨ أبريل ١٩٦٠م).',
      'الهجرة المبكرة إلى حوزة النجف الأشرف عام ١٩٧٤م لدراسة العلوم الشرعية.',
      'إصدار أول كتاب مطبوع له بعنوان «حقائق للتأمل» عام ١٩٧٨م وهو في سن الثامنة عشرة.',
      'إمامة الجماعة وإلقاء خطب الجمعة والدروس بين الصلاتين في مساجد المحرق.',
    ],
  },
  {
    id: 'exile-tabligh',
    period: '١٩٨٠م — ٢٠٠١م',
    title: 'سنوات المنفى والدراسات العليا والتبليغ العالمي',
    location: 'قم المقدسة · مشهد · الدنمارك · الهند وكينيا وسوريا',
    summary:
      'إثر مواقفه الدينية والوطنية، نُفي سماحته عن وطنه عام ١٩٨٠م، فواصل مسيرته العلمية في حوزات إيران؛ حيث حضر البحث الخارج في قم المقدسة، ودرس العقائد والمعارف الإسلامية في مشهد الرضا. كما انطلق في رحلات تبليغية واسعة شملت الهند وكينيا وسوريا وأوروبا، وأقام في مملكة الدنمارك مواصلاً الكتابة والتوجيه للجاليات المسلمة في الغرب.',
    highlights: [
      'حضور دروس البحث الخارج عند المرجع السيد محمد الشيرازي (١٩٨١–١٩٨٢م).',
      'دراسة العقائد والمعارف الإسلامية عند آية الله المرواريد في مشهد المقدسة (١٩٩٢–١٩٩٥م).',
      'نشاط تبليغي دولي في القارة الهندية وشرق أفريقيا (كينيا) وبلاد الشام والدول الإسكندنافية.',
      'تأليف سلسلة من الكتب التوجيهية للمغتربين أبرزها «أحكامك في البلاد الأجنبية».',
    ],
  },
  {
    id: 'return-institutions',
    period: '٢٠٠١م — الحاضر',
    title: 'العودة إلى البحرين وتأسيس المؤسسات العلمية',
    location: 'المحرق · عراد · مملكة البحرين',
    summary:
      'مع الانفراجة السياسية في البحرين عام ٢٠٠١م، عاد سماحة الشيخ عبدالعظيم المهتدي إلى مسقط رأسه بعد واحد وعشرين عاماً في الغربة، وكرّس جهوده لتأسيس الصروح العلمية والقرآنية والثقافية، مع مواصلة التأليف الغزير الذي تجاوز المائة مصنّف، وإحياء المنبر الحسيني وخطب الجمعة والتصدي لمعالجة قضايا الشباب والأخلاق الاجتماعية.',
    highlights: [
      'تأسيس حوزة خاتم الأنبياء (ص) العلمية في منطقة عراد بالمحرق.',
      'تأسيس جمعية أهل البيت (ع) ومكتبة غريب الطف العلمية.',
      'إنشاء مركز العترة لتحفيظ القرآن الكريم ورعاية النشء القرآني.',
      'تجاوز نتاجه العلمي المطبوع مائة كتاب ورسالة في التفسير والتاريخ والأخلاق والعقيدة.',
    ],
  },
];

export const MENTORS: MentorItem[] = [
  {
    name: 'آية الله العظمى السيد عبد الأعلى السبزواري',
    hawza: 'حوزة النجف الأشرف',
    subjects: 'علم الحديث والأخلاق والتفسير',
    period: '١٩٧٤م — ١٩٧٩م',
  },
  {
    name: 'آية الله السيد مرتضى الأصفهاني',
    hawza: 'حوزة النجف الأشرف',
    subjects: 'الفقه وأصول الفقه',
    period: 'حوزة النجف الأشرف',
  },
  {
    name: 'آية الله السيد أحمد المددي',
    hawza: 'حوزة النجف الأشرف',
    subjects: 'الدراسات الحوزوية والرجال',
    period: 'حوزة النجف الأشرف',
  },
  {
    name: 'آية الله السيد محمد كلانتر',
    hawza: 'حوزة النجف الأشرف',
    subjects: 'التاريخ الإسلامي والسطوح',
    period: 'حوزة النجف الأشرف',
  },
  {
    name: 'المرجع الديني السيد محمد الشيرازي',
    hawza: 'حوزة قم المقدسة',
    subjects: 'دروس البحث الخارج والفكر الإسلامي',
    period: '١٩٨١م — ١٩٨٢م',
  },
  {
    name: 'آية الله المرواريد',
    hawza: 'حوزة مشهد المقدسة',
    subjects: 'العقائد والمعارف الإسلامية',
    period: '١٩٩٢م — ١٩٩٥م',
  },
];

export const INSTITUTIONS: InstitutionItem[] = [
  {
    name: 'حوزة خاتم الأنبياء (ص)',
    location: 'عراد — المحرق',
    role: 'معهد لتدريس العلوم الدينية والفقهية وإعداد الخطباء والمبلغين.',
  },
  {
    name: 'مسجد الرسول الأعظم (ص)',
    location: 'مملكة البحرين',
    role: 'صرح عبادي ودعوي لإقامة الصلوات ودروس التوجيه والإرشاد الديني.',
  },
  {
    name: 'حسينية أهل البيت (ع)',
    location: 'المحرق — مملكة البحرين',
    role: 'منبر لإحياء المجالس الحسينية والوعظ الأسبوعي والفعاليات الدينية والثقافية.',
  },
  {
    name: 'جمعية أهل البيت (ع)',
    location: 'مملكة البحرين',
    role: 'مؤسسة ثقافية واجتماعية لإحياء المناسبات الدينية ونشر الوعي الرسالي.',
  },
  {
    name: 'مركز العترة لتحفيظ القرآن الكريم',
    location: 'المحرق — البحرين',
    role: 'تخريج حفظة كتاب الله وتدريس علوم التجويد والتفسير للناشئة.',
  },
  {
    name: 'مكتبة غريب الطف',
    location: 'البحرين',
    role: 'مكتبة مرجعية تضم آلاف المصادر الإسلامية والتراثية والمنبرية.',
  },
];

export type AudioCategory =
  | 'الكل'
  | 'الأخلاق والسلوك'
  | 'المجالس الحسينية'
  | 'التفسير والقرآن'
  | 'الأسرة والشباب';

export interface AudioLecture {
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

export const AUDIO_LECTURES: AudioLecture[] = [
  {
    id: 'sv-01',
    streamCode: 'Kb52b',
    title: 'التعامل الشرعي في الموقف',
    category: 'الأخلاق والسلوك',
    sourcePlatform: 'صوت الشيعة · محاضرات متفرقة',
    durationSec: 1388,
    durationLabel: '٢٣:٠٨',
    year: 'أرشيف صوت الشيعة',
    summary:
      'محاضرة توجيهية في ضوابط الموقف الشرعي والأخلاقي للمؤمن عند الفتن والأزمات، وضرورة تحكيم البصيرة والعقل والورع في الحكم على الأحداث.',
    keyPoints: [
      'معيار التكليف الشرعي في المواقف العامة والخاصة.',
      'اجتناب التسرع والعاطفة غير المنضبطة بالشرع.',
      'صيانة الدين وكرامة المؤمن عند الاختلاف.',
    ],
    streamUrl: 'https://shiavoice.com/stream-Kb52b',
    shiaVoiceUrl: 'https://shiavoice.com/play-Kb52b',
  },
  {
    id: 'sv-02',
    streamCode: 'KI2Vf',
    title: 'النقد بين الجائز منه والممنوع',
    category: 'الأخلاق والسلوك',
    sourcePlatform: 'صوت الشيعة · محاضرات متفرقة',
    durationSec: 2518,
    durationLabel: '٤١:٥٨',
    year: 'أرشيف صوت الشيعة',
    summary:
      'دراسة معمقة في الفرق الجوهري بين النقد العلمي البنّاء الهادف إلى الإصلاح وبين التسقيط والغيبة والتشهير المحرّم شرعاً.',
    keyPoints: [
      'ضوابط النصيحة والنقد الموضوعي للفكرة لا للشخص.',
      'خطورة التسقيط المعنوي وتفكيك الثقة في المجتمع.',
      'أدب الاختلاف وصيانة الأعراض في الكلمة والكتابة.',
    ],
    streamUrl: 'https://shiavoice.com/stream-KI2Vf',
    shiaVoiceUrl: 'https://shiavoice.com/play-KI2Vf',
  },
  {
    id: 'sv-03',
    streamCode: 'A7w80',
    title: 'محاسبة النفس بالنظرة الأخروية',
    category: 'الأخلاق والسلوك',
    sourcePlatform: 'صوت الشيعة · محاضرات متفرقة',
    durationSec: 1339,
    durationLabel: '٢٢:١٩',
    year: 'أرشيف صوت الشيعة',
    summary:
      'وقفة تربوية في منهجية محاسبة النفس يومياً، وكيف تصنع الرؤية الأخروية يقظة الضمير وتقوّم السلوك والنية في كل عمل.',
    keyPoints: [
      'معنى «حاسبوا أنفسكم قبل أن تحاسبوا» عملياً.',
      'تأثير استحضار الآخرة في تهذيب اللسان والقلب.',
      'الوقاية من الغفلة وتدارك التقصير بالتوبة الصادقة.',
    ],
    streamUrl: 'https://shiavoice.com/stream-A7w80',
    shiaVoiceUrl: 'https://shiavoice.com/play-A7w80',
  },
  {
    id: 'sv-04',
    streamCode: 'vsK6S',
    title: 'بناء شخصية العالم الرباني',
    category: 'الأخلاق والسلوك',
    sourcePlatform: 'صوت الشيعة · محاضرات متفرقة',
    durationSec: 2340,
    durationLabel: '٣٩:٠٠',
    year: 'أرشيف صوت الشيعة',
    summary:
      'بيان السمات الروحية والعلمية التي تميّز العالم الرباني العامل بعلمه، من الزهد والتواضع والورع إلى حمل همّ هداية الناس.',
    keyPoints: [
      'اقتران العلم النافع بتزكية النفس والإخلاص.',
      'الربانية في التعامل مع الناس وطلبة العلم.',
      'أثر القدوة العلمية في ترسيخ القيم الإيمانية.',
    ],
    streamUrl: 'https://shiavoice.com/stream-vsK6S',
    shiaVoiceUrl: 'https://shiavoice.com/play-vsK6S',
  },
  {
    id: 'sv-05',
    streamCode: 'gXCv6',
    title: 'معنى الذكر في القرآن الكريم',
    category: 'التفسير والقرآن',
    sourcePlatform: 'صوت الشيعة · الدروس القرآنية',
    durationSec: 1303,
    durationLabel: '٢١:٤٣',
    year: 'أرشيف صوت الشيعة',
    summary:
      'تأملات تفسيرية في مفهوم الذكر الإلهي في كتاب الله، وأنه يتجاوز الألفاظ اللسانية إلى حضور القلب والالتزام العملي بأمر الله.',
    keyPoints: [
      'دلالات الذكر في الآيات القرآنية المتعددة.',
      'أثر ذكر الله في طمأنينة القلب ودفع الوساوس.',
      'تحويل الذكر إلى وعي سلوكي في الحياة اليومية.',
    ],
    streamUrl: 'https://shiavoice.com/stream-gXCv6',
    shiaVoiceUrl: 'https://shiavoice.com/play-gXCv6',
  },
  {
    id: 'sv-06',
    streamCode: '1csBa',
    title: 'يا أيها الناس إنا خلقناكم من ذكر وأنثى وجعلناكم شعوباً وقبائل لتعارفوا',
    category: 'التفسير والقرآن',
    sourcePlatform: 'صوت الشيعة · الدروس القرآنية',
    durationSec: 2497,
    durationLabel: '٤١:٣٧',
    year: 'أرشيف صوت الشيعة',
    summary:
      'قراءة قرآنية في قاعدة التعارف والتعايش الإنساني، وميزان الكرامة والتفاضل عند الله بالتقوى لا بالعرق أو العصبية.',
    keyPoints: [
      'وحدة الأصل الإنساني في الخطاب القرآني.',
      'منهجية التعارف والتعاون بدل التنافر والتعصب.',
      'ميزان «إن أكرمكم عند الله أتقاكم» في بناء المجتمع.',
    ],
    streamUrl: 'https://shiavoice.com/stream-1csBa',
    shiaVoiceUrl: 'https://shiavoice.com/play-1csBa',
  },
  {
    id: 'sv-07',
    streamCode: 'fOMEK',
    title: 'النعم الإلهية وشكرها',
    category: 'التفسير والقرآن',
    sourcePlatform: 'صوت الشيعة · محاضرات متفرقة',
    durationSec: 1400,
    durationLabel: '٢٣:٢٠',
    year: 'أرشيف صوت الشيعة',
    summary:
      'استعراض لفيض النعم الإلهية الظاهرة والباطنة على الإنسان، وبيان مراتب الشكر القلبي واللساني والعملي في استدامة الفضل.',
    keyPoints: [
      'الالتفات إلى نعمتي الهداية والعقل فوق سائر النعم.',
      'حقيقة الشكر العملي بتوظيف النعم في طاعة الله.',
      'آثار الغفلة وكفران النعم على الفرد والمجتمع.',
    ],
    streamUrl: 'https://shiavoice.com/stream-fOMEK',
    shiaVoiceUrl: 'https://shiavoice.com/play-fOMEK',
  },
  {
    id: 'sv-08',
    streamCode: 'RMpwo',
    title: 'الإمام المهدي في القرآن الكريم',
    category: 'التفسير والقرآن',
    sourcePlatform: 'صوت الشيعة · التفسير الموضوعي',
    durationSec: 1296,
    durationLabel: '٢١:٣٦',
    year: 'أرشيف صوت الشيعة',
    summary:
      'بيان الآيات المباركة التي أشارت إليها الروايات المعتبرة في البشارة بدولة العدل الإلهي الموعودة على يد الإمام المهدي (عج).',
    keyPoints: [
      'السنن القرآنية في وراثة الأرض للصالحين.',
      'دلالات الوعد الإلهي بالتمكين والاستخلاف.',
      'مسؤولية المؤمن في الإعداد الأخلاقي لعصر الظهور.',
    ],
    streamUrl: 'https://shiavoice.com/stream-RMpwo',
    shiaVoiceUrl: 'https://shiavoice.com/play-RMpwo',
  },
  {
    id: 'sv-09',
    streamCode: 'HKuvU',
    title: 'الزهراء البتول قدوة الجميع',
    category: 'الأسرة والشباب',
    sourcePlatform: 'صوت الشيعة · محاضرات متفرقة',
    durationSec: 2755,
    durationLabel: '٤٥:٥٥',
    year: 'أرشيف صوت الشيعة',
    summary:
      'دراسة في الأبعاد التربوية والأسرية والاجتماعية لشخصية السيدة فاطمة الزهراء عليها السلام بوصفها أسوة جامعة للرجال والنساء والشباب.',
    keyPoints: [
      'بناء البيت النبوي على الإيثار والمودة والعبادة.',
      'الوعي الرسالي ودفاع السيدة الزهراء عن الحق.',
      'دروس تربوية للأسرة المسلمة والشباب المعاصر.',
    ],
    streamUrl: 'https://shiavoice.com/stream-HKuvU',
    shiaVoiceUrl: 'https://shiavoice.com/play-HKuvU',
  },
  {
    id: 'sv-10',
    streamCode: 'eDcXv',
    title: 'معرفة الخير والشر',
    category: 'الأسرة والشباب',
    sourcePlatform: 'صوت الشيعة · محاضرات متفرقة',
    durationSec: 1478,
    durationLabel: '٢٤:٣٨',
    year: 'أرشيف صوت الشيعة',
    summary:
      'توجيه شبابي وأسري حول التمييز الدقيق بين سبل الخير والشر، وكيف يحصّن الإنسان نفسه من التلبيس الفكري والأخلاقي.',
    keyPoints: [
      'أهمية البصيرة الشرعية في تقييم المواقف والأعمال.',
      'معرفة الشر لتوقّيه لا للوقوع فيه.',
      'دور الأسرة والبيئة الصالحة في تنمية الوعي الأخلاقي.',
    ],
    streamUrl: 'https://shiavoice.com/stream-eDcXv',
    shiaVoiceUrl: 'https://shiavoice.com/play-eDcXv',
  },
  {
    id: 'sv-11',
    streamCode: 'HVhVZ',
    title: 'ولادة الإمام علي بن الحسين عليهما السلام',
    category: 'المجالس الحسينية',
    sourcePlatform: 'صوت الشيعة · المناسبات الإسلامية',
    durationSec: 2013,
    durationLabel: '٣٣:٣٣',
    year: 'أرشيف صوت الشيعة',
    summary:
      'إضاءة على سيرة الإمام زين العابدين عليه السلام بعد واقعة كربلاء، ودور الصحيفة السجادية ورسالة الحقوق في حفظ الدين والنهضة الحسينية.',
    keyPoints: [
      'الرسالة الإعلامية والروحية للإمام السجاد بعد الطف.',
      'مضامين الدعاء والتربية الأخلاقية في الصحيفة السجادية.',
      'ثبات الخط الحسيني عبر العبادة والوعي.',
    ],
    streamUrl: 'https://shiavoice.com/stream-HVhVZ',
    shiaVoiceUrl: 'https://shiavoice.com/play-HVhVZ',
  },
  {
    id: 'sv-12',
    streamCode: 'Dy7V2',
    title: 'ولادة أبي الفضل العباس عليه السلام',
    category: 'المجالس الحسينية',
    sourcePlatform: 'صوت الشيعة · المناسبات الإسلامية',
    durationSec: 1596,
    durationLabel: '٢٦:٣٦',
    year: 'أرشيف صوت الشيعة',
    summary:
      'قراءة في مناقب قمر بني هاشم أبي الفضل العباس عليه السلام في البصيرة والوفاء والإيثار، واستخلاص الدروس من مواقفه يوم عاشوراء.',
    keyPoints: [
      'البصيرة النافذة والإيمان الصلب في شخصية العباس (ع).',
      'أسمى صور الوفاء والأخوة الصادقة في كربلاء.',
      'كيف نترجم الولاء لأبي الفضل العباس إلى خلق وعطاء.',
    ],
    streamUrl: 'https://shiavoice.com/stream-Dy7V2',
    shiaVoiceUrl: 'https://shiavoice.com/play-Dy7V2',
  },
];

export type VideoSeries =
  | 'الكل'
  | 'شرح خطبة المتقين'
  | 'دقيقة من وقتك'
  | 'المجالس الحسينية'
  | 'التدبر القرآني';

export interface YouTubeVideo {
  id: string;
  title: string;
  series: Exclude<VideoSeries, 'الكل'>;
  channel: string;
  duration: string;
  episodeLabel: string;
  description: string;
  chapters: { time: string; label: string }[];
  imageKey: keyof typeof ARCHIVE_IMAGES;
  youtubeSearchUrl: string;
}

export const YOUTUBE_VIDEOS: YouTubeVideo[] = [
  {
    id: 'yt-01',
    title: 'شرح خطبة المتقين لأمير المؤمنين (ع) — صفات المؤمن في السكينة والوقار',
    series: 'شرح خطبة المتقين',
    channel: 'يوتيوب · الدروس المعرفية والأخلاقية',
    duration: '٣٨:١٤',
    episodeLabel: 'المحاضرة ١ من السلسلة',
    description:
      'سلسلة دروس أسبوعية مسجلة يشرح فيها سماحة الشيخ خطبة همام المعروفة بخطبة المتقين في نهج البلاغة، مبيّناً المنهج العملي لتزكية النفس.',
    chapters: [
      { time: '٠٠:٠٠', label: 'مقدمة في سؤال همام بن شريح' },
      { time: '٠٨:٤٥', label: 'فمن علامة أحدهم أنك ترى له قوة في دين' },
      { time: '٢٢:١٠', label: 'التوازن بين الحزم في الحق واللين في المعاشرة' },
    ],
    imageKey: 'minbarSermon',
    youtubeSearchUrl:
      'https://www.youtube.com/results?search_query=%D8%B4%D8%B1%D8%AD+%D8%AE%D8%B7%D8%A8%D8%A9+%D8%A7%D9%84%D9%85%D8%AA%D9%82%D9%8A%D9%86+%D8%A7%D9%84%D8%B4%D9%8A%D8%AE+%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D8%B9%D8%B8%D9%8A%D9%85+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A',
  },
  {
    id: 'yt-02',
    title: 'برنامج دقيقة من وقتك — قيمة العمر واستثمار الفرص الإيمانية',
    series: 'دقيقة من وقتك',
    channel: 'يوتيوب · مقاطع توجيهية قصيرة',
    duration: '٠٤:٣٢',
    episodeLabel: 'الحلقة ١٤',
    description:
      'خواطر مركزة موجهة للشباب والعاملين حول حسن إدارة الوقت، وخطورة الغفلة عن النعم المتاحة قبل فوات الأوان.',
    chapters: [
      { time: '٠٠:٠٠', label: 'الوقت رأس مال الإنسان الحقيقي' },
      { time: '٠٢:٠٠', label: 'أثر الدقائق المهدرة في صناعة المستقبل' },
      { time: '٠٣:٣٠', label: 'وصية عملية لجدولة اليوم' },
    ],
    imageKey: 'heroLibrary',
    youtubeSearchUrl:
      'https://www.youtube.com/results?search_query=%D8%AF%D9%82%D9%8A%D9%82%D8%A9+%D9%85%D9%86+%D9%88%D9%82%D8%AA%D9%83+%D8%A7%D9%84%D8%B4%D9%8A%D8%AE+%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D8%B9%D8%B8%D9%8A%D9%85+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A',
  },
  {
    id: 'yt-03',
    title: 'المجالس الحسينية في المحرق — أخلاق التعددية ووعي التعامل مع الاختلاف',
    series: 'المجالس الحسينية',
    channel: 'حسينية أهل البيت بالمحرق · قناة الإمام الحسين',
    duration: '٤٩:٠٥',
    episodeLabel: 'مجلس المحرق الأسبوعي',
    description:
      'محاضرة فكرية واجتماعية تتناول قواعد التعايش السلمي، وأدب الحوار الداخلي، وصيانة السلم الأهلي استلهاماً من السيرة النبوية والحسينية.',
    chapters: [
      { time: '٠٠:٠٠', label: 'تلاوة الآية المباركة والتمهيد الفكري' },
      { time: '١٥:٢٠', label: 'الاختلاف سنة كونية لا مبرر للعداوة' },
      { time: '٣٤:٥٠', label: 'النعي والمصيبة والدروس الأخلاقية' },
    ],
    imageKey: 'bahrainMosque',
    youtubeSearchUrl:
      'https://www.youtube.com/results?search_query=%D8%A7%D9%84%D8%B4%D9%8A%D8%AE+%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D8%B9%D8%B8%D9%8A%D9%85+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A+%D8%A7%D9%84%D8%A8%D8%AD%D8%B1%D8%A7%D9%86%D9%8A',
  },
  {
    id: 'yt-04',
    title: 'تيسير المفاهيم القرآنية — وصايا لقمان الحكيم في بناء شخصية الولد',
    series: 'التدبر القرآني',
    channel: 'يوتيوب · التفسير الموضوعي',
    duration: '٣٥:٤٠',
    episodeLabel: 'تفسير سورة لقمان',
    description:
      'عرض تفسيري ميسّر للآيات الكريمة من سورة لقمان، مع التركيز على تدرج الخطاب التربوي من التوحيد إلى بر الوالدين ومراقبة الله وإقامة الصلاة.',
    chapters: [
      { time: '٠٠:٠٠', label: 'مدخل إلى منهج «تيسير المفاهيم»' },
      { time: '١١:٣٠', label: 'الرفق والأبوة الحانية في نداء «يا بني»' },
      { time: '٢٦:١٥', label: 'تطبيقات تربوية للأسر المعاصرة' },
    ],
    imageKey: 'manuscriptBooks',
    youtubeSearchUrl:
      'https://www.youtube.com/results?search_query=%D9%85%D8%AD%D8%A7%D8%B6%D8%B1%D8%A7%D8%AA+%D8%A7%D9%84%D8%B4%D9%8A%D8%AE+%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D8%B9%D8%B8%D9%8A%D9%85+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A+%D8%A7%D9%84%D8%A8%D8%AD%D8%B1%D8%A7%D9%86%D9%8A+%D9%82%D8%B1%D8%A2%D9%86',
  },
  {
    id: 'yt-05',
    title: 'تراجم وذكريات من كتاب «علماء البحرين دروس وعبر»',
    series: 'المجالس الحسينية',
    channel: 'يوتيوب · الندوات التاريخية',
    duration: '٤٤:١٨',
    episodeLabel: 'ندوة التراث البحراني',
    description:
      'استعراض لصفحات مشرقة من تاريخ علماء البحرين الأعلام، ومواقفهم في الزهد والورع وتأسيس الحوزات العلمية في أوال والنجف.',
    chapters: [
      { time: '٠٠:٠٠', label: 'مكانة البحرين التاريخية في العلوم الإسلامية' },
      { time: '١٧:٠٠', label: 'قصص من ورع وتواضع العلماء البحرانيين' },
      { time: '٣٣:١٠', label: 'مسؤولية الجيل الجديد تجاه هذا التراث' },
    ],
    imageKey: 'najafSeminary',
    youtubeSearchUrl:
      'https://www.youtube.com/results?search_query=%D8%B9%D9%84%D9%85%D8%A7%D8%A1+%D8%A7%D9%84%D8%A8%D8%AD%D8%B1%D9%8A%D9%86+%D8%A7%D9%84%D8%B4%D9%8A%D8%AE+%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D8%B9%D8%B8%D9%8A%D9%85+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A',
  },
  {
    id: 'yt-06',
    title: 'شرح خطبة المتقين — حسن الجوار وصيانة اللسان في زمن الفتن',
    series: 'شرح خطبة المتقين',
    channel: 'يوتيوب · الدروس المعرفية والأخلاقية',
    duration: '٤١:٥٠',
    episodeLabel: 'المحاضرة ٤ من السلسلة',
    description:
      'وقفة تحليلية عند قول الإمام علي (ع): «منطقهم الصواب وملبسهم الاقتصاد»، وبيان آداب الكلمة في عصر وسائل التواصل الاجتماعي.',
    chapters: [
      { time: '٠٠:٠٠', label: 'شروط الكلمة الصادقة قبل النطق أو النشر' },
      { time: '١٩:٠٠', label: 'الوقار في المشي والتواضع في المعاملة' },
      { time: '٣٢:٤٠', label: 'ثمرة الورع في استقرار المجتمع' },
    ],
    imageKey: 'minbarSermon',
    youtubeSearchUrl:
      'https://www.youtube.com/results?search_query=%D8%B4%D8%B1%D8%AD+%D8%AE%D8%B7%D8%A8%D8%A9+%D8%A7%D9%84%D9%85%D8%AA%D9%82%D9%8A%D9%86+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A',
  },
];

export type SermonTopic =
  | 'الكل'
  | 'الأخلاق العامة'
  | 'الأسرة والمجتمع'
  | 'الوحدة والتعايش'
  | 'المناسبات الإسلامية';

export interface FridaySermon {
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

export const FRIDAY_SERMONS: FridaySermon[] = [
  {
    id: 'fs-01',
    number: 'الخطبة ١٤٢',
    title: 'صيانة المجتمع من آفة التسقيط وبناء ثقافة التآلف',
    topic: 'الأخلاق العامة',
    mosque: 'مسجد الرضا — المحرق',
    hijriDate: '١٨ ربيع الأول',
    gregorianDate: 'من الخطب التوجيهية المختارة',
    firstSermonSummary:
      'الوصية بتقوى الله في اللسان والقلم، وبيان أن حرمة دم المؤمن وعرضه أشد عند الله من حرمة الكعبة المشرفة.',
    secondSermonSummary:
      'معالجة ظاهرة الإشاعات والتشويه المعنوي في المجتمع، والدعوة إلى التثبت الشرعي والستر والإصلاح بين المتخاصمين.',
    fullExcerpts: [
      'أوصيكم عباد الله ونفسي بتقوى الله، فإن التقوى حصن منيع يحفظ للإنسان دينه ومروءته. إن من أخطر الأمراض التي تفتك بالبنية الإيمانية للمجتمع مرض «التسقيط» وتصيد العثرات.',
      'لقد حذر القرآن الكريم من الظن السيئ والتجسس والغيبة بأقسى العبارات، وشبّه ذلك بأكل لحم الأخ ميتاً؛ لأن المؤمن إذا سُقطت كرامته فقد المجتمع ثقته وتماسكه.',
      'إن الواجب الرسالي يحتم علينا أن نستبدل لغة التشهير بلغة النصيحة الهادئة والعتاب الأخوي الذي يُبقي الود ويُصلح الخلل.',
    ],
  },
  {
    id: 'fs-02',
    number: 'الخطبة ١٣٨',
    title: 'وعي التعامل مع الاختلاف وترسيخ السلم الأهلي',
    topic: 'الوحدة والتعايش',
    mosque: 'جامع المحرق الكبير / المساجد العامة',
    hijriDate: '١٢ جمادى الأولى',
    gregorianDate: 'من خطب التوجيه العام',
    firstSermonSummary:
      'الوقوف عند الآية الكريمة: ﴿وَجَعَلْنَاكُمْ شُعُوبًا وَقَبَائِلَ لِتَعَارَفُوا﴾، وبيان أن التنوع البشري والفكري آية إلهية تستدعي التعارف لا التصادم.',
    secondSermonSummary:
      'تعزيز المشتركات الوطنية والإسلامية في البحرين، ودور العلماء والوجهاء في إطفاء الفتن وتغليب المصلحة العامة.',
    fullExcerpts: [
      'إن الاختلاف في الرأي أو الاجتهاد لا يعني بأي حال من الأحوال القطيعة أو التخوين؛ فمدرسة أهل البيت عليهم السلام علّمتنا أن نجادل بالتي هي أحسن، وأن نجمع الكلمة على التقوى.',
      'بلدنا البحرين عُرف عبر تاريخه بالتآخي والتراحم بين أبنائه، والحفاظ على هذا النسيج المتين مسؤولية شرعية ووطنية تقع على عاتق كل خطيب ومثقف ورب أسرة.',
    ],
  },
  {
    id: 'fs-03',
    number: 'الخطبة ١٣١',
    title: 'رعاية الشباب وحفظ الأسرة في مواجهة التحديات المعاصرة',
    topic: 'الأسرة والمجتمع',
    mosque: 'مسجد الرضا — المحرق',
    hijriDate: '٥ شعبان',
    gregorianDate: 'من خطب التوجيه الأسري',
    firstSermonSummary:
      'استلهام وصايا النبي الأكرم (ص) في الرفق بالشباب واحتوائهم، وعدم تركهم فريسة للفراغ الفكري أو الانفلات القيمي.',
    secondSermonSummary:
      'دعوة أولياء الأمور إلى تخصيص وقت يومي للحوار العائلي، وتيسير أمور الزواج، ودعم المراكز القرآنية في الأحياء.',
    fullExcerpts: [
      'إن شاب اليوم لا يحتاج إلى كثرة اللوم بقدر ما يحتاج إلى قدوة صادقة وأذن صاغية وبيئة تحترم عقله وتساؤلاته المشروعة.',
      'من أنجح الوسائل لتحصين الجيل الصاعد إشراكه في المشاريع الخيرية وحلقات القرآن الكريم وخدمة المجتمع، فإن العمل النافع يبدد الوساوس ويبني الشخصية المتزنة.',
    ],
  },
  {
    id: 'fs-04',
    number: 'الخطبة ١٢٥',
    title: 'معالم الإصلاح في النهضة الحسينية ومسؤولية الأجيال',
    topic: 'المناسبات الإسلامية',
    mosque: 'المحرق — مملكة البحرين',
    hijriDate: '٢ محرم الحرام',
    gregorianDate: 'استقبال موسم عاشوراء',
    firstSermonSummary:
      'شرح الغاية الكبرى التي أعلنها الإمام الحسين (ع): «إنما خرجت لطلب الإصلاح في أمة جدي»، وأولوية إصلاح النفس قبل إصلاح الآخرين.',
    secondSermonSummary:
      'توجيهات للمآتم والمواكب لإبراز الصورة المشرقة لثورة كربلاء في التضحية والوفاء والصلاة والرحمة بالضعفاء.',
    fullExcerpts: [
      'لم تكن كربلاء حدثاً عابراً في التاريخ يُستذكر بالدمعة وحدها، بل هي مدرسة متكاملة في الصدق والشجاعة والمواساة والوفاء بالعهود.',
      'كلما أحيا المؤمنون ذكرى الحسين عليه السلام، ينبغي أن ينعكس ذلك أمانةً في الأسواق، وبراً بالوالدين، وعفواً عند المقدرة، واهتماماً بأمور المسلمين.',
    ],
  },
];

export type BookCategory =
  | 'الكل'
  | 'الأخلاق والسير'
  | 'الفكر والعقيدة'
  | 'التفسير والقرآن'
  | 'التاريخ والتراجم'
  | 'الفقه والشباب';

export interface ScholarBook {
  id: string;
  title: string;
  category: Exclude<BookCategory, 'الكل'>;
  volumesOrPages: string;
  yearOrEdition: string;
  synopsis: string;
  topics: string[];
  searchUrl: string;
  featured?: boolean;
}

export const SCHOLAR_BOOKS: ScholarBook[] = [
  {
    id: 'bk-01',
    title: 'قصص وخواطر من أخلاقيات علماء الدين',
    category: 'الأخلاق والسير',
    volumesOrPages: 'طبعات متعددة · واسع الانتشار',
    yearOrEdition: 'من أشهر مؤلفاته',
    synopsis:
      'مجموعة منتقاة من المواقف التربوية والقصص الواقعية في الزهد والتواضع والورع وحسن الخلق لدى كبار علماء الأمة وفقهاء الحوزات العلمية.',
    topics: ['تواضع العلماء مع الناس', 'الورع عن الشبهات', 'الرفق بالطلبة والفقراء'],
    searchUrl:
      'https://www.google.com/search?q=%D9%82%D8%B5%D8%B5+%D9%88%D8%AE%D9%88%D8%A7%D8%B7%D8%B1+%D9%85%D9%86+%D8%A3%D8%AE%D9%84%D8%A7%D9%82%D9%8A%D8%A7%D8%AA+%D8%B9%D9%84%D9%85%D8%A7%D8%A1+%D8%A7%D9%84%D8%AF%D9%8A%D9%86+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A',
    featured: true,
  },
  {
    id: 'bk-02',
    title: 'علماء البحرين.. دروس وعبر',
    category: 'التاريخ والتراجم',
    volumesOrPages: 'دراسة تاريخية وتوثيقية',
    yearOrEdition: 'تراجم أعلام البحرين',
    synopsis:
      'توثيق تاريخي شامل لسير أعلام البحرين وفقهائها ومحدثيها عبر القرون، مع استخلاص الدروس العلمية والجهادية من عطائهم في حوزات أوال والنجف.',
    topics: ['جذور الحركة العلمية في البحرين', 'تراجم الفقهاء والمحدثين', 'أثرهم في الثقافة الإسلامية'],
    searchUrl:
      'https://www.google.com/search?q=%D8%B9%D9%84%D9%85%D8%A7%D8%A1+%D8%A7%D9%84%D8%A8%D8%AD%D8%B1%D9%8A%D9%86+%D8%AF%D8%B1%D9%88%D8%B3+%D9%88%D8%B9%D8%A8%D8%B1+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A',
    featured: true,
  },
  {
    id: 'bk-03',
    title: 'تيسير المفاهيم في تفسير القرآن الكريم',
    category: 'التفسير والقرآن',
    volumesOrPages: 'مجلدان',
    yearOrEdition: 'تفسير تربوي ميسر',
    synopsis:
      'تفسير معاصر يجمع بين دقة البيان اللغوي ووضوح الطرح التربوي، صُمم ليكون ميسراً للناشئة والمثقفين وربط الآيات بواقع الحياة اليومية.',
    topics: ['منهجية التدبر القرآني', 'المفاهيم العقائدية والأخلاقية في السور', 'أسئلة وتأملات تطبيقية'],
    searchUrl:
      'https://www.google.com/search?q=%D8%AA%D9%8A%D8%B3%D9%8A%D8%B1+%D8%A7%D9%84%D9%85%D9%81%D8%A7%D9%87%D9%8A%D9%85+%D9%81%D9%8A+%D8%AA%D9%81%D8%B3%D9%8A%D8%B1+%D8%A7%D9%84%D9%82%D8%B1%D8%A2%D9%86+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A',
    featured: true,
  },
  {
    id: 'bk-04',
    title: 'إن كنت شيعياً فهذه رسالتك',
    category: 'الفكر والعقيدة',
    volumesOrPages: 'رسالة فكرية توجيهية',
    yearOrEdition: 'طبعات متعددة',
    synopsis:
      'كتاب يحدد معالم الانتماء الصادق لمدرسة أهل البيت (ع) سلوكاً وعلماً وأخلاقاً، مؤكداً أن الانتماء تكليف رسالي لا مجرد دعوى.',
    topics: ['ضوابط الانتماء الأصيل', 'الأمانة والصدق في التعامل', 'التمسك بالوحدة الإسلامية'],
    searchUrl:
      'https://www.google.com/search?q=%D8%A5%D9%86+%D9%83%D9%86%D8%AA+%D8%B4%D9%8A%D8%B9%D9%8A%D8%A7+%D9%81%D9%87%D8%B0%D9%87+%D8%B1%D8%B3%D8%A7%D9%84%D8%AA%D9%83+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A',
  },
  {
    id: 'bk-05',
    title: 'الحسين مدرسة الأجيال',
    category: 'الفكر والعقيدة',
    volumesOrPages: 'دراسة نهضوية',
    yearOrEdition: 'متوفر في المكتبات الرقمية',
    synopsis:
      'قراءة في الأبعاد التربوية والفكرية لنهضة سيد الشهداء (ع)، وكيفية استلهام القيم الحسينية في بناء الإنسان والمجتمع.',
    topics: ['أهداف النهضة الحسينية', 'الشباب في مدرسة كربلاء', 'رسالة المنبر المعاصر'],
    searchUrl:
      'https://www.google.com/search?q=%D8%A7%D9%84%D8%AD%D8%B3%D9%8A%D9%86+%D9%85%D8%AF%D8%B1%D8%B3%D8%A9+%D8%A7%D9%84%D8%A3%D8%AC%D9%8A%D8%A7%D9%84+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A',
  },
  {
    id: 'bk-06',
    title: 'التسقيط.. معصية كبيرة وظاهرة خطيرة',
    category: 'الأخلاق والسير',
    volumesOrPages: 'بحث أخلاقي اجتماعي',
    yearOrEdition: 'إصدار خاص',
    synopsis:
      'تشريح فقهي وأخلاقي لآفة التسقيط المعنوي والتشهير بالآخرين، وسبل تحصين الساحة الدينية والاجتماعية من التمزق.',
    topics: ['الجذور النفسية للتسقيط', 'النصوص الشرعية في حرمة المؤمن', 'آلية النقد البناء'],
    searchUrl:
      'https://www.google.com/search?q=%D8%A7%D9%84%D8%AA%D8%B3%D9%82%D9%8A%D8%B7+%D9%85%D8%B9%D8%B5%D9%8A%D8%A9+%D9%83%D8%A8%D9%8A%D8%B1%D8%A9+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A',
  },
  {
    id: 'bk-07',
    title: '١٠٠ سؤال وجواب فيما يحتاجه الشباب',
    category: 'الفقه والشباب',
    volumesOrPages: 'سلسلة لمستقبل أفضل',
    yearOrEdition: 'إجابات شبابية شاملة',
    synopsis:
      'حوار صريح ومباشر يجيب عن مائة سؤال واقعي يطرحه الشباب في مجالات العقيدة، العبادات، العلاقات الاجتماعية، وبناء المستقبل.',
    topics: ['شبهات العقيدة المعاصرة', 'العبادة والالتزام الشبابي', 'تنظيم الوقت والطموح'],
    searchUrl:
      'https://www.google.com/search?q=100+%D8%B3%D8%A4%D8%A7%D9%84+%D9%88%D8%AC%D9%88%D8%A7%D8%A8+%D9%81%D9%8A%D9%85%D8%A7+%D9%8A%D8%AD%D8%AA%D8%A7%D8%AC%D9%87+%D8%A7%D9%84%D8%B4%D8%A8%D8%A7%D8%A8+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A',
  },
  {
    id: 'bk-08',
    title: 'الاختلاف وثقافة التعايش (وعي التعامل مع الاختلاف)',
    category: 'الفكر والعقيدة',
    volumesOrPages: 'طبعة ثانية منقحة',
    yearOrEdition: 'فكر وحوار',
    synopsis:
      'تأصيل قرآني لثقافة التعددية وقبول الآخر، ووضع ضوابط عملية لإدارة الخلاف الفكري والمذهبي بما يصون الأخوة الإنسانية.',
    topics: ['فقه الاختلاف المشروع', 'آداب المناظرة والحوار', 'مخاطر التعصب الأعمى'],
    searchUrl:
      'https://www.google.com/search?q=%D8%A7%D9%84%D8%A7%D8%AE%D8%AA%D9%84%D8%A7%D9%81+%D9%88%D8%AB%D9%82%D8%A7%D9%81%D8%A9+%D8%A7%D9%84%D8%AA%D8%B9%D8%A7%D9%8A%D8%B4+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A',
  },
  {
    id: 'bk-09',
    title: 'حقائق للتأمل',
    category: 'الأخلاق والسير',
    volumesOrPages: 'أول مؤلفاته المطبوعة',
    yearOrEdition: '١٩٧٨م',
    synopsis:
      'خواطر إيمانية وفكرية كتبها سماحته في مطلع شبابه العلمي بالنجف الأشرف، تدعو إلى التفكر في سنن الله في الكون والنفس والمجتمع.',
    topics: ['الإيمان والعقل', 'محاسبة النفس', 'سنن التغيير في القرآن'],
    searchUrl:
      'https://www.google.com/search?q=%D8%AD%D9%82%D8%A7%D8%A6%D9%82+%D9%84%D9%84%D8%AA%D8%A3%D9%85%D9%84+%D8%A7%D9%84%D8%B4%D9%8A%D8%AE+%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D8%B9%D8%B8%D9%8A%D9%85+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A',
  },
  {
    id: 'bk-10',
    title: 'المقدس الشيرازي',
    category: 'التاريخ والتراجم',
    volumesOrPages: 'سيرة وأوراق معرفية',
    yearOrEdition: 'تراجم العلماء',
    synopsis:
      'أوراق وشهادات في سيرة الفقيه والأخلاقي الراحل آية الله السيد محمد رضا الشيرازي، وملامح منهجه في التدريس والتربية والزهد.',
    topics: ['السيرة الروحية والعلمية', 'منهجية المحاضرة والتبليغ', 'دروس في التواضع'],
    searchUrl:
      'https://www.google.com/search?q=%D8%A7%D9%84%D9%85%D9%82%D8%AF%D8%B3+%D8%A7%D9%84%D8%B4%D9%8A%D8%B1%D8%A7%D8%B2%D9%8A+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A',
  },
  {
    id: 'bk-11',
    title: 'معلومات تحتاجها لسفر الآخرة',
    category: 'الفقه والشباب',
    volumesOrPages: 'دليل فقهي وروحي',
    yearOrEdition: 'الفقه الميسر',
    synopsis:
      'بيان مبسط وموثق للأحكام الفقهية والآداب الروحية المتعلقة بالمرض والاحتضار والوصية والدفن وما ينفع الميت بعد رحيله.',
    topics: ['أحكام الوصية والحقوق', 'آداب التجهيز والدفن', 'الصدقة الجارية والبر بعد الموت'],
    searchUrl:
      'https://www.google.com/search?q=%D9%85%D8%B9%D9%84%D9%88%D9%85%D8%A7%D8%AA+%D8%AA%D8%AD%D8%AA%D8%A7%D8%AC%D9%87%D8%A7+%D9%84%D8%B3%D9%81%D8%B1+%D8%A7%D9%84%D8%A2%D8%AE%D8%B1%D8%A9+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A',
  },
  {
    id: 'bk-12',
    title: 'سعادة الحياة الزوجية وتربية الأطفال بين السائل والمجيب',
    category: 'الفقه والشباب',
    volumesOrPages: 'حوارات أسرية',
    yearOrEdition: 'الأسرة المسلمة',
    synopsis:
      'إجابات عملية عن أكثر الأسئلة شيوعاً في العلاقات الزوجية وتربية الأبناء، تجمع بين التوجيه الديني والوعي التربوي الحديث.',
    topics: ['الحقوق المتبادلة بين الزوجين', 'تنمية الثقة لدى الأبناء', 'معالجة الخلافات اليومية'],
    searchUrl:
      'https://www.google.com/search?q=%D8%B3%D8%B9%D8%A7%D8%AF%D8%A9+%D8%A7%D9%84%D8%AD%D9%8A%D8%A7%D8%A9+%D8%A7%D9%84%D8%B2%D9%88%D8%AC%D9%8A%D8%A9+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A',
  },
  {
    id: 'bk-13',
    title: 'فلاح الزائرين (موجز في السفر والزيارة)',
    category: 'الفقه والشباب',
    volumesOrPages: 'دليل الزائر',
    yearOrEdition: 'طبعات متعددة',
    synopsis:
      'رفيق عملي للمسافر والزائر يضم أهم الأحكام الفقهية للسفر والصلاة القصر والتمام وآداب زيارة المراقد المقدسة.',
    topics: ['أحكام المسافر', 'آداب الزيارة المستحبة', 'أدعية ومأثورات السفر'],
    searchUrl:
      'https://www.google.com/search?q=%D9%81%D9%84%D8%A7%D8%AD+%D8%A7%D9%84%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D9%86+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A',
  },
  {
    id: 'bk-14',
    title: 'رسالة الأخوة والتآلف',
    category: 'الأخلاق والسير',
    volumesOrPages: 'رسالة اجتماعية',
    yearOrEdition: 'متوفر إلكترونياً',
    synopsis:
      'دعوة صادقة إلى تعميق روابط المحبة والتكافل بين المؤمنين، وتجاوز الحساسيات الضيقة نحو عمل مشترك مثمر.',
    topics: ['حقوق الأخ في الله', 'إصلاح ذات البين', 'روح الفريق في العمل التطوعي'],
    searchUrl:
      'https://www.google.com/search?q=%D8%B1%D8%B3%D8%A7%D9%84%D8%A9+%D8%A7%D9%84%D8%A3%D8%AE%D9%88%D8%A9+%D9%88%D8%A7%D9%84%D8%AA%D8%A2%D9%84%D9%81+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A',
  },
  {
    id: 'bk-15',
    title: 'ميثاق في عشر ركائز لصناعة الخطاب الحسيني الأفضل',
    category: 'الفكر والعقيدة',
    volumesOrPages: 'دليل الخطابة المنبرية',
    yearOrEdition: 'الدراسات المنبرية',
    synopsis:
      'خريطة طريق متكاملة لخطباء المنبر الحسيني تضع عشر ركائز منهجية للارتقاء بجودة الخطاب وتأثيره في الأجيال المعاصرة.',
    topics: ['الإخلاص والتهذيب الذاتي للخطيب', 'التثبت التاريخي', 'مخاطبة العقل الجمعي'],
    searchUrl:
      'https://www.google.com/search?q=%D9%85%D9%8A%D8%AB%D8%A7%D9%82+%D9%81%D9%8A+%D8%B9%D8%B4%D8%B1+%D8%B1%D9%83%D8%A7%D8%A6%D8%B2+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A',
  },
  {
    id: 'bk-16',
    title: 'السيدة خديجة زوجة المبعوث رحمة للعالمين.. هي الأولى بامتياز',
    category: 'التاريخ والتراجم',
    volumesOrPages: 'سيرة أم المؤمنين',
    yearOrEdition: 'التاريخ الإسلامي',
    synopsis:
      'دراسة في مناقب أم المؤمنين السيدة خديجة الكبرى عليها السلام، ودورها التاريخي والحضاري في نصرة الدعوة المحمدية منذ فجر البعثة.',
    topics: ['مكانة خديجة في النص النبوي', 'التضحية المالية والمعنوية', 'القدوة للمرأة المسلمة'],
    searchUrl:
      'https://www.google.com/search?q=%D8%A7%D9%84%D8%B3%D9%8A%D8%AF%D8%A9+%D8%AE%D8%AF%D9%8A%D8%AC%D8%A9+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A+%D8%A7%D9%84%D8%A8%D8%AD%D8%B1%D8%A7%D9%86%D9%8A',
  },
];

export type GalleryCategory = 'الكل' | 'بورتريه' | 'العمارة والمساجد' | 'المكتبة والمخطوطات';

export interface GalleryItem {
  id: string;
  figureNumber: string;
  title: string;
  caption: string;
  location: string;
  category: Exclude<GalleryCategory, 'الكل'>;
  image: StaticImageData | string;
  aspectClass: string;
  focusTop?: boolean;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-01',
    figureNumber: 'لوحة ٠١',
    title: 'البورتريه الأرشيفي لسماحة العلامة',
    caption: 'صورة وثائقية في رحاب المكتبة العلمية، تجسد مسيرة خمسة عقود في البحث والتأليف والتوجيه الديني.',
    location: 'المكتبة الخاصة — البحرين',
    category: 'بورتريه',
    image: scholarPortraitImg,
    aspectClass: 'aspect-[3/4]',
    focusTop: true,
  },
  {
    id: 'gal-02',
    figureNumber: 'لوحة ٠٢',
    title: 'بورتريه الشباب في بواكير المسيرة العلمية',
    caption: 'صورة أرشيفية مرمّمة من سنوات الشباب وطلب العلوم الدينية في رحاب المكتبة الحوزوية.',
    location: 'النجف الأشرف — أرشيف السيرة',
    category: 'بورتريه',
    image: youthPortraitImg,
    aspectClass: 'aspect-[3/4]',
    focusTop: true,
  },
  {
    id: 'gal-03',
    figureNumber: 'لوحة ٠٣',
    title: 'بواكير الطلب والنشأة الحوزوية',
    caption: 'صورة تاريخية نادرة من سنوات النشأة وبدايات طلب العلوم الدينية والتفقه الشرعي.',
    location: 'أرشيف البدايات العلمية',
    category: 'بورتريه',
    image: '/assets/aistudio/PHOTO-2026-05-09-16-12-40_2_dc8179fb.jpg',
    aspectClass: 'aspect-[3/4]',
    focusTop: true,
  },
  {
    id: 'gal-04',
    figureNumber: 'لوحة ٠٤',
    title: 'النجف الأشرف — رحلة طلب العلم منذ الصغر',
    caption: 'لقطة تاريخية مرمّمة توثق الهجرة المبكرة إلى حوزة النجف الأشرف وطلب العلم منذ الصغر.',
    location: 'النجف الأشرف — العراق',
    category: 'بورتريه',
    image: scholarRooftopImg,
    aspectClass: 'aspect-[4/3]',
    focusTop: true,
  },
  {
    id: 'gal-05',
    figureNumber: 'لوحة ٠٥',
    title: 'المطالعة والبحث في حوزتي قم ومشهد',
    caption: 'صورة وثائقية مرمّمة لسماحته أثناء المطالعة العلمية في مرحلة الدراسات العليا والتأليف بالمهجر.',
    location: 'قم المقدسة · مشهد — ١٩٨٠–٢٠٠١م',
    category: 'المكتبة والمخطوطات',
    image: scholarReadingImg,
    aspectClass: 'aspect-[4/3]',
    focusTop: true,
  },
  {
    id: 'gal-06',
    figureNumber: 'لوحة ٠٦',
    title: 'التأليف والتحقيق في المكتبة الخاصة',
    caption: 'سماحة العلامة على مكتب التأليف بعد العودة إلى البحرين، حيث أُنجزت عشرات المؤلفات والموسوعات.',
    location: 'عراد — مملكة البحرين',
    category: 'المكتبة والمخطوطات',
    image: scholarWritingImg,
    aspectClass: 'aspect-[4/3]',
    focusTop: true,
  },
  {
    id: 'gal-07',
    figureNumber: 'لوحة ٠٧',
    title: 'رحاب المكتبة والمطالعة العلمية',
    caption: 'خزانة المصادر التفسيرية والتراثية حيث أُنجزت عشرات المصنفات في التاريخ والتراجم والأخلاق.',
    location: 'مكتبة غريب الطف — المحرق',
    category: 'المكتبة والمخطوطات',
    image: heroLibraryImg,
    aspectClass: 'aspect-[16/9]',
    focusTop: false,
  },
  {
    id: 'gal-08',
    figureNumber: 'لوحة ٠٨',
    title: 'نصوص ومخطوطات في التفسير والتراجم',
    caption: 'مجلدات ومصنفات مطبوعة ومخطوطات بحثية تعكس العناية بالتراث البحراني والتربية القرآنية.',
    location: 'أرشيف المؤلفات',
    category: 'المكتبة والمخطوطات',
    image: manuscriptBooksImg,
    aspectClass: 'aspect-[4/3]',
    focusTop: false,
  },
  {
    id: 'gal-09',
    figureNumber: 'لوحة ٠٩',
    title: 'عمارة المساجد البحرينية العريقة في المحرق',
    caption: 'الأقواس الحجرية والأبواب الخشبية المنقوشة في مساجد المحرق التي انطلقت منها بواكير خطبه وإمامته.',
    location: 'المحرق — مملكة البحرين',
    category: 'العمارة والمساجد',
    image: bahrainMosqueImg,
    aspectClass: 'aspect-[4/3]',
    focusTop: false,
  },
  {
    id: 'gal-10',
    figureNumber: 'لوحة ١٠',
    title: 'المنبر الحسيني ومجالس الوعظ والجمعة',
    caption: 'منبر الخطابة في إطلالة ضوئية هادئة تستحضر دروس التزكية والخطاب الحسيني الأصيل.',
    location: 'مساجد ومآتم البحرين',
    category: 'العمارة والمساجد',
    image: minbarSermonImg,
    aspectClass: 'aspect-[4/3]',
    focusTop: false,
  },
  {
    id: 'gal-11',
    figureNumber: 'لوحة ١١',
    title: 'أروقة الحوزة العلمية في النجف وقم ومشهد',
    caption: 'مشهد معماري للأروقة الحوزوية حيث تلقّى سماحته دروس السطوح والبحث الخارج على يد كبار الفقهاء.',
    location: 'النجف الأشرف · قم · مشهد',
    category: 'العمارة والمساجد',
    image: najafSeminaryImg,
    aspectClass: 'aspect-[4/3]',
    focusTop: false,
  },
];

export type QACategory =
  | 'الكل'
  | 'الشباب والأسرة'
  | 'الأخلاق والآداب'
  | 'العقيدة والفكر'
  | 'المنبر والشعائر';

export interface QAItem {
  id: string;
  question: string;
  category: Exclude<QACategory, 'الكل'>;
  answer: string;
  reference: string;
}

export const QA_ITEMS: QAItem[] = [
  {
    id: 'qa-01',
    question: 'كيف يحافظ الشاب المؤمن على ثباته الديني في ظل الانفتاح الرقمي والشبهات الفكرية؟',
    category: 'الشباب والأسرة',
    answer:
      'يقوم الثبات على ثلاث ركائز متلازمة: أولاً؛ تحصين العقل بالمعرفة الموثوقة والقراءة الواعية في مصادر العقيدة والتفسير الميسر بدلاً من الاعتماد على الشائعات. ثانياً؛ الصحبة الصالحة والارتباط بالمراكز القرآنية والمساجد. ثالثاً؛ تنظيم الوقت والانشغال بمشروع نافع في الدراسة أو العمل التطوعي، لأن الفراغ هو المدخل الأوسع للشكوك والانحراف.',
    reference: 'من مضامين كتاب: ١٠٠ سؤال وجواب فيما يحتاجه الشباب',
  },
  {
    id: 'qa-02',
    question: 'ما هو الحد الفاصل بين النقد الموضوعي المشروع وظاهرة التسقيط المحرمة؟',
    category: 'الأخلاق والآداب',
    answer:
      'النقد الموضوعي يتناول الفكرة أو السلوك الخاطئ بميزان العلم والأدب، ويهدف إلى الإصلاح وحفظ المصلحة العامة مع صيانة كرامة الشخص وحفظ سره ما أمكن. أما التسقيط فهو استهداف الشخصية ذاتها بالتجريح والتشهير وإسقاط الاعتبار الاجتماعي بدافع الحسد أو العصبية، وهو من الكبائر التي نهى عنها الشرع بشدة لتدميرها نسيج الأخوة الإيمانية.',
    reference: 'من مضامين كتاب: التسقيط.. معصية كبيرة وظاهرة خطيرة',
  },
  {
    id: 'qa-03',
    question: 'ما هي القواعد الأساسية لبناء حياة زوجية مستقرة وسعيدة؟',
    category: 'الشباب والأسرة',
    answer:
      'تقوم السعادة الزوجية على المودة والرحمة والاحترام المتبادل؛ ومن أهم قواعدها العملية: التغافل عن الهفوات الصغيرة، واعتماد الحوار الهادئ عند الاختلاف بعيداً عن تدخلات الخارج غير الضرورية، وتقدير جهود كل طرف، وغرس أجواء الذكر والصلاة والرفق داخل البيت ليكون سكناً روحياً للأبناء.',
    reference: 'من مضامين كتاب: سعادة الحياة الزوجية وتربية الأطفال',
  },
  {
    id: 'qa-04',
    question: 'كيف ينبغي للمسلم التعامل مع الاختلافات المذهبية والفكرية داخل المجتمع الواحد؟',
    category: 'العقيدة والفكر',
    answer:
      'الاختلاف الفكري أمر طبيعي في تاريخ البشرية، والمنهج القرآني يدعونا إلى الحوار بالتي هي أحسن والتركيز على الجوامع الكبرى من التوحيد والنبوة وحرمة الدماء والأعراض. والوعي الحقيقي يتطلب التمييز بين الثوابت التي نلتزم بها بعلم وحكمة، وبين أسلوب التعايش السلمي الذي يحفظ وحدة الصف ويدفع الفتنة.',
    reference: 'من مضامين كتاب: الاختلاف وثقافة التعايش',
  },
  {
    id: 'qa-05',
    question: 'ما هي أبرز الضوابط التي يجب أن يلتزم بها خطيب المنبر الحسيني اليوم؟',
    category: 'المنبر والشعائر',
    answer:
      'ينبغي للخطيب أن يجمع بين الإخلاص والقدوة السلوكية أولاً، ثم التثبت العلمي والتاريخي في كل ما ينقله على المنبر، ومخاطبة عقول الأجيال بلغة واضحة ومعاصرة تربط ملحمة كربلاء بالتحديات الأخلاقية والتربوية الراهنة، مع تجنب كل ما يضعف هيبة المنبر أو يثير الفرقة.',
    reference: 'من مضامين كتاب: ميثاق في عشر ركائز لصناعة الخطاب الحسيني الأفضل',
  },
  {
    id: 'qa-06',
    question: 'ما معنى أن يكون الانتماء إلى مدرسة أهل البيت (ع) تكليفاً لا مجرد عنوان؟',
    category: 'العقيدة والفكر',
    answer:
      'الانتماء الحقيقي يُترجم في الصدق عند الحديث، وأداء الأمانة في العمل، والورع عن محارم الله، وحسن الجوار، وطلب العلم النافع؛ كما ورد عن أئمتنا عليهم السلام: «كونوا لنا زيناً ولا تكونوا علينا شيناً». فالأخلاق الفاضلة هي البرهان العملي الأصدق على سلامة المنهج.',
    reference: 'من مضامين كتاب: إن كنت شيعياً فهذه رسالتك',
  },
];
