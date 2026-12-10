import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("karrobar");

    const customers = await db
      .collection("customers")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({ success: true, customers });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const client = await clientPromise;
    const db = client.db("karrobar");

    if (!body.name || !body.phone) {
      return NextResponse.json(
        { success: false, message: "Customer name and phone are required" },
        { status: 400 }
      );
    }

    const initialBalance = Number(body.initialBalance) || 0;

    const customer = {
      name: String(body.name).trim(),
      phone: String(body.phone).trim(),
      initialBalance: initialBalance,
      currentBalance: initialBalance,
      address: String(body.address || "").trim(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("customers").insertOne(customer);

    return NextResponse.json(
      { success: true, message: "Customer added successfully", customer: { ...customer, _id: result.insertedId } },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}