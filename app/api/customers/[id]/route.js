
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

async function getCustomerId(context) {
  const { id } = await context.params;

  if (!ObjectId.isValid(id)) {
    throw new Error("INVALID_ID");
  }

  return new ObjectId(id);
}

// GET CUSTOMER
export async function GET(request, context) {
  try {
    const id = await getCustomerId(context);
    const client = await clientPromise;
    const db = client.db("karrobar");

    const customer = await db.collection("customers").findOne({
      _id: id,
    });

    if (!customer) {
      return NextResponse.json(
        { success: false, message: "Customer not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, customer });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: error.message === "INVALID_ID" ? 400 : 500 }
    );
  }
}

// UPDATE CUSTOMER
export async function PUT(request, context) {
  try {
    const id = await getCustomerId(context);
    const body = await request.json();

    const updateData = {
      name: String(body.name || "").trim(),
      phone: String(body.phone || "").trim(),
      email: String(body.email || "").trim(),
      address: String(body.address || "").trim(),
      openingBalance: Number(body.openingBalance) || 0,
      updatedAt: new Date(),
    };

    if (!updateData.name || !updateData.phone) {
      return NextResponse.json(
        { success: false, message: "Name and phone are required" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("karrobar");

    const result = await db.collection("customers").updateOne(
      { _id: id },
      { $set: updateData }
    );

    if (!result.matchedCount) {
      return NextResponse.json(
        { success: false, message: "Customer not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Customer updated successfully",
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: error.message === "INVALID_ID" ? 400 : 500 }
    );
  }
}

// DELETE CUSTOMER
export async function DELETE(request, context) {
  try {
    const id = await getCustomerId(context);
    const client = await clientPromise;
    const db = client.db("karrobar");

    const result = await db.collection("customers").deleteOne({
      _id: id,
    });

    if (!result.deletedCount) {
      return NextResponse.json(
        { success: false, message: "Customer not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Customer deleted successfully",
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: error.message === "INVALID_ID" ? 400 : 500 }
    );
  }
}
