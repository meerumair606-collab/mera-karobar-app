import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("karrobar");

    const sales = await db
      .collection("sales")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({ success: true, sales });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const session = await clientPromise.then((c) => c);
  const client = await clientPromise;
  const db = client.db("karrobar");

  const transaction = db.startSession ? db.getMongo().startSession() : null;

  try {
    const body = await request.json();
    const {
      customerId,
      customerName,
      items,
      discount = 0,
      tax = 0,
      paidAmount = 0,
      paymentMethod = "cash",
      notes = "",
    } = body;

    if (!items || items.length === 0) {
      return NextResponse.json(
        { success: false, message: "Items are required" },
        { status: 400 }
      );
    }

    let subtotal = 0;
    const saleItems = [];

    for (const item of items) {
      const product = await db
        .collection("products")
        .findOne({ _id: new ObjectId(item.productId) });

      if (!product) {
        return NextResponse.json(
          { success: false, message: `Product ${item.productId} not found` },
          { status: 400 }
        );
      }

      const qty = Number(item.quantity) || 0;
      if (product.currentStock < qty) {
        return NextResponse.json(
          {
            success: false,
            message: `Insufficient stock for ${product.name}. Available: ${product.currentStock}`,
          },
          { status: 400 }
        );
      }

      const lineTotal = Number(product.sellingPrice) * qty;
      subtotal += lineTotal;

      saleItems.push({
        productId: new ObjectId(item.productId),
        productName: product.name,
        sku: product.sku,
        quantity: qty,
        price: Number(product.sellingPrice),
        total: lineTotal,
      });
    }

    const grandTotal = subtotal - Number(discount) + Number(tax);
    const remainingBalance = grandTotal - Number(paidAmount);

    const sale = {
      customerId: customerId ? new ObjectId(customerId) : null,
      customerName: String(customerName || "Walk-in Customer").trim(),
      items: saleItems,
      subtotal,
      discount: Number(discount),
      tax: Number(tax),
      grandTotal,
      paidAmount: Number(paidAmount),
      remainingBalance,
      paymentMethod,
      status: remainingBalance <= 0 ? "paid" : "partial",
      notes: String(notes).trim(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    let result;
    if (transaction) {
      await transaction.withTransaction(async () => {
        result = await db.collection("sales").insertOne(sale);

        for (const item of saleItems) {
          await db.collection("products").updateOne(
            { _id: item.productId },
            { $inc: { currentStock: -item.quantity } }
          );
        }
      });
      await transaction.endSession();
    } else {
      result = await db.collection("sales").insertOne(sale);
      for (const item of saleItems) {
        await db.collection("products").updateOne(
          { _id: item.productId },
          { $inc: { currentStock: -item.quantity } }
        );
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: "Sale completed successfully",
        sale: { ...sale, _id: result.insertedId },
      },
      { status: 201 }
    );
  } catch (error) {
    if (transaction) await transaction.endSession();
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
