import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export function getImageModel() {
  return genAI.getGenerativeModel({
    model: "gemini-2.0-flash-exp",
    generationConfig: {
      // @ts-expect-error - responseModalities is valid but not in types yet
      responseModalities: ["Text", "Image"],
    },
  });
}

export function getTextModel() {
  return genAI.getGenerativeModel({
    model: "gemini-2.0-flash-exp",
  });
}
