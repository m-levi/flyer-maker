"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BrandProfile } from "@/lib/types";

export default function Home() {
  const [brands, setBrands] = useState<BrandProfile[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("flyermaker-brands");
    if (saved) setBrands(JSON.parse(saved));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">FlyerMaker</h1>
          <Link
            href="/brand"
            className="text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
          >
            Brand Settings
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-16">
        {/* Hero */}
        <div className="text-center space-y-6 mb-16">
          <h2 className="text-5xl font-bold text-gray-900 tracking-tight">
            Beautiful flyers,
            <br />
            in minutes.
          </h2>
          <p className="text-xl text-gray-500 max-w-lg mx-auto">
            AI-powered flyer generator for retail stores. Pick a size, add your
            text, and get stunning designs instantly.
          </p>
          <Link
            href="/create"
            className="inline-flex items-center gap-2 px-8 py-4 bg-blue-500 text-white text-lg font-medium rounded-2xl hover:bg-blue-600 transition-colors shadow-lg shadow-blue-500/20"
          >
            Create New Flyer
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
          </Link>
        </div>

        {/* How it works */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-16">
          {[
            {
              step: "1",
              title: "Choose size & content",
              desc: "Pick your format and add your headline, body text, and call to action.",
            },
            {
              step: "2",
              title: "AI generates options",
              desc: "Get 4 unique flyer designs instantly. Regenerate as many times as you want.",
            },
            {
              step: "3",
              title: "Edit, print & share",
              desc: "Pin comments to request edits, then download, print, or share to social.",
            },
          ].map((item) => (
            <div key={item.step} className="text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 font-bold text-lg flex items-center justify-center mx-auto">
                {item.step}
              </div>
              <h3 className="font-semibold text-gray-900 text-lg">
                {item.title}
              </h3>
              <p className="text-gray-500 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Brand profiles */}
        {brands.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">
                Your Brand Profiles
              </h3>
              <Link
                href="/brand"
                className="text-sm text-blue-500 hover:text-blue-600"
              >
                Manage
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {brands.map((b) => (
                <div
                  key={b.id}
                  className="p-4 bg-white rounded-xl border border-gray-200 flex items-center gap-4"
                >
                  <div className="flex gap-1">
                    {b.colors.slice(0, 4).map((color, i) => (
                      <div
                        key={i}
                        className="w-6 h-6 rounded-md"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">
                      {b.name}
                    </p>
                    <p className="text-xs text-gray-400">{b.url}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
