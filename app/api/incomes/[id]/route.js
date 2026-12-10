import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET(request, { params }) {
  try {
    const client = await clientPromise;
    const db = client.db("karrobar");

    const income = await db
      .collection("incomes")
      .findOne({ _id: new ObjectId((await params).id) });

    if (!income) {
      return NextResponse.json(
        { success: false, message: "Income not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, income });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const body = await request.json();
    const client = await clientPromise;
    const db = client.db("karrobar");

    const updateData = {
      category: String(body.category || "").trim(),
      amount: Number(body.amount) || 0,
      date: body.date ? new Date(body.date) : new Date(),
      description: String(body.description || "").trim(),
      paymentMethod: String(body.paymentMethod || "cash"),
      source: String(body.source || "sale"),
      updatedAt: new Date(),
    };

    const result = await db
      .collection("incomes")
      .updateOne({ _id: new ObjectId((await params).id) }, { $set: updateData });

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, message: "Income not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Income updated successfully",
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const client = await clientPromise;
    const db = client.db("karrobar");

    const result = await db
      .collection("incomes")
      .deleteOne({ _id: new ObjectId((await params).id) });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, message: "Income not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Income deleted successfully",
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
