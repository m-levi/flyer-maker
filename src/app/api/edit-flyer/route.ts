import { NextRequest, NextResponse } from "next/server";
import { getImageModel } from "@/lib/gemini";
import { CommentPin } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const { imageData, comments, size } = await req.json();

    if (!imageData || !comments?.length) {
      return NextResponse.json(
        { error: "Image and comments are required" },
        { status: 400 }
      );
    }

    const model = getImageModel();

    const editInstructions = comments
      .filter((c: CommentPin) => !c.resolved)
      .map(
        (c: CommentPin, i: number) =>
          `${i + 1}. At position (${Math.round(c.x)}%, ${Math.round(c.y)}% from top-left): ${c.text}`
      )
      .join("\n");

    const prompt = `You are given a flyer/poster design image. Please regenerate this flyer with the following edits applied:

${editInstructions}

Keep the overall layout and style the same, but apply the requested changes precisely. The output should be a complete flyer image with the same dimensions and aspect ratio as the original (${size?.name || "same size"}).`;

    const base64Data = imageData.replace(/^data:image\/\w+;base64,/, "");

    const result = await model.generateContent([
      { text: prompt },
      {
        inlineData: {
          mimeType: "image/png",
          data: base64Data,
        },
      },
    ]);

    const response = result.response;
    const candidates = response.candidates;

    if (!candidates?.[0]?.content?.parts) {
      return NextResponse.json(
        { error: "No image generated" },
        { status: 500 }
      );
    }

    for (const part of candidates[0].content.parts) {
      const p = part as { inlineData?: { mimeType: string; data: string } };
      if (p.inlineData) {
        return NextResponse.json({
          imageData: `data:${p.inlineData.mimeType};base64,${p.inlineData.data}`,
        });
      }
    }

    return NextResponse.json(
      { error: "No image in response" },
      { status: 500 }
    );
  } catch (error) {
    console.error("Edit flyer error:", error);
    return NextResponse.json(
      { error: "Failed to edit flyer" },
      { status: 500 }
    );
  }
}
