"use client";

import { Lightbox, type LightboxItem } from "@/components/ui/lightbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";
import { createHandle } from "@ramka/react/lightbox";
import { flushSync } from "react-dom";
import NextImage from "next/image";
import * as React from "react";

type Surface = "article" | "previews";
type PageImage = LightboxItem & { inline?: boolean; reveal?: () => void };
type Group = { anchor: HTMLElement; images: PageImage[] };
type PageRegistry = {
  handle: ReturnType<typeof createHandle>;
  register: (group: Group) => () => void;
  images: PageImage[];
  surface: Surface;
  setSurface: (surface: Surface) => void;
};
const Registry = React.createContext<PageRegistry | null>(null);

// Each tab pair registers together even when its inactive panel has never mounted.
export function useLightboxGroup(images: PageImage[]) {
  const registry = React.useContext(Registry);
  const register = registry?.register;
  const anchor = React.useRef<HTMLSpanElement>(null);
  React.useLayoutEffect(() => {
    if (register && anchor.current && images.length) return register({ anchor: anchor.current, images });
  }, [register, images]);
  return { anchor, index: registry?.images.indexOf(images[0]) ?? -1 };
}

export function PageLightbox({ children, label = "Page images" }: { children: React.ReactNode; label?: string }) {
  const [handle] = React.useState(createHandle);
  const [groups, setGroups] = React.useState<Group[]>([]);
  const register = React.useCallback((group: Group) => {
    setGroups((current) =>
      [...current, group].sort((a, b) => (a.anchor.compareDocumentPosition(b.anchor) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
    );
    return () => setGroups((current) => current.filter((entry) => entry !== group));
  }, []);
  const images = React.useMemo(() => groups.flatMap((group) => group.images), [groups]);
  const [surface, setSurface] = React.useState<Surface>("article");
  const registry = React.useMemo(() => ({ handle, register, images, surface, setSurface }), [handle, register, images, surface]);
  return (
    <Registry.Provider value={registry}>
      <Lightbox.Root
        handle={handle}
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
              <NextImage
                src={item.src}
                unoptimized={/^https?:/.test(item.src)}
                width={item.width}
                height={item.height}
                sizes="100vw"
                alt={item.alt}
                draggable={false}
              />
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

// Images with their own inline presentation (for example, a carousel) still belong in the page gallery.
export function RegisterPageImages({ images }: { images: PageImage[] }) {
  const { anchor } = useLightboxGroup(images);
  return <span ref={anchor} hidden />;
}

type MediaRefs = { imageRef: (node: HTMLImageElement | null) => void; morphRef: (node: HTMLElement | null) => void };
const passiveRefs: MediaRefs = { imageRef: () => {}, morphRef: () => {} };

// Ramka resolves the close morph by slide index. Register one set of targets at a time
// so browsing from the article returns to the article, and browsing previews returns to the previews.
export function PageImageTrigger({
  surface = "article",
  index,
  children,
  ...props
}: Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  surface?: Surface;
  index: number;
  children: (refs: MediaRefs) => React.ReactNode;
}) {
  const registry = React.useContext(Registry);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const triggerId = React.useId();
  if (registry && surface !== registry.surface && (surface === "article" || registry.images[index]?.inline)) {
    return (
      <button
        {...props}
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          flushSync(() => registry.setSurface(surface));
          trigger.current?.focus({ preventScroll: true });
          registry.handle.open(index, { triggerId });
        }}
      >
        {children(passiveRefs)}
      </button>
    );
  }
  return (
    <Lightbox.Trigger {...props} ref={trigger} id={triggerId} index={index} onClick={() => registry?.setSurface(surface)}>
      {children}
    </Lightbox.Trigger>
  );
}

export function CaseStudyPreviews({ layout = "strip", className }: { layout?: "grid" | "strip"; className?: string }) {
  const registry = React.useContext(Registry);
  const desktop = useMediaQuery("lg");
  if (!registry?.images.length || desktop !== (layout === "grid")) return null;

  const previews = registry.images.map((image, index) => {
    const description = image.caption || image.alt;
    const label = `Open image ${index + 1}${description ? `: ${description}` : ""}`;
    return (
      <PageImageTrigger
        key={image.src + "-" + index}
        surface="previews"
        index={index}
        aria-label={label}
        title={description || label}
        className={cn(
          "relative block aspect-[4/3] min-w-0 cursor-zoom-in overflow-hidden rounded-md bg-muted outline-1 -outline-offset-1 outline-border transition-[outline-color] hover:outline-foreground/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
          layout === "strip" && "w-20 shrink-0 snap-start"
        )}
      >
        {({ imageRef }) => (
          <NextImage
            ref={imageRef}
            src={image.src}
            unoptimized={/^https?:/.test(image.src)}
            alt=""
            fill
            sizes="80px"
            className="object-cover"
            draggable={false}
          />
        )}
      </PageImageTrigger>
    );
  });

  return (
    <section aria-label="Case study image previews" className={cn("not-prose min-w-0", layout === "grid" ? "mt-6" : "my-4", className)}>
      <div className="mb-2 flex items-baseline justify-between text-xs text-muted-foreground">
        <span>Images</span>
        <span className="tabular-nums">{previews.length}</span>
      </div>
      {layout === "grid" ? (
        <div className={cn("grid gap-1", previews.length <= 6 ? "grid-cols-2" : "grid-cols-3")}>{previews}</div>
      ) : (
        <ScrollArea orientation="horizontal" scrollFade innerClass="snap-x snap-proximity" contentClass="flex w-max gap-1.5 py-1">
          {previews}
        </ScrollArea>
      )}
    </section>
  );
}
