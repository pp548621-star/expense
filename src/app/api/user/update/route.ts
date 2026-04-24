import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { getSession } from "@/lib/session";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || !session.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();
    const updates: string[] = [];
    const values: any[] = [];

    if (data.displayName !== undefined) {
      updates.push("name = ?");
      values.push(data.displayName);
    }
    if (data.monthlyBudget !== undefined) {
      updates.push("monthlyBudget = ?");
      values.push(data.monthlyBudget);
    }
    if (data.savingsGoal !== undefined) {
      updates.push("savingsGoal = ?");
      values.push(data.savingsGoal);
    }
    if (data.password) {
      updates.push("password = ?");
      const hash = await bcrypt.hash(data.password, 10);
      values.push(hash);
    }

    if (updates.length > 0) {
      values.push(session.userId);
      await pool.execute(
        `UPDATE users SET ${updates.join(", ")} WHERE id = ?`,
        values
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
