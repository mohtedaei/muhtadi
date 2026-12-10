import { FirestoreErrorBoundary } from '@/components/FirestoreErrorBoundary';
import GlobalArchiveTools from '@/components/GlobalArchiveTools';
import AudioArchiveSection from '@/components/AudioArchiveSection';
import BiographySection from '@/components/BiographySection';
import BooksSection from '@/components/BooksSection';
import GallerySection from '@/components/GallerySection';
import HeroSection from '@/components/HeroSection';
import QASection from '@/components/QASection';
import { ScholarProvider } from '@/components/ScholarProviders';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import VideoAndSermonsSection from '@/components/VideoAndSermonsSection';

export default function HomePage() {
  return (
    <FirestoreErrorBoundary>
      <ScholarProvider>
        <div className="flex min-h-screen flex-col">
          <GlobalArchiveTools />
          <SiteHeader />
          <main className="flex-1">
            <HeroSection />
            <BiographySection />
            <AudioArchiveSection />
            <VideoAndSermonsSection />
            <BooksSection />
            <GallerySection />
            <QASection />
          </main>
          <SiteFooter />
        </div>
      </ScholarProvider>
    </FirestoreErrorBoundary>
  );
}
