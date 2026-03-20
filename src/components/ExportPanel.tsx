"use client";

import { GeneratedFlyer, FlyerSize } from "@/lib/types";

export default function ExportPanel({
  flyer,
  size,
}: {
  flyer: GeneratedFlyer;
  size: FlyerSize;
}) {
  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = flyer.imageData;
    link.download = `flyer-${size.name.toLowerCase().replace(/\s+/g, "-")}.png`;
    link.click();
  };

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Print Flyer</title>
          <style>
            @page { margin: 0; }
            body { margin: 0; display: flex; justify-content: center; align-items: center; min-height: 100vh; }
            img { max-width: 100%; max-height: 100vh; object-fit: contain; }
          </style>
        </head>
        <body>
          <img src="${flyer.imageData}" />
          <script>window.onload = () => { window.print(); }</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleShare = async (platform: string) => {
    // Convert base64 to blob for sharing
    const response = await fetch(flyer.imageData);
    const blob = await response.blob();

    if (platform === "native" && navigator.share) {
      try {
        const file = new File([blob], "flyer.png", { type: "image/png" });
        await navigator.share({
          title: "Check out my flyer!",
          files: [file],
        });
      } catch {
        // User cancelled or sharing failed
      }
      return;
    }

    // Fallback: download and instruct
    handleDownload();

    const messages: Record<string, string> = {
      instagram:
        "Flyer downloaded! Open Instagram and create a new post with the downloaded image.",
      facebook:
        "Flyer downloaded! Open Facebook and create a new post with the downloaded image.",
      twitter:
        "Flyer downloaded! Open Twitter/X and create a new post with the downloaded image.",
    };

    if (messages[platform]) {
      alert(messages[platform]);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          Export your flyer
        </h2>
        <p className="mt-1 text-gray-500">
          Download, print, or share your finished flyer
        </p>
      </div>

      <div className="flex gap-8">
        {/* Preview */}
        <div className="flex-1">
          <div className="rounded-xl overflow-hidden shadow-lg border border-gray-200">
            <img
              src={flyer.imageData}
              alt="Your finished flyer"
              className="w-full h-auto"
            />
          </div>
          <p className="mt-2 text-sm text-gray-400 text-center">
            {size.name} - {size.width} x {size.height} {size.unit}
          </p>
        </div>

        {/* Export options */}
        <div className="w-72 shrink-0 space-y-4">
          <button
            onClick={handleDownload}
            className="w-full flex items-center gap-3 px-5 py-4 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors font-medium"
          >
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
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            Download PNG
          </button>

          <button
            onClick={handlePrint}
            className="w-full flex items-center gap-3 px-5 py-4 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors font-medium"
          >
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
                d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
              />
            </svg>
            Print
          </button>

          <div className="border-t border-gray-200 pt-4">
            <p className="text-sm font-medium text-gray-700 mb-3">
              Share to social
            </p>

            <div className="space-y-2">
              {typeof navigator !== "undefined" && "share" in navigator && (
                <button
                  onClick={() => handleShare("native")}
                  className="w-full flex items-center gap-3 px-5 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700"
                >
                  <span className="text-lg">📤</span>
                  Share...
                </button>
              )}

              <button
                onClick={() => handleShare("instagram")}
                className="w-full flex items-center gap-3 px-5 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700"
              >
                <span className="text-lg">📷</span>
                Instagram
              </button>

              <button
                onClick={() => handleShare("facebook")}
                className="w-full flex items-center gap-3 px-5 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700"
              >
                <span className="text-lg">👍</span>
                Facebook
              </button>

              <button
                onClick={() => handleShare("twitter")}
                className="w-full flex items-center gap-3 px-5 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700"
              >
                <span className="text-lg">🐦</span>
                Twitter / X
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
