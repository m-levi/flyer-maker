import { NextRequest, NextResponse } from "next/server";
import { getTextModel } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();

    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    // Fetch the website HTML
    let html: string;
    try {
      const response = await fetch(url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; FlyerMaker/1.0; +https://flyermaker.app)",
        },
      });
      html = await response.text();
    } catch {
      return NextResponse.json(
        { error: "Could not fetch the website. Check the URL and try again." },
        { status: 400 }
      );
    }

    // Truncate HTML to avoid token limits
    const truncatedHtml = html.substring(0, 30000);

    const model = getTextModel();

    const prompt = `Analyze this website's HTML and extract the brand's visual identity. Return a JSON object with these fields:

1. "colors" - an array of 4-6 hex color codes that represent the brand's color palette (primary, secondary, accent colors found in CSS, inline styles, or meta tags)
2. "fonts" - an array of font family names used on the site (from CSS, Google Fonts links, or font-face declarations)
3. "brandName" - the brand/company name extracted from the page title, og:title, or prominent headings
4. "style" - a brief 1-sentence description of the brand's visual style (e.g. "Modern and minimal with warm earth tones")

IMPORTANT: Return ONLY valid JSON, no markdown, no explanation.

Here is the HTML:

${truncatedHtml}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    // Parse the JSON from Gemini's response
    const cleanedText = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const brandData = JSON.parse(cleanedText);

    return NextResponse.json({
      colors: brandData.colors || [],
      fonts: brandData.fonts || [],
      name: brandData.brandName || "",
      style: brandData.style || "",
    });
  } catch (error) {
    console.error("Analyze brand error:", error);
    return NextResponse.json(
      { error: "Failed to analyze brand" },
      { status: 500 }
    );
  }
}
