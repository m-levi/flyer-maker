import { NextRequest, NextResponse } from "next/server";
import { getImageModel } from "@/lib/gemini";
import { FlyerSize, FlyerContent, BrandProfile } from "@/lib/types";

function buildPrompt(
  content: FlyerContent,
  size: FlyerSize,
  brand: BrandProfile | null,
  variation: number
): string {
  const sizeDesc =
    size.unit === "in"
      ? `${size.width}x${size.height} inches (${size.name})`
      : `${size.width}x${size.height}px (${size.name})`;

  const colorPalette = brand?.colors?.length
    ? `Use these brand colors: ${brand.colors.join(", ")}.`
    : "";

  const fontInfo = brand?.fonts?.length
    ? `Prefer these fonts or similar styles: ${brand.fonts.join(", ")}.`
    : "";

  const variations = [
    "Use a bold, modern layout with large typography and geometric shapes. Make it eye-catching with strong contrast.",
    "Use an elegant, clean layout with plenty of whitespace. Sophisticated and minimal with refined typography.",
    "Use a vibrant, energetic layout with dynamic angles and bright accents. Fun and approachable feel.",
    "Use a classic, professional layout with structured grid. Trustworthy and polished with balanced composition.",
  ];

  const imageContext = content.images?.length
    ? "Incorporate the provided product/brand imagery prominently into the design."
    : "";

  return `Create a professional retail flyer/poster design for print or digital use.

SIZE: ${sizeDesc} - make sure the design fills this exact format with proper aspect ratio.

CONTENT TO INCLUDE:
- Headline: "${content.headline}"
${content.subheadline ? `- Subheadline: "${content.subheadline}"` : ""}
${content.body ? `- Body text: "${content.body}"` : ""}
${content.cta ? `- Call to action: "${content.cta}"` : ""}

STYLE DIRECTION: ${variations[variation % 4]}

${colorPalette}
${fontInfo}
${imageContext}

DESIGN REQUIREMENTS:
- Professional retail/commercial quality
- All text must be clearly readable and properly sized
- Strong visual hierarchy (headline largest, then subheadline, body, CTA)
- The CTA should stand out (button, banner, or highlighted text)
- Include decorative elements appropriate for a retail flyer
- Do NOT include any placeholder images or lorem ipsum
- Generate the complete flyer as a single cohesive image
- The image should be the exact aspect ratio for ${size.name}`;
}

export async function POST(req: NextRequest) {
  try {
    const { content, size, brand, count = 4 } = await req.json();

    if (!content || !size) {
      return NextResponse.json(
        { error: "Content and size are required" },
        { status: 400 }
      );
    }

    const model = getImageModel();

    const promises = Array.from({ length: count }, (_, i) => {
      const prompt = buildPrompt(content, size, brand, i);

      // If user uploaded images, include the first one as context
      if (content.images?.length > 0) {
        return model.generateContent([
          { text: prompt },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: content.images[0].replace(/^data:image\/\w+;base64,/, ""),
            },
          },
        ]);
      }

      return model.generateContent([{ text: prompt }]);
    });

    const results = await Promise.allSettled(promises);

    const flyers = results
      .map((result, index) => {
        if (result.status === "rejected") {
          console.error(`Generation ${index} failed:`, result.reason);
          return null;
        }

        const response = result.value.response;
        const candidates = response.candidates;

        if (!candidates?.[0]?.content?.parts) return null;

        for (const part of candidates[0].content.parts) {
          const p = part as { inlineData?: { mimeType: string; data: string } };
          if (p.inlineData) {
            return {
              id: `flyer-${Date.now()}-${index}`,
              imageData: `data:${p.inlineData.mimeType};base64,${p.inlineData.data}`,
              prompt: buildPrompt(content, size, brand, index),
            };
          }
        }

        return null;
      })
      .filter(Boolean);

    return NextResponse.json({ flyers });
  } catch (error) {
    console.error("Generate error:", error);
    return NextResponse.json(
      { error: "Failed to generate flyers" },
      { status: 500 }
    );
  }
}
