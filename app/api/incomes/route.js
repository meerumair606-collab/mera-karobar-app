import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("karrobar");

    const incomes = await db
      .collection("incomes")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({ success: true, incomes });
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

    const income = {
      category: String(body.category).trim(),
      amount: Number(body.amount),
      date: body.date ? new Date(body.date) : new Date(),
      description: String(body.description || "").trim(),
      paymentMethod: String(body.paymentMethod || "cash"),
      source: String(body.source || "sale"),
      createdAt: new Date(),
    };

    const result = await db.collection("incomes").insertOne(income);

    return NextResponse.json(
      { success: true, message: "Income added successfully", income: { ...income, _id: result.insertedId } },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
