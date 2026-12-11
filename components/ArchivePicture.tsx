import Image, { type StaticImageData } from 'next/image';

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
  if (
    typeof src === 'string' &&
    (/^https?:\/\//i.test(src) || /^data:image\//i.test(src))
  ) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        className={`${fill ? 'absolute inset-0 h-full w-full ' : ''}${className}`}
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
