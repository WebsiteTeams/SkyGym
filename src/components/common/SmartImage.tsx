import Image, { type ImageProps } from "next/image";

const OPTIMISABLE = [/^\/api\/media\//, /^\/images\//, /^https:\/\/images\.unsplash\.com\//];

/**
 * next/image wrapper: optimises known sources (uploads, local files, Unsplash) and
 * falls back to an unoptimised <img> for any other https URL an admin pastes in.
 */
export function SmartImage({ src, alt, ...props }: ImageProps & { src: string }) {
  const optimise = OPTIMISABLE.some((re) => re.test(src));
  return <Image src={src} alt={alt} unoptimized={!optimise} {...props} />;
}
