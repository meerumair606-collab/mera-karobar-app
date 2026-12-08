import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";
import { ensureAdminUser, createSession } from "@/lib/auth";

export async function POST(request) {
  try {
    await ensureAdminUser();

    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: "Email and password are required" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("karrobar");

    const user = await db.collection("users").findOne({ email });
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Invalid credentials" },
        { status: 401 }
      );
    }

    const bcrypt = await import("bcryptjs");
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return NextResponse.json(
        { success: false, message: "Invalid credentials" },
        { status: 401 }
      );
    }

    await createSession(user._id.toString());

    return NextResponse.json({
      success: true,
      message: "Logged in successfully",
      user: { id: user._id, email: user.email, name: user.name, role: user.role },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
