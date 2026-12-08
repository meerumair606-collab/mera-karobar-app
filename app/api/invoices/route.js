import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("karrobar");

    const invoices = await db
      .collection("invoices")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({ success: true, invoices });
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

    const invoice = {
      invoiceNumber: body.invoiceNumber || `INV-${Date.now()}`,
      customerId: body.customerId ? new ObjectId(body.customerId) : null,
      customerName: String(body.customerName || "").trim(),
      items: body.items || [],
      subtotal: Number(body.subtotal) || 0,
      tax: Number(body.tax) || 0,
      discount: Number(body.discount) || 0,
      grandTotal: Number(body.grandTotal) || 0,
      status: String(body.status || "pending"),
      createdAt: new Date(),
    };

    const result = await db.collection("invoices").insertOne(invoice);

    return NextResponse.json(
      { success: true, message: "Invoice created successfully", invoice: { ...invoice, _id: result.insertedId } },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
