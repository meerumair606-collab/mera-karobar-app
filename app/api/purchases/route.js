import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("karrobar");

    const purchases = await db
      .collection("purchases")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({ success: true, purchases });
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

    const {
      supplierId,
      items,
      discount = 0,
      tax = 0,
      paidAmount = 0,
      paymentMethod = "cash",
      notes = "",
    } = body;

    if (!supplierId || !items || items.length === 0) {
      return NextResponse.json(
        { success: false, message: "Supplier and items are required" },
        { status: 400 }
      );
    }

    let subtotal = 0;
    const purchaseItems = [];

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
      const price = Number(item.purchasePrice) || Number(product.purchasePrice);
      const lineTotal = price * qty;
      subtotal += lineTotal;

      purchaseItems.push({
        productId: new ObjectId(item.productId),
        productName: product.name,
        sku: product.sku,
        quantity: qty,
        price,
        total: lineTotal,
      });
    }

    const grandTotal = subtotal - Number(discount) + Number(tax);
    const remainingBalance = grandTotal - Number(paidAmount);

    const purchase = {
      supplierId: new ObjectId(supplierId),
      items: purchaseItems,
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
    if (db.getMongo().startSession) {
      const session = db.getMongo().startSession();
      await session.withTransaction(async () => {
        result = await db.collection("purchases").insertOne(purchase);
        for (const item of purchaseItems) {
          await db.collection("products").updateOne(
            { _id: item.productId },
            { $inc: { currentStock: item.quantity } }
          );
        }
      });
      await session.endSession();
    } else {
      result = await db.collection("purchases").insertOne(purchase);
      for (const item of purchaseItems) {
        await db.collection("products").updateOne(
          { _id: item.productId },
          { $inc: { currentStock: item.quantity } }
        );
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: "Purchase recorded successfully",
        purchase: { ...purchase, _id: result.insertedId },
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
