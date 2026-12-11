"use client";

import { useId } from "react";
import Image, { type ImageProps } from "next/image";

type Props = ImageProps & {
  watermarkClassName?: string;
};

export default function ProductImageWithWatermark({ watermarkClassName = "w-[55%]", ...imageProps }: Props) {
  const filterId = `product-logo-${useId().replace(/:/g, "")}`;

  return (
    <div className="relative h-full w-full">
      <Image {...imageProps} />
      <svg
        aria-hidden="true"
        viewBox="0 0 1280 428"
        className={`pointer-events-none absolute left-1/2 top-1/2 z-20 h-auto -translate-x-1/2 -translate-y-1/2 blur-[0.7px] drop-shadow-sm ${watermarkClassName}`}
      >
        <defs>
          <filter id={filterId} colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -0.276 -0.93 -0.094 0 1.3" result="knocked" />
            <feComposite in="knocked" in2="SourceAlpha" operator="in" result="logo" />
            <feGaussianBlur in="logo" stdDeviation="0.8" />
          </filter>
        </defs>
        <image href="/logo.jpeg" width="1280" height="428" opacity="0.22" filter={`url(#${filterId})`} />
      </svg>
    </div>
  );
}
