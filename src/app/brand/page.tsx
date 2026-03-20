"use client";

import { useState, useEffect } from "react";
import { BrandProfile } from "@/lib/types";
import Link from "next/link";

export default function BrandPage() {
  const [brands, setBrands] = useState<BrandProfile[]>([]);
  const [url, setUrl] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewBrand, setPreviewBrand] = useState<Partial<BrandProfile> | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("flyermaker-brands");
    if (saved) setBrands(JSON.parse(saved));
  }, []);

  const saveBrands = (updated: BrandProfile[]) => {
    setBrands(updated);
    localStorage.setItem("flyermaker-brands", JSON.stringify(updated));
  };

  const analyzeBrand = async () => {
    if (!url.trim()) return;

    setAnalyzing(true);
    setError(null);
    setPreviewBrand(null);

    try {
      let fullUrl = url.trim();
      if (!fullUrl.startsWith("http")) {
        fullUrl = `https://${fullUrl}`;
      }

      const res = await fetch("/api/analyze-brand", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: fullUrl }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Analysis failed");

      setPreviewBrand({
        url: fullUrl,
        name: data.name || new URL(fullUrl).hostname,
        colors: data.colors || [],
        fonts: data.fonts || [],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze");
    } finally {
      setAnalyzing(false);
    }
  };

  const saveProfile = () => {
    if (!previewBrand) return;

    const profile: BrandProfile = {
      id: `brand-${Date.now()}`,
      name: previewBrand.name || "Untitled",
      url: previewBrand.url || "",
      colors: previewBrand.colors || [],
      fonts: previewBrand.fonts || [],
      createdAt: Date.now(),
    };

    saveBrands([...brands, profile]);
    setPreviewBrand(null);
    setUrl("");
  };

  const deleteBrand = (id: string) => {
    saveBrands(brands.filter((b) => b.id !== id));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-gray-900">
            FlyerMaker
          </Link>
          <Link
            href="/"
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            Back to Home
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10 space-y-10">
        {/* Analyzer */}
        <section className="space-y-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Brand Profiles
            </h1>
            <p className="mt-1 text-gray-500">
              Enter your website URL and we&apos;ll extract your brand colors and
              fonts automatically.
            </p>
          </div>

          <div className="flex gap-3">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="e.g. https://yourbrand.com"
              className="flex-1 px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              onKeyDown={(e) => e.key === "Enter" && analyzeBrand()}
            />
            <button
              onClick={analyzeBrand}
              disabled={analyzing || !url.trim()}
              className="px-6 py-3 bg-blue-500 text-white font-medium rounded-xl hover:bg-blue-600 transition-colors disabled:opacity-50"
            >
              {analyzing ? "Analyzing..." : "Analyze"}
            </button>
          </div>

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
              {error}
            </div>
          )}
        </section>

        {/* Preview */}
        {previewBrand && (
          <section className="p-6 bg-white rounded-2xl border border-gray-200 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                {previewBrand.name}
              </h2>
              <button
                onClick={saveProfile}
                className="px-4 py-2 bg-green-500 text-white text-sm font-medium rounded-xl hover:bg-green-600 transition-colors"
              >
                Save Profile
              </button>
            </div>

            <p className="text-sm text-gray-500">{previewBrand.url}</p>

            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">
                Colors
              </h3>
              <div className="flex gap-3">
                {previewBrand.colors?.map((color, i) => (
                  <div key={i} className="text-center">
                    <div
                      className="w-14 h-14 rounded-xl border border-gray-200 shadow-sm"
                      style={{ backgroundColor: color }}
                    />
                    <p className="text-xs text-gray-500 mt-1 font-mono">
                      {color}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {previewBrand.fonts && previewBrand.fonts.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">
                  Fonts
                </h3>
                <div className="flex gap-2 flex-wrap">
                  {previewBrand.fonts.map((font, i) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 bg-gray-100 rounded-lg text-sm text-gray-700"
                    >
                      {font}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Saved brands */}
        {brands.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Saved Profiles
            </h2>
            <div className="space-y-3">
              {brands.map((b) => (
                <div
                  key={b.id}
                  className="p-5 bg-white rounded-2xl border border-gray-200 flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex gap-1.5">
                      {b.colors.slice(0, 4).map((color, i) => (
                        <div
                          key={i}
                          className="w-8 h-8 rounded-lg border border-gray-200"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">{b.name}</h3>
                      <p className="text-sm text-gray-500">{b.url}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteBrand(b.id)}
                    className="text-sm text-red-400 hover:text-red-600"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
