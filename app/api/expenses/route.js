import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("karrobar");

    const expenses = await db
      .collection("expenses")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({ success: true, expenses });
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

    if (!body.category || !body.amount) {
      return NextResponse.json(
        { success: false, message: "Category and amount are required" },
        { status: 400 }
      );
    }

    const expense = {
      category: String(body.category).trim(),
      amount: Number(body.amount),
      date: body.date ? new Date(body.date) : new Date(),
      description: String(body.description || "").trim(),
      paymentMethod: String(body.paymentMethod || "cash"),
      createdAt: new Date(),
    };

    const result = await db.collection("expenses").insertOne(expense);

    return NextResponse.json(
      { success: true, message: "Expense added successfully", expense: { ...expense, _id: result.insertedId } },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
