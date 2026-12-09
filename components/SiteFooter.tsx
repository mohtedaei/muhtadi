import { ExternalLink } from 'lucide-react';

export default function SiteFooter() {
  return (
    <footer className="border-t border-[#1D354D] bg-[#0A1622] py-10 text-[#C2CFDC] sm:py-14">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 border-b border-[#1D354D] pb-8 sm:pb-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-editorial text-xl font-bold leading-snug text-[#F8F4EC] sm:text-2xl">
              سماحة العلامة الشيخ
              <span className="mt-0.5 block">
                <span className="text-[#E6BA73]">عبدالعظيم المهتدي</span>{' '}
                البحراني
              </span>
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#9BB0C4]">
              أرشيف علمي ومنبري يجمع السيرة الذاتية، الصوتيات، المرئيات، خطب
              الجمعة، المؤلفات المطبوعة، المعرض الأرشيفي، وباب السؤال والجواب.
            </p>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold text-[#E6BA73]">أقسام الموقع</h3>
            <ul className="mt-4 grid grid-cols-2 gap-2.5 text-sm">
              <li>
                <a href="#biography" className="transition-colors hover:text-[#E6BA73]">
                  السيرة الذاتية
                </a>
              </li>
              <li>
                <a href="#audio" className="transition-colors hover:text-[#E6BA73]">
                  الصوتيات
                </a>
              </li>
              <li>
                <a href="#media" className="transition-colors hover:text-[#E6BA73]">
                  المرئيات
                </a>
              </li>
              <li>
                <a
                  href="#friday-sermons"
                  className="transition-colors hover:text-[#E6BA73]"
                >
                  خطب الجمعة
                </a>
              </li>
              <li>
                <a href="#books" className="transition-colors hover:text-[#E6BA73]">
                  المؤلفات
                </a>
              </li>
              <li>
                <a href="#gallery" className="transition-colors hover:text-[#E6BA73]">
                  معرض الصور
                </a>
              </li>
              <li>
                <a href="#qa" className="transition-colors hover:text-[#E6BA73]">
                  السؤال والجواب
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-[#E6BA73]">
              المصادر والمنصات المرجعية
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href="https://shiavoice.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-[#E6BA73]"
                >
                  <span>أرشيف صوت الشيعة</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.youtube.com/results?search_query=%D8%A7%D9%84%D8%B4%D9%8A%D8%AE+%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D8%B9%D8%B8%D9%8A%D9%85+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A+%D8%A7%D9%84%D8%A8%D8%AD%D8%B1%D8%A7%D9%86%D9%8A"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-[#E6BA73]"
                >
                  <span>مرئيات يوتيوب</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.google.com/search?q=%D8%A7%D9%84%D8%B4%D9%8A%D8%AE+%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D8%B9%D8%B8%D9%8A%D9%85+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A+%D8%A7%D9%84%D8%A8%D8%AD%D8%B1%D8%A7%D9%86%D9%8A"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-[#E6BA73]"
                >
                  <span>فهرس الكتب في قوقل</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 text-xs text-[#8CA3BA] sm:flex-row">
          <p>
            الأرشيف العلمي لسماحة العلامة الشيخ عبدالعظيم المهتدي البحراني — المحرق، مملكة البحرين
          </p>
          <p className="tabular-nums">© ٢٠٢٦ جميع الحقوق محفوظة للتراث العلمي</p>
        </div>
      </div>
    </footer>
  );
}
