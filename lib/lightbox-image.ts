import type { StaticImageData } from "next/image";

export function lightboxImage(image: Pick<StaticImageData, "src" | "width" | "height">, alt: string, caption?: string) {
  const { src, width, height } = image;
  return { src, thumb: src, width, height, alt, caption };
}
