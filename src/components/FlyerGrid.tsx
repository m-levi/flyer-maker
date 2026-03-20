"use client";

import { GeneratedFlyer } from "@/lib/types";

export default function FlyerGrid({
  flyers,
  selectedId,
  onSelect,
  loading,
  onRetry,
}: {
  flyers: GeneratedFlyer[];
  selectedId: string | undefined;
  onSelect: (id: string) => void;
  loading: boolean;
  onRetry: () => void;
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {loading ? "Generating your flyers..." : "Pick your favorite"}
          </h2>
          <p className="mt-1 text-gray-500">
            {loading
              ? "AI is creating 4 unique designs for you"
              : "Click a design to select it, then continue to edit"}
          </p>
        </div>
        {!loading && flyers.length > 0 && (
          <button
            onClick={onRetry}
            className="px-4 py-2 text-sm font-medium text-blue-600 border border-blue-200 rounded-xl hover:bg-blue-50 transition-colors"
          >
            Generate More
          </button>
        )}
      </div>

      {loading && (
        <div className="grid grid-cols-2 gap-6">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="aspect-[17/22] bg-gray-100 rounded-2xl animate-pulse flex items-center justify-center"
            >
              <div className="text-center text-gray-400">
                <svg
                  className="w-12 h-12 mx-auto mb-2 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                <p className="text-sm">Design {i + 1}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && flyers.length > 0 && (
        <div className="grid grid-cols-2 gap-6">
          {flyers.map((flyer) => (
            <button
              key={flyer.id}
              onClick={() => onSelect(flyer.id)}
              className={`relative rounded-2xl overflow-hidden border-2 transition-all hover:shadow-lg ${
                selectedId === flyer.id
                  ? "border-blue-500 shadow-lg ring-2 ring-blue-200"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <img
                src={flyer.imageData}
                alt="Generated flyer option"
                className="w-full h-auto"
              />
              {selectedId === flyer.id && (
                <div className="absolute top-3 right-3 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center shadow-lg">
                  <svg
                    className="w-5 h-5 text-white"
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
      )}

      {!loading && flyers.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <p>No flyers generated yet. Go back and fill in your content.</p>
        </div>
      )}
    </div>
  );
}
