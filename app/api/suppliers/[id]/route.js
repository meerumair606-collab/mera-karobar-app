import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET(request, { params }) {
  try {
    const client = await clientPromise;
    const db = client.db("karrobar");

    const supplier = await db
      .collection("suppliers")
      .findOne({ _id: new ObjectId((await params).id) });

    if (!supplier) {
      return NextResponse.json(
        { success: false, message: "Supplier not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, supplier });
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
      name: String(body.name || "").trim(),
      contactPerson: String(body.contactPerson || "").trim(),
      phone: String(body.phone || "").trim(),
      email: String(body.email || "").trim(),
      address: String(body.address || "").trim(),
      openingBalance: Number(body.openingBalance) || 0,
      updatedAt: new Date(),
    };

    const result = await db
      .collection("suppliers")
      .updateOne({ _id: new ObjectId((await params).id) }, { $set: updateData });

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, message: "Supplier not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Supplier updated successfully",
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
      .collection("suppliers")
      .deleteOne({ _id: new ObjectId((await params).id) });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, message: "Supplier not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Supplier deleted successfully",
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
