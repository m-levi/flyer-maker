"use client";

import { useState, useEffect, useCallback } from "react";
import {
  FlyerSize,
  FlyerContent,
  BrandProfile,
  GeneratedFlyer,
  CommentPin,
} from "@/lib/types";
import SizeSelector from "@/components/SizeSelector";
import ContentForm from "@/components/ContentForm";
import FlyerGrid from "@/components/FlyerGrid";
import FlyerEditor from "@/components/FlyerEditor";
import ExportPanel from "@/components/ExportPanel";
import Link from "next/link";

const STEPS = ["Size", "Content", "Generate", "Edit", "Export"];

export default function CreatePage() {
  const [step, setStep] = useState(0);
  const [size, setSize] = useState<FlyerSize | null>(null);
  const [content, setContent] = useState<FlyerContent>({
    headline: "",
    subheadline: "",
    body: "",
    cta: "",
    images: [],
  });
  const [brand, setBrand] = useState<BrandProfile | null>(null);
  const [brands, setBrands] = useState<BrandProfile[]>([]);
  const [flyers, setFlyers] = useState<GeneratedFlyer[]>([]);
  const [selectedFlyer, setSelectedFlyer] = useState<string | undefined>();
  const [comments, setComments] = useState<CommentPin[]>([]);
  const [generating, setGenerating] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load brands from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("flyermaker-brands");
    if (saved) {
      setBrands(JSON.parse(saved));
    }
  }, []);

  const generateFlyers = useCallback(async () => {
    if (!size || !content.headline) return;
    setGenerating(true);
    setError(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, size, brand, count: 4 }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Generation failed");

      if (data.flyers?.length > 0) {
        setFlyers((prev) => [...prev, ...data.flyers]);
      } else {
        setError("No flyers were generated. Please try again.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setGenerating(false);
    }
  }, [size, content, brand]);

  // Auto-generate when reaching step 2
  useEffect(() => {
    if (step === 2 && flyers.length === 0 && !generating) {
      generateFlyers();
    }
  }, [step, flyers.length, generating, generateFlyers]);

  const applyEdits = async () => {
    const selected = flyers.find((f) => f.id === selectedFlyer);
    if (!selected || comments.length === 0) return;

    setEditLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/edit-flyer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageData: selected.imageData,
          comments: comments.filter((c) => !c.resolved),
          size,
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Edit failed");

      // Add new flyer and select it
      const newFlyer: GeneratedFlyer = {
        id: `flyer-edited-${Date.now()}`,
        imageData: data.imageData,
        prompt: "Edited version",
      };
      setFlyers((prev) => [...prev, newFlyer]);
      setSelectedFlyer(newFlyer.id);
      // Mark all comments as resolved
      setComments((prev) => prev.map((c) => ({ ...c, resolved: true })));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Edit failed");
    } finally {
      setEditLoading(false);
    }
  };

  const canProceed = () => {
    switch (step) {
      case 0:
        return size !== null;
      case 1:
        return content.headline.trim().length > 0;
      case 2:
        return selectedFlyer !== undefined;
      case 3:
        return selectedFlyer !== undefined;
      default:
        return false;
    }
  };

  const selectedFlyerObj = flyers.find((f) => f.id === selectedFlyer);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-gray-900">
            FlyerMaker
          </Link>

          {/* Step indicator */}
          <div className="flex items-center gap-2">
            {STEPS.map((label, i) => (
              <div key={label} className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (i < step) setStep(i);
                  }}
                  disabled={i > step}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    i === step
                      ? "bg-blue-500 text-white"
                      : i < step
                      ? "bg-blue-100 text-blue-700 hover:bg-blue-200 cursor-pointer"
                      : "bg-gray-100 text-gray-400"
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs">
                    {i < step ? "✓" : i + 1}
                  </span>
                  <span className="hidden sm:inline">{label}</span>
                </button>
                {i < STEPS.length - 1 && (
                  <div
                    className={`w-6 h-px ${
                      i < step ? "bg-blue-300" : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-5xl mx-auto px-6 py-10">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
            {error}
            <button
              onClick={() => setError(null)}
              className="ml-3 text-red-500 hover:text-red-700 font-medium"
            >
              Dismiss
            </button>
          </div>
        )}

        {step === 0 && (
          <SizeSelector selected={size} onSelect={setSize} />
        )}

        {step === 1 && (
          <ContentForm
            content={content}
            onChange={setContent}
            brand={brand}
            onBrandSelect={setBrand}
            availableBrands={brands}
          />
        )}

        {step === 2 && (
          <FlyerGrid
            flyers={flyers}
            selectedId={selectedFlyer}
            onSelect={setSelectedFlyer}
            loading={generating}
            onRetry={generateFlyers}
          />
        )}

        {step === 3 && selectedFlyerObj && (
          <FlyerEditor
            flyer={selectedFlyerObj}
            comments={comments}
            onAddComment={(c) => setComments((prev) => [...prev, c])}
            onRemoveComment={(id) =>
              setComments((prev) => prev.filter((c) => c.id !== id))
            }
            onApplyEdits={applyEdits}
            loading={editLoading}
          />
        )}

        {step === 4 && selectedFlyerObj && (
          <ExportPanel flyer={selectedFlyerObj} size={size!} />
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-10 pt-6 border-t border-gray-200">
          <button
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="px-6 py-3 text-sm font-medium text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Back
          </button>

          {step < STEPS.length - 1 && (
            <button
              onClick={() => setStep((s) => s + 1)}
              disabled={!canProceed()}
              className="px-6 py-3 text-sm font-medium bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              {step === 2 ? "Edit Selected" : step === 3 ? "Export" : "Next"}
            </button>
          )}

          {step === STEPS.length - 1 && (
            <Link
              href="/"
              className="px-6 py-3 text-sm font-medium bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors"
            >
              Done
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}
