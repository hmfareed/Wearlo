import { NextRequest, NextResponse } from "next/server";
import { forgotPasswordAction } from "@/actions/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = await forgotPasswordAction(body);

    if (!result.success) {
      return NextResponse.json(result, { status: 400 });
    }

    return NextResponse.json(result, { status: 200 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to process request" },
      { status: 500 }
    );
  }
}
