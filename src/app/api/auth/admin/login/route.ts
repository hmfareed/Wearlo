import { NextRequest, NextResponse } from "next/server";
import { adminLoginAction } from "@/actions/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = await adminLoginAction(body);

    if (!result.success) {
      return NextResponse.json(result, { status: 401 });
    }

    return NextResponse.json(result, { status: 200 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Admin login failed" },
      { status: 500 }
    );
  }
}
