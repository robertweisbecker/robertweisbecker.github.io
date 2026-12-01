"use client";

import { ImageModal, LightboxFigure } from "@/components/blocks/image-modal";
import { LightboxBoundary, useLightboxGroup } from "./page-lightbox";
import type { ImageProps } from "@/components/image";
import { Badge } from "@/components/ui/badge";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { lightboxImage } from "@/lib/lightbox-image";
import NextImage, { type StaticImageData } from "next/image";
import * as React from "react";

interface ImageToggleProps {
  before: StaticImageData;
  after: StaticImageData;
  tab1?: string;
  tab2?: string;
  mode?: "tabs" | "slider" | "comparison";
  description?: React.ReactNode;
  imageProps?: Omit<ImageProps, "src">;
}

export function ImageToggle({ before, after, tab1 = "Before", tab2 = "After", mode = "tabs", imageProps }: ImageToggleProps) {
  const [sliderValue, setSliderValue] = React.useState(0);
  if (mode === "comparison") {
    return (
      <figure className="not-prose flex flex-col justify-center">
        <ResizablePanelGroup className="relative aspect-video rounded-xl squircle" orientation="horizontal">
          <ResizablePanel defaultSize="50%" minSize="0%" maxSize="100%" className="group relative rounded-s-xl rounded-e-xs squircle">
            <NextImage src={before} className="h-full w-auto max-w-none object-cover object-left" alt="" />
            <Badge
              variant="outline"
              className="absolute top-2 left-2 z-1 translate-y-0.5 opacity-0 transition-[translate,opacity] duration-100 ease-out group-hover:translate-0 group-hover:opacity-100"
            >
              {tab1}
            </Badge>
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize="50%" minSize="0%" maxSize="100%" className="group relative rounded-s-xs rounded-e-xl squircle">
            <NextImage src={after} className="absolute right-0 h-full w-auto max-w-none object-cover object-right" alt="" />
            <Badge
              variant="outline"
              className="absolute top-2 right-2 z-1 translate-y-0.5 opacity-0 transition-[translate,opacity] duration-100 ease-out group-hover:translate-0 group-hover:opacity-100"
            >
              {tab2}
            </Badge>
          </ResizablePanel>
        </ResizablePanelGroup>
      </figure>
    );
  }

  if (mode === "slider") {
    return (
      <figure className="not-prose flex flex-col justify-center">
        <div className="relative overflow-hidden rounded-2xl">
          <NextImage src={before} className="h-auto w-full" alt="Before image" />
          <NextImage
            src={after}
            className="absolute inset-0 z-1 h-full w-full object-cover"
            style={{ opacity: sliderValue / 100 }}
            alt="After image"
          />
        </div>
        <figcaption className="mx-auto grid w-full max-w-xs flex-1 grid-cols-[auto_1fr_auto] items-center gap-4 p-3 text-xs text-muted-foreground">
          <p>{tab1}</p>
          <Slider
            min={0}
            max={100}
            step={1}
            value={[sliderValue]}
            onValueChange={(value) => setSliderValue(Array.isArray(value) ? value[0] : value)}
            className="z-10"
            aria-label="Image 2 opacity"
          />
          <p>{tab2}</p>
        </figcaption>
      </figure>
    );
  }

  return (
    <LightboxBoundary>
      <ImageTabs {...{ before, after, tab1, tab2, imageProps }} />
    </LightboxBoundary>
  );
}

