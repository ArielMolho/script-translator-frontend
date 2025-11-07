import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await auth();

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { text, sourceLanguage, targetLanguage, aiEngine } = await req.json();

    if (!text || !sourceLanguage || !targetLanguage || !aiEngine) {
      return NextResponse.json({ message: "Missing translation parameters" }, { status: 400 });
    }

    // Simulate AI translation
    const translatedText = `// Translated from ${sourceLanguage} to ${targetLanguage} by ${aiEngine}
${text}
// This is a simulated translation.`;

    return NextResponse.json(
      {
        translatedText,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Text translation API error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
