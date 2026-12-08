import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("karrobar");

    const payments = await db
      .collection("payments")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({ success: true, payments });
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

    if (!body.type || !body.amount || !body.customerId && !body.supplierId) {
      return NextResponse.json(
        { success: false, message: "Type, amount, and customer/supplier are required" },
        { status: 400 }
      );
    }

    const payment = {
      type: body.type, // "customer" or "supplier"
      customerId: body.customerId ? new ObjectId(body.customerId) : null,
      supplierId: body.supplierId ? new ObjectId(body.supplierId) : null,
      amount: Number(body.amount),
      date: body.date ? new Date(body.date) : new Date(),
      paymentMethod: String(body.paymentMethod || "cash"),
      description: String(body.description || "").trim(),
      createdAt: new Date(),
    };

    const result = await db.collection("payments").insertOne(payment);

    return NextResponse.json(
      { success: true, message: "Payment recorded successfully", payment: { ...payment, _id: result.insertedId } },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
