import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { getSession } from "@/lib/session";
import { v4 as uuidv4 } from "uuid";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || !session.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [rows]: any = await pool.execute(
      "SELECT * FROM transactions WHERE userId = ? ORDER BY date DESC",
      [session.userId] as any[]
    );

    return NextResponse.json(rows);
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || !session.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();
    const id = uuidv4();
    
    await pool.execute(
      `INSERT INTO transactions (id, userId, type, title, amount, category, note, paymentMethod, date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        session.userId,
        data.type,
        data.title,
        data.amount,
        data.category,
        data.note || null,
        data.paymentMethod,
        data.date,
      ] as any[]
    );

    return NextResponse.json({ success: true, id });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
