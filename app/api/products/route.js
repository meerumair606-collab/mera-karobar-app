import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("karrobar");

    const products = await db
      .collection("products")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({ success: true, products });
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

    if (!body.name || !body.sku) {
      return NextResponse.json(
        { success: false, message: "Product name and SKU are required" },
        { status: 400 }
      );
    }

    const product = {
      name: String(body.name).trim(),
      sku: String(body.sku).trim(),
      barcode: String(body.barcode || "").trim(),
      category: String(body.category || "").trim(),
      purchasePrice: Number(body.purchasePrice) || 0,
      sellingPrice: Number(body.sellingPrice) || 0,
      currentStock: Number(body.currentStock) || 0,
      minStock: Number(body.minStock) || 5,
      description: String(body.description || "").trim(),
      imageUrl: String(body.imageUrl || "").trim(),
      imagePublicId: String(body.imagePublicId || "").trim(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("products").insertOne(product);

    return NextResponse.json(
      { success: true, message: "Product added successfully", product: { ...product, _id: result.insertedId } },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
