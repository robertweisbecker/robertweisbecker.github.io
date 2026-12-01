import { Image, type ImageProps } from "@/components/image";
import { ImageToggle } from "@/components/blocks/image-toggle";
import { ProjectImageCarousel } from "@/components/blocks/project-image-carousel";
import { CaseStudyPreviews, RegisterPageImages } from "@/components/blocks/page-lightbox";
import { CaseStudyHtmlImage } from "@/components/blocks/case-study-html-image";
import { lightboxImage } from "@/lib/lightbox-image";
import NextImage, { type ImageProps as NextImageProps, type StaticImageData } from "next/image";
import type { ComponentProps } from "react";

function CaseStudyFigure(props: ImageProps) {
  const caption = typeof props.caption === "string" ? props.caption : undefined;
  const { src, width, height } = props;
  const image = typeof src === "string" ? (width && height ? { src, width, height } : null) : src;
  return (
    <>
      {image && <RegisterPageImages images={[lightboxImage(image, props.alt || caption || "", caption)]} />}
      <Image {...props} alt={props.alt ?? caption ?? ""} />
    </>
  );
}

function CaseStudyPhoto(props: NextImageProps & { src: StaticImageData }) {
  return (
    <>
      <RegisterPageImages images={[lightboxImage(props.src, props.alt)]} />
      <NextImage {...props} />
    </>
  );
}

function CaseStudyCarousel(props: ComponentProps<typeof ProjectImageCarousel>) {
  return (
    <>
      <RegisterPageImages images={props.slides.map(({ src, alt, caption }) => lightboxImage(src, alt, caption))} />
      <ProjectImageCarousel {...props} />
    </>
  );
}

function CaseStudyComparison(props: ComponentProps<typeof ImageToggle>) {
  return (
    <>
      {props.mode && props.mode !== "tabs" && (
        <RegisterPageImages
          images={[lightboxImage(props.before, props.tab1 || "Before"), lightboxImage(props.after, props.tab2 || "After")]}
        />
      )}
      <ImageToggle {...props} />
    </>
  );
}

export const caseStudyMedia = {
  CaseStudyPreviews,
  CaseStudyPhoto,
  CaseStudyHtmlImage,
  img: CaseStudyHtmlImage,
  Image: CaseStudyFigure,
  ImageToggle: CaseStudyComparison,
  ProjectImageCarousel: CaseStudyCarousel,
  ProjectCarousel: CaseStudyCarousel,
};
