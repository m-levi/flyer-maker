"use client";

import { FlyerContent, BrandProfile } from "@/lib/types";
import { useCallback, useState } from "react";

export default function ContentForm({
  content,
  onChange,
  brand,
  onBrandSelect,
  availableBrands,
}: {
  content: FlyerContent;
  onChange: (content: FlyerContent) => void;
  brand: BrandProfile | null;
  onBrandSelect: (brand: BrandProfile | null) => void;
  availableBrands: BrandProfile[];
}) {
  const [dragActive, setDragActive] = useState(false);

  const handleImageUpload = useCallback(
    (files: FileList | null) => {
      if (!files) return;

      Array.from(files).forEach((file) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const base64 = e.target?.result as string;
          onChange({ ...content, images: [...content.images, base64] });
        };
        reader.readAsDataURL(file);
      });
    },
    [content, onChange]
  );

  const removeImage = (index: number) => {
    const newImages = [...content.images];
    newImages.splice(index, 1);
    onChange({ ...content, images: newImages });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Add your content</h2>
        <p className="mt-1 text-gray-500">
          Fill in the text for your flyer. Only the headline is required.
        </p>
      </div>

      {/* Brand selector */}
      {availableBrands.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Brand Profile (optional)
          </label>
          <select
            value={brand?.id || ""}
            onChange={(e) => {
              const selected = availableBrands.find(
                (b) => b.id === e.target.value
              );
              onBrandSelect(selected || null);
            }}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">No brand profile</option>
            {availableBrands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          {brand && (
            <div className="mt-3 flex gap-2">
              {brand.colors.map((color, i) => (
                <div
                  key={i}
                  className="w-8 h-8 rounded-lg border border-gray-200"
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Text fields */}
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Headline <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={content.headline}
            onChange={(e) => onChange({ ...content, headline: e.target.value })}
            placeholder="e.g. SUMMER SALE - Up to 50% Off!"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Subheadline
          </label>
          <input
            type="text"
            value={content.subheadline}
            onChange={(e) =>
              onChange({ ...content, subheadline: e.target.value })
            }
            placeholder="e.g. This weekend only at all locations"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Body Text
          </label>
          <textarea
            value={content.body}
            onChange={(e) => onChange({ ...content, body: e.target.value })}
            placeholder="e.g. Shop our biggest sale of the year. All summer collections marked down."
            rows={3}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Call to Action
          </label>
          <input
            type="text"
            value={content.cta}
            onChange={(e) => onChange({ ...content, cta: e.target.value })}
            placeholder="e.g. Visit us today! 123 Main St"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Image upload */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Images (optional)
        </label>
        <div
          className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
            dragActive
              ? "border-blue-500 bg-blue-50"
              : "border-gray-200 hover:border-gray-300"
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            handleImageUpload(e.dataTransfer.files);
          }}
        >
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => handleImageUpload(e.target.files)}
            className="hidden"
            id="image-upload"
          />
          <label
            htmlFor="image-upload"
            className="cursor-pointer text-gray-500"
          >
            <svg
              className="w-10 h-10 mx-auto mb-3 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <span className="text-blue-500 font-medium">Upload images</span> or
            drag and drop
            <br />
            <span className="text-sm text-gray-400">
              Product photos, logos, etc.
            </span>
          </label>
        </div>

        {content.images.length > 0 && (
          <div className="mt-4 flex gap-3 flex-wrap">
            {content.images.map((img, i) => (
              <div key={i} className="relative group">
                <img
                  src={img}
                  alt={`Upload ${i + 1}`}
                  className="w-20 h-20 object-cover rounded-lg"
                />
                <button
                  onClick={() => removeImage(i)}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  x
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
