"use client";

import { useState } from "react";
import ProductImageWithWatermark from "@/components/ProductImageWithWatermark";

type Props = {
  images: string[];
  title: string;
  imageAlt: string;
};

export default function ProductImageGallery({ images, title, imageAlt }: Props) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selectedImage = images[selectedIndex] ?? images[0];
  if (!selectedImage) return null;

  return (
    <div>
      <div className="product-media relative aspect-[4/3] w-full rounded-[2rem] border border-white bg-white p-3 shadow-xl shadow-brand/10">
        <ProductImageWithWatermark
          key={selectedImage}
          src={selectedImage}
          alt={selectedIndex === 0 ? imageAlt || title : `${title}, alternate view ${selectedIndex + 1}`}
          fill
          unoptimized={selectedImage.startsWith("http")}
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="rounded-[1.5rem] object-contain p-8"
        />
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3" role="group" aria-label={`${title} product images`}>
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setSelectedIndex(index)}
              aria-label={`View ${title} image ${index + 1}`}
              aria-pressed={selectedIndex === index}
              className={`product-media relative aspect-square overflow-hidden rounded-xl border bg-white p-1 transition ${
                selectedIndex === index ? "border-brand ring-2 ring-brand/20" : "border-brand/10 hover:border-brand/40"
              }`}
            >
              <ProductImageWithWatermark
                src={image}
                alt=""
                fill
                unoptimized={image.startsWith("http")}
                sizes="100px"
                className="object-contain p-2"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
