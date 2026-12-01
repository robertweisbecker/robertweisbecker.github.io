"use client";

import * as React from "react";
import { useLightboxGroup } from "./page-lightbox";
import { lightboxImage } from "@/lib/lightbox-image";

// Plain MDX images can be remote and have no declared dimensions. Use the decoded
// image's intrinsic dimensions so the lightbox can preserve its aspect ratio.
export function CaseStudyHtmlImage({ src, alt = "", onLoad, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) {
  const ref = React.useRef<HTMLImageElement>(null);
  const [images, setImages] = React.useState<ReturnType<typeof lightboxImage>[]>([]);
  const registerImage = React.useCallback(() => {
    const image = ref.current;
    if (!image?.naturalWidth || !image.naturalHeight || typeof src !== "string") return;
    const caption = image.closest("figure")?.querySelector("figcaption")?.textContent?.trim();
    setImages([lightboxImage({ src, width: image.naturalWidth, height: image.naturalHeight }, alt || caption || "", caption)]);
  }, [src, alt]);
  React.useLayoutEffect(registerImage, [registerImage]);
  const { anchor } = useLightboxGroup(images);
  return (
    <>
      <span ref={anchor} hidden />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        {...props}
        ref={ref}
        src={src}
        alt={alt}
        onLoad={(event) => {
          registerImage();
          onLoad?.(event);
        }}
      />
    </>
  );
}
