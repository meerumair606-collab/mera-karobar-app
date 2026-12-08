
import clientPromise from "@/lib/mongodb";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("karrobar");

    await db.command({ ping: 1 });

    const data = await db.collection("test").find({}).toArray();

    return Response.json({
      success: true,
      message: "MongoDB Connected Successfully!",
      data
    });

  } catch (error) {
    return Response.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    const client = await clientPromise;
    const db = client.db("karrobar");

    const result = await db.collection("test").insertOne({
      ...body,
      createdAt: new Date()
    });

    return Response.json({
      success: true,
      message: "Data Saved Successfully!",
      insertedId: result.insertedId
    });

  } catch (error) {
    return Response.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}
