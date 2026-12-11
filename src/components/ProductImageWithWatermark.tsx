"use client";

import { useId } from "react";
import Image, { type ImageProps } from "next/image";

type Props = ImageProps & {
  watermarkClassName?: string;
};

export default function ProductImageWithWatermark({ watermarkClassName = "w-[24%]", ...imageProps }: Props) {
  const filterId = `product-logo-${useId().replace(/:/g, "")}`;

  return (
    <div className="relative h-full w-full">
      <Image {...imageProps} />
      <svg
        aria-hidden="true"
        viewBox="0 0 1280 428"
        className={`pointer-events-none absolute bottom-[3%] right-[3%] z-20 h-auto drop-shadow-sm ${watermarkClassName}`}
      >
        <defs>
          <filter id={filterId} colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -0.276 -0.93 -0.094 0 1.3" result="knocked" />
            <feComposite in="knocked" in2="SourceAlpha" operator="in" />
          </filter>
        </defs>
        <image href="/logo.jpeg" width="1280" height="428" opacity="0.3" filter={`url(#${filterId})`} />
      </svg>
    </div>
  );
}
