import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("karrobar");

    let settings = await db.collection("settings").findOne({});
    if (!settings) {
      settings = {
        businessName: "Karrobar Business",
        businessAddress: "",
        phone: "",
        email: "",
        currency: "PKR",
        taxRate: 0,
        invoicePrefix: "INV",
        createdAt: new Date(),
      };
      await db.collection("settings").insertOne(settings);
    }

    return NextResponse.json({ success: true, settings });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const client = await clientPromise;
    const db = client.db("karrobar");

    await db.collection("settings").updateOne(
      {},
      { $set: { ...body, updatedAt: new Date() } },
      { upsert: true }
    );

    return NextResponse.json({
      success: true,
      message: "Settings updated successfully",
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
