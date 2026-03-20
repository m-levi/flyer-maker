"use client";

import { FLYER_SIZES } from "@/lib/constants";
import { FlyerSize } from "@/lib/types";

const sizeIcons: Record<string, string> = {
  letter: "📄",
  poster: "🪧",
  "ig-square": "⬜",
  "ig-story": "📱",
  "fb-cover": "🖼",
};

export default function SizeSelector({
  selected,
  onSelect,
}: {
  selected: FlyerSize | null;
  onSelect: (size: FlyerSize) => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Choose your size</h2>
        <p className="mt-1 text-gray-500">
          What are you making this flyer for?
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {FLYER_SIZES.map((size) => (
          <button
            key={size.id}
            onClick={() => onSelect(size)}
            className={`relative p-6 rounded-2xl border-2 text-left transition-all hover:shadow-md ${
              selected?.id === size.id
                ? "border-blue-500 bg-blue-50 shadow-md"
                : "border-gray-200 hover:border-gray-300 bg-white"
            }`}
          >
            <div className="flex items-start gap-4">
              <span className="text-3xl">{sizeIcons[size.id]}</span>
              <div>
                <h3 className="font-semibold text-gray-900 text-lg">
                  {size.name}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  {size.width} x {size.height} {size.unit}
                </p>
              </div>
            </div>
            {selected?.id === size.id && (
              <div className="absolute top-4 right-4 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