function ImageTabs({ before, after, tab1 = "Before", tab2 = "After", imageProps }: ImageToggleProps) {
  const [activeTab, setActiveTab] = React.useState<"before" | "after">("before");
  const [shouldLoadAfter, setShouldLoadAfter] = React.useState(false);

  const prepareAfterImage = React.useCallback(() => {
    setShouldLoadAfter(true);
  }, []);

  const handleTabChange = React.useCallback((value: "before" | "after" | null) => {
    if (value !== "before" && value !== "after") {
      return;
    }

    if (value === "after") {
      setShouldLoadAfter(true);
    }
    setActiveTab(value);
  }, []);

  const caption = imageProps?.caption;
  const text = typeof caption === "string" ? caption : undefined;
  const images = React.useMemo(
    () => [
      { ...lightboxImage(before, tab1, text ? `${tab1} · ${text}` : tab1), inline: true, reveal: () => handleTabChange("before") },
      { ...lightboxImage(after, tab2, text ? `${tab2} · ${text}` : tab2), inline: true, reveal: () => handleTabChange("after") },
    ],
    [before, after, tab1, tab2, text, handleTabChange]
  );
  const { anchor, index } = useLightboxGroup(images);
  return (
    <Tabs
      value={activeTab}
      onValueChange={handleTabChange}
      onPointerEnter={prepareAfterImage}
      onFocusCapture={prepareAfterImage}
      className="not-prose w-full min-w-0"
    >
      <span hidden ref={anchor} />
      <TabsList className="-ms-2" variant="pill">
        <TabsTrigger value="before">{tab1}</TabsTrigger>
        <TabsTrigger value="after">{tab2}</TabsTrigger>
      </TabsList>
      {/* <div className="-mx-4 w-[calc(100%+(--spacing(8)))]"> */}
      <TabsContent value="before">
        <LightboxFigure index={index} src={before} alt={`${tab1} image`} caption={imageProps?.caption} className="mt-0" />
      </TabsContent>
      <TabsContent value="after" keepMounted={shouldLoadAfter}>
        {shouldLoadAfter && (
          <LightboxFigure
            index={index < 0 ? -1 : index + 1}
            src={after}
            alt={`${tab2} image`}
            caption={imageProps?.caption}
            loading={imageProps?.loading ?? "eager"}
            className="mt-0"
          />
        )}
      </TabsContent>
      {/* </div> */}
    </Tabs>
  );
}

export function ImageToggle2({ before, after, tab1 = "Before", tab2 = "After" }: ImageToggleProps) {
  return (
    <div className="relative z-10 overflow-hidden rounded-2xl border border-transparent bg-background p-1 shadow-lg ring-1 shadow-black/6.5 ring-border backdrop-blur">
      <div className="-mb-px flex h-9">
        <div className="-me-px mt-3 w-5 rounded-br-xl border-e border-b bg-card" />
        <div className="mb-3 w-5 rounded-tl-xl border-t border-l bg-card" />
        <div className="flex h-full items-center gap-1.5 border-y border-b-card font-mono text-xs">response.json</div>
        <div className="mb-3 w-5 rounded-tr-xl bg-destructive" />

        {/* <div className="bg-destructive grid h-full grid-cols-[auto_1fr_auto]"> */}
        {/* <div className="translate-px bg-card h-1/2 w-5 -translate-y-px">
          </div> */}
        {/* <div className="bg-success mt-px h-full rounded-tr-xl border-r border-t" /> */}
        <div className="-ms-px mt-3 w-5 rounded-bl-xl border-b border-l bg-none" />
        {/* <div className="bg-destructive h-full w-5">
            <div className="bg-card h-1/2 translate-y-[200%]">
              <div className="bg-destructive -mt-px h-full rounded-tr-xl border-r border-t" />
            </div>
          </div> */}
        {/* </div> */}
      </div>
      <div className="h-96 rounded-xl border bg-card pt-9">
        <div className="h-full overflow-auto mask-y-from-80%">
          <Tabs className="my-16 items-center">
            <TabsList variant="pill">
              <TabsTrigger value="before">{tab1}</TabsTrigger>
              <TabsTrigger value="after">{tab2}</TabsTrigger>
            </TabsList>
            <TabsContent value="after" keepMounted>
              <ImageModal src={after} className="-mx-5" />
            </TabsContent>
            <TabsContent value="before" keepMounted>
              <ImageModal src={before} className="-mx-5" />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
