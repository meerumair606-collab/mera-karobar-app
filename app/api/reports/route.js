import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "monthly";
    const dateFrom = searchParams.get("dateFrom") || "";
    const dateTo = searchParams.get("dateTo") || "";

    const client = await clientPromise;
    const db = client.db("karrobar");

    let match = {};
    if (dateFrom || dateTo) {
      match.createdAt = {};
      if (dateFrom) match.createdAt.$gte = new Date(dateFrom);
      if (dateTo) match.createdAt.$lte = new Date(dateTo);
    }

    switch (type) {
      case "daily":
      case "weekly":
      case "monthly":
      case "yearly": {
        const sales = await db
          .collection("sales")
          .aggregate([
            { $match: match },
            {
              $group: {
                _id: {
                  year: { $year: "$createdAt" },
                  month: { $month: "$createdAt" },
                  day: { $dayOfMonth: "$createdAt" },
                },
                totalSales: { $sum: "$grandTotal" },
                count: { $sum: 1 },
              },
            },
            { $sort: { "_id.year": 1, "_id.month": 1, "_id.day": 1 } },
          ])
          .toArray();

        const report = sales.map((s) => ({
          period: `${s._id.year}-${String(s._id.month).padStart(2, "0")}-${String(s._id.day).padStart(2, "0")}`,
          totalSales: s.totalSales,
          transactionCount: s.count,
        }));
        return NextResponse.json({ success: true, report });
      }

      case "profit-loss": {
        const [salesResult, expensesResult] = await Promise.all([
          db
            .collection("sales")
            .aggregate([
              { $match: match },
              { $group: { _id: null, total: { $sum: "$grandTotal" } } },
            ])
            .toArray(),
          db
            .collection("expenses")
            .aggregate([
              { $match: match },
              { $group: { _id: null, total: { $sum: "$amount" } } },
            ])
            .toArray(),
        ]);

        const revenue = salesResult[0]?.total || 0;
        const expenses = expensesResult[0]?.total || 0;
        const profit = revenue - expenses;

        return NextResponse.json({
          success: true,
          report: [
            { metric: "Revenue", amount: revenue },
            { metric: "Expenses", amount: expenses },
            { metric: "Net Profit", amount: profit },
          ],
        });
      }

      case "expenses": {
        const expenses = await db
          .collection("expenses")
          .aggregate([
            { $match: match },
            {
              $group: {
                _id: "$category",
                total: { $sum: "$amount" },
                count: { $sum: 1 },
              },
            },
            { $sort: { total: -1 } },
          ])
          .toArray();

        const report = expenses.map((e) => ({
          category: e._id || "Uncategorized",
          totalAmount: e.total,
          transactionCount: e.count,
        }));
        return NextResponse.json({ success: true, report });
      }

      case "inventory": {
        const products = await db
          .collection("products")
          .find({}, { projection: { name: 1, sku: 1, currentStock: 1, minStock: 1, purchasePrice: 1 } })
          .toArray();

        const report = products.map((p) => ({
          productName: p.name || "-",
          sku: p.sku || "-",
          currentStock: p.currentStock || 0,
          minStock: p.minStock || 0,
          status: (p.currentStock || 0) <= (p.minStock || 0) ? "Low Stock" : "OK",
          inventoryValue: Number(((p.currentStock || 0) * (p.purchasePrice || 0)).toFixed(2)),
        }));
        return NextResponse.json({ success: true, report });
      }

      case "customer-balances": {
        const customers = await db
          .collection("customers")
          .find({}, { projection: { name: 1, phone: 1, email: 1, openingBalance: 1 } })
          .toArray();

        const report = customers.map((c) => ({
          customerName: c.name || "-",
          phone: c.phone || "-",
          email: c.email || "-",
          openingBalance: c.openingBalance || 0,
        }));
        return NextResponse.json({ success: true, report });
      }

      case "supplier-balances": {
        const suppliers = await db
          .collection("suppliers")
          .find({}, { projection: { name: 1, contactPerson: 1, phone: 1, openingBalance: 1 } })
          .toArray();

        const report = suppliers.map((s) => ({
          supplierName: s.name || "-",
          contactPerson: s.contactPerson || "-",
          phone: s.phone || "-",
          openingBalance: s.openingBalance || 0,
        }));
        return NextResponse.json({ success: true, report });
      }

      case "best-selling": {
        const products = await db
          .collection("sales")
          .aggregate([
            { $match: match },
            { $unwind: "$items" },
            {
              $group: {
                _id: "$items.productName",
                totalSold: { $sum: "$items.quantity" },
                totalRevenue: { $sum: "$items.total" },
              },
            },
            { $sort: { totalSold: -1 } },
            { $limit: 10 },
          ])
          .toArray();

        const report = products.map((p) => ({
          productName: p._id || "Unknown",
          totalSold: p.totalSold,
          totalRevenue: p.totalRevenue,
        }));
        return NextResponse.json({ success: true, report });
      }

      default:
        return NextResponse.json(
          { success: false, message: `Unknown report type: ${type}` },
          { status: 400 }
        );
    }
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
