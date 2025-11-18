import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { generateVideo } from "@/lib/generators";

export async function POST(request: Request) {
  try {
    const { prompt, aspectRatio = "16:9", durationSeconds = 8 } = await request.json();

    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    const result = await generateVideo(prompt, aspectRatio, durationSeconds);

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Video generation error:", error);
    
    // Provide more helpful error messages
    let errorMessage = "Failed to generate video";
    if (error.message) {
      errorMessage = error.message;
    }
    
    // Handle common errors
    if (error.message?.includes("Generative Language API has not been used") || error.message?.includes("SERVICE_DISABLED")) {
      errorMessage = "Google Generative AI API is not enabled. Please enable it in the Google Cloud Console.";
    } else if (error.message?.includes("quota")) {
      errorMessage = "API quota exceeded. Please try again later.";
    } else if (error.message?.includes("timeout")) {
      errorMessage = "Generation timed out. Try a simpler prompt.";
    } else if (error.message?.includes("invalid")) {
      errorMessage = "Invalid request. Please check your prompt and try again.";
    }
    
    return NextResponse.json(
      { error: errorMessage, details: error.message },
      { status: 500 }
    );
  }
}