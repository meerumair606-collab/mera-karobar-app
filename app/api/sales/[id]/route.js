import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET(request, { params }) {
  try {
    const client = await clientPromise;
    const db = client.db("karrobar");

    const sale = await db
      .collection("sales")
      .findOne({ _id: new ObjectId((await params).id) });

    if (!sale) {
      return NextResponse.json(
        { success: false, message: "Sale not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, sale });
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
      paidAmount: Number(body.paidAmount) || 0,
      paymentMethod: String(body.paymentMethod || "cash"),
      notes: String(body.notes || "").trim(),
      updatedAt: new Date(),
    };

    const sale = await db
      .collection("sales")
      .findOne({ _id: new ObjectId((await params).id) });

    if (!sale) {
      return NextResponse.json(
        { success: false, message: "Sale not found" },
        { status: 404 }
      );
    }

    const grandTotal = sale.grandTotal || 0;
    updateData.remainingBalance = Math.max(0, grandTotal - updateData.paidAmount);
    updateData.status = updateData.remainingBalance <= 0 ? "paid" : "partial";

    await db
      .collection("sales")
      .updateOne({ _id: new ObjectId((await params).id) }, { $set: updateData });

    return NextResponse.json({
      success: true,
      message: "Sale updated successfully",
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
      .collection("sales")
      .deleteOne({ _id: new ObjectId((await params).id) });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, message: "Sale not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Sale deleted successfully",
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
