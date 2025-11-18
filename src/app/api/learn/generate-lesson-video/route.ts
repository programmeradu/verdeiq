import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { lessonTitle, lessonContent, duration = "8" } = body;

    if (!lessonTitle) {
      return NextResponse.json(
        { error: "Lesson title is required" },
        { status: 400 }
      );
    }

    // Generate a sustainability-focused video prompt
    const videoPrompt = generateVideoPrompt(lessonTitle, lessonContent);

    // Call Gemini API to generate video using Veo 3.1
    const geminiApiKey = process.env.GEMINI_API_KEY;
    if (!geminiApiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY not configured" },
        { status: 500 }
      );
    }

    // Use Veo 3.1 for video generation
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/veo-3.1-generate-preview:predictLongRunning?key=${geminiApiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instances: [{
            prompt: videoPrompt
          }],
          parameters: {
            aspectRatio: "16:9",
            durationSeconds: duration,
            personGeneration: "allow_all"
          }
        })
      }
    );

    if (!response.ok) {
      const error = await response.text();
      console.error("Veo API error:", error);
      return NextResponse.json(
        { error: "Failed to generate video" },
        { status: 500 }
      );
    }

    const data = await response.json();
    const operationName = data.name;

    // Poll for completion
    let videoReady = false;
    let videoUrl = null;
    let attempts = 0;
    const maxAttempts = 60; // 10 minutes max wait

    while (!videoReady && attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 10000)); // Wait 10 seconds

      const statusResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/${operationName}?key=${geminiApiKey}`
      );

      const statusData = await statusResponse.json();

      if (statusData.done) {
        videoReady = true;
        videoUrl = statusData.response?.generateVideoResponse?.generatedSamples?.[0]?.video?.uri;
      }

      attempts++;
    }

    if (!videoUrl) {
      return NextResponse.json(
        { error: "Video generation timed out or failed" },
        { status: 500 }
      );
    }

    // Download the video to get the actual URL
    const downloadResponse = await fetch(videoUrl, {
      headers: { "x-goog-api-key": geminiApiKey }
    });

    if (!downloadResponse.ok) {
      return NextResponse.json(
        { error: "Failed to download generated video" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      videoUrl,
      prompt: videoPrompt,
      duration: parseInt(duration),
      model: "veo-3.1-generate-preview"
    });

  } catch (error: any) {
    console.error("Video generation error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate video" },
      { status: 500 }
    );
  }
}

function generateVideoPrompt(title: string, content?: string): string {
  // Create a cinematic, educational video prompt for sustainability topics
  const basePrompt = `A professional educational video for sustainability training.

Topic: ${title}

Style: Clean, modern, professional business setting with natural lighting. 
Camera: Medium shots and close-ups with smooth transitions.
Tone: Educational, positive, and inspiring about sustainable business practices.

Content: 
${content ? `Focus on: ${content}` : "Show relevant sustainability concepts visually"}

Include:
- Professional business environment
- Green/eco-friendly visual elements
- Data visualizations and charts if relevant
- Natural outdoor elements (plants, greenery)
- Diverse team of professionals
- Positive, action-oriented atmosphere

Cinematic quality with ambient sound design.`;

  return basePrompt;
}
