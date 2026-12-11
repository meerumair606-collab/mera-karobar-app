
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

// GET: All customers
export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("karrobar");

    const customers = await db
      .collection("customers")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      success: true,
      customers,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// POST: Add customer
export async function POST(request) {
  try {
    const body = await request.json();

    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();

    if (!name || !phone) {
      return NextResponse.json(
        {
          success: false,
          message: "Customer name and phone are required",
        },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("karrobar");

    const customer = {
      name,
      phone,
      email: String(body.email || "").trim(),
      address: String(body.address || "").trim(),
      openingBalance: Number(body.openingBalance) || 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db
      .collection("customers")
      .insertOne(customer);

    return NextResponse.json(
      {
        success: true,
        message: "Customer added successfully",
        customer: {
          ...customer,
          _id: result.insertedId,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
