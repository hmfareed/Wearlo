import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import crypto from "crypto";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const folder = (formData.get("folder") as string) || "general";
    
    // Sanitize folder name
    const sanitizedFolder = folder.replace(/[^a-zA-Z0-9_-]/g, "");
    
    // Accept "file" (single) or "files" (multiple)
    const fileEntries = formData.getAll("files");
    const singleFile = formData.get("file") as File | null;

    const filesToProcess: File[] = [];
    if (fileEntries && fileEntries.length > 0) {
      for (const item of fileEntries) {
        if (item instanceof File) {
          filesToProcess.push(item);
        }
      }
    } else if (singleFile instanceof File) {
      filesToProcess.push(singleFile);
    }

    if (filesToProcess.length === 0) {
      return NextResponse.json(
        { success: false, error: "No image file provided." },
        { status: 400 }
      );
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads", sanitizedFolder);
    await fs.mkdir(uploadDir, { recursive: true });

    const uploadedUrls: string[] = [];

    for (const file of filesToProcess) {
      if (!ALLOWED_MIME_TYPES.has(file.type)) {
        return NextResponse.json(
          {
            success: false,
            error: `Unsupported file type: ${file.type}. Allowed types: JPEG, PNG, WEBP, GIF, AVIF.`,
          },
          { status: 400 }
        );
      }

      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          {
            success: false,
            error: `File "${file.name}" exceeds maximum allowed size of 10MB.`,
          },
          { status: 400 }
        );
      }

      // Determine extension
      let ext = path.extname(file.name).toLowerCase();
      if (!ext || ext === ".") {
        if (file.type === "image/jpeg") ext = ".jpg";
        else if (file.type === "image/png") ext = ".png";
        else if (file.type === "image/webp") ext = ".webp";
        else if (file.type === "image/gif") ext = ".gif";
        else if (file.type === "image/avif") ext = ".avif";
        else ext = ".jpg";
      }

      const randomId = crypto.randomBytes(8).toString("hex");
      const safeBase = path
        .basename(file.name, ext)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, 30);
      const filename = `${Date.now()}-${safeBase || "img"}-${randomId}${ext}`;
      const filePath = path.join(uploadDir, filename);

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      await fs.writeFile(filePath, buffer);

      const publicUrl = `/uploads/${sanitizedFolder}/${filename}`;
      uploadedUrls.push(publicUrl);
    }

    return NextResponse.json({
      success: true,
      url: uploadedUrls[0], // primary / first URL
      urls: uploadedUrls,
    });
  } catch (error: any) {
    console.error("Upload API Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to process image upload." },
      { status: 500 }
    );
  }
}
