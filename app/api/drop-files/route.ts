import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await auth();

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const files = formData.getAll("files") as File[];
    const sourceLanguage = formData.get("sourceLanguage") as string;
    const targetLanguage = formData.get("targetLanguage") as string;
    const aiEngine = formData.get("aiEngine") as string;

    if (!files || files.length === 0) {
      return NextResponse.json({ message: "No files uploaded" }, { status: 400 });
    }

    const MAX_FILES = 5;
    const MAX_FILE_SIZE = 1 * 1024 * 1024; // 1MB

    if (files.length > MAX_FILES) {
      return NextResponse.json({ message: `Maximum ${MAX_FILES} files allowed.` }, { status: 400 });
    }

    for (const file of files) {
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json({ message: `File ${file.name} exceeds the 1MB limit.` }, { status: 400 });
      }
    }

    if (!sourceLanguage || !targetLanguage || !aiEngine) {
      return NextResponse.json({ message: "Missing translation parameters" }, { status: 400 });
    }

    const translations: { fileName: string; content: string; success: boolean; error?: string }[] = [];
    let successfulTranslations = 0;
    let failedTranslations = 0;

    for (const file of files) {
      try {
        const fileContent = await file.text();
        // Simulate AI translation
        const translatedContent = `// Translated from ${sourceLanguage} to ${targetLanguage} by ${aiEngine}\n${fileContent}\n// This is a simulated translation.`;

        translations.push({
          fileName: `translated_${file.name}`,
          content: translatedContent,
          success: true,
        });
        successfulTranslations++;
      } catch (error) {
        console.error(`Error processing file ${file.name}:`, error);
        translations.push({
          fileName: file.name,
          content: "",
          success: false,
          error: "Failed to process file content",
        });
        failedTranslations++;
      }
    }

    return NextResponse.json(
      {
        total: files.length,
        successful: successfulTranslations,
        failed: failedTranslations,
        translations,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("File translation API error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
