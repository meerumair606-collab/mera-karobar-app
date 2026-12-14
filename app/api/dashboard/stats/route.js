import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("karrobar");

    const [
      totalSales,
      totalRevenue,
      totalExpenses,
      totalCustomers,
      totalProducts,
      lowStockProducts,
      totalPurchases,
      totalPurchaseAmount,
      totalSuppliers,
      recentSales,
      recentPurchases,
    ] = await Promise.all([
      db.collection("sales").countDocuments({}),
      db.collection("sales").aggregate([
        { $group: { _id: null, total: { $sum: "$grandTotal" } } },
      ]).toArray(),
      db.collection("expenses").aggregate([
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]).toArray(),
      db.collection("customers").countDocuments({}),
      db.collection("products").countDocuments({}),
      db.collection("products").countDocuments({
        $expr: { $lte: ["$currentStock", "$minStock"] },
      }),
      db.collection("purchases").countDocuments({}),
      db.collection("purchases").aggregate([
        { $group: { _id: null, total: { $sum: "$grandTotal" } } },
      ]).toArray(),
      db.collection("suppliers").countDocuments({}),
      db.collection("sales").find({}).sort({ createdAt: -1 }).limit(5).toArray(),
      db.collection("purchases").find({}).sort({ createdAt: -1 }).limit(5).toArray(),
    ]);

    const revenue = totalRevenue[0]?.total || 0;
    const expenses = totalExpenses[0]?.total || 0;
    const purchases = totalPurchaseAmount[0]?.total || 0;
    const netProfit = revenue - expenses - purchases;

    return NextResponse.json({
      success: true,
      stats: {
        totalRevenue: revenue,
        totalSales,
        totalExpenses: expenses,
        netProfit,
        totalCustomers,
        totalProducts,
        lowStockProducts,
        totalPurchases: purchases,
        totalSuppliers,
        pendingPayments: 0,
      },
      recentSales,
      recentPurchases,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
