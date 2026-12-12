import Image, { type StaticImageData } from 'next/image';
import { sanitizeImageSrc } from '@/lib/url-safety';

interface ArchivePictureProps {
  src: StaticImageData | string;
  alt: string;
  fill?: boolean;
  sizes?: string;
  priority?: boolean;
  className?: string;
}

export default function ArchivePicture({
  src,
  alt,
  fill = false,
  sizes,
  priority = false,
  className = '',
}: ArchivePictureProps) {
  if (typeof src === 'string') {
    const safeSrc = sanitizeImageSrc(src);
    if (!safeSrc) {
      return (
        <div
          aria-hidden="true"
          className={`${fill ? 'absolute inset-0 h-full w-full ' : ''}${className} bg-[#0A1622]`}
        />
      );
    }
    if (/^https?:\/\//i.test(safeSrc) || /^data:image\//i.test(safeSrc)) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={safeSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          className={`${fill ? 'absolute inset-0 h-full w-full ' : ''}${className}`}
        />
      );
    }
    return (
      <Image
        src={safeSrc}
        alt={alt}
        fill={fill}
        priority={priority}
        referrerPolicy="no-referrer"
        sizes={sizes}
        className={className}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      priority={priority}
      referrerPolicy="no-referrer"
      sizes={sizes}
      className={className}
    />
  );
}
