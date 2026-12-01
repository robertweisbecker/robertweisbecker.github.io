"use client";

import { Lightbox, type LightboxItem } from "@/components/ui/lightbox";
import NextImage, { type StaticImageData } from "next/image";
import * as React from "react";

type PageImage = LightboxItem & { reveal?: () => void };
type Group = { anchor: HTMLElement; images: PageImage[] };
type PageRegistry = {
  register: (group: Group) => () => void;
  images: PageImage[];
};
const Registry = React.createContext<PageRegistry | null>(null);

export function lightboxImage(src: StaticImageData, alt: string, caption?: string): PageImage {
  return { src: src.src, thumb: src.src, width: src.width, height: src.height, alt, caption };
}

// Each tab pair registers together even when its inactive panel has never mounted.
export function useLightboxGroup(images: PageImage[]) {
  const registry = React.useContext(Registry);
  const register = registry?.register;
  const anchor = React.useRef<HTMLSpanElement>(null);
  React.useLayoutEffect(() => {
    if (register && anchor.current) return register({ anchor: anchor.current, images });
  }, [register, images]);
  return { anchor, index: registry?.images.indexOf(images[0]) ?? -1 };
}

export function PageLightbox({ children, label = "Page images" }: { children: React.ReactNode; label?: string }) {
  const [groups, setGroups] = React.useState<Group[]>([]);
  const register = React.useCallback((group: Group) => {
    setGroups((current) =>
      [...current, group].sort((a, b) => (a.anchor.compareDocumentPosition(b.anchor) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
    );
    return () => setGroups((current) => current.filter((entry) => entry !== group));
  }, []);
  const images = React.useMemo(() => groups.flatMap((group) => group.images), [groups]);
  const registry = React.useMemo(() => ({ register, images }), [register, images]);
  return (
    <Registry.Provider value={registry}>
      <Lightbox.Root
        count={images.length}
        morphTo="active"
        onValueChange={(index) => images[index]?.reveal?.()}
        scrollTriggerIntoView={[
          { type: "onChange", behavior: "instant" },
          { type: "onClose", behavior: "instant" },
        ]}
      >
        {children}
        {images.length > 0 && (
          <Lightbox.Gallery
            ariaLabel={label}
            items={images}
            renderMedia={(item) => (
              <NextImage src={item.src} width={item.width} height={item.height} sizes="100vw" alt={item.alt} draggable={false} />
            )}
          />
        )}
      </Lightbox.Root>
    </Registry.Provider>
  );
}

// Standalone demos can still render a figure or a comparison outside a project.
export function LightboxBoundary({ children }: { children: React.ReactNode }) {
  return React.useContext(Registry) ? children : <PageLightbox>{children}</PageLightbox>;
}
