import { NextRequest, NextResponse } from "next/server";

// Secure cookie configuration
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  maxAge: 60 * 60 * 24 * 7, // 7 days
  path: "/",
};

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("access_token")?.value;

    return NextResponse.json({
      token: token || null,
    });
  } catch (error) {
    console.error("Error getting token from cookie:", error);
    return NextResponse.json({ token: null }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token, action } = body;

    if (action === "remove") {
      // Clear the cookie
      const response = NextResponse.json({ success: true });
      response.cookies.set("access_token", "", {
        ...COOKIE_OPTIONS,
        maxAge: 0, // Immediately expire
      });
      return response;
    }

    if (action === "set" && token) {
      // Set the cookie with JWT token
      const response = NextResponse.json({ success: true });
      response.cookies.set("access_token", token, COOKIE_OPTIONS);
      return response;
    }

    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  } catch (error) {
    console.error("Error managing token cookie:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
