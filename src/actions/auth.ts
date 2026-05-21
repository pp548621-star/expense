"use server";

import pool from "@/lib/db";
import bcrypt from "bcryptjs";
import { createSession, deleteSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { v4 as uuidv4 } from "uuid";

export async function registerUser(formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Email and password are required" };
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = uuidv4();
    
    // UUID v4 generates standard UUIDs which MySQL can store as VARCHAR(36)
    await pool.execute(
      "INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)",
      [userId, name, email, hashedPassword]
    );

    await createSession(userId);
  } catch (error: any) {
    console.error("Registration error:", error);
    if (error.code === 'ER_DUP_ENTRY') {
      return { error: "Email already in use" };
    }
    return { error: "Failed to register user: " + (error.message || "Unknown error") };
  }

  return { success: true };
}

export async function loginUser(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Email and password are required" };
  }

  try {
    const [rows]: any = await pool.execute("SELECT * FROM users WHERE email = ?", [email]);
    const user = rows[0];

    if (!user) {
      return { error: "Invalid credentials" };
    }

    const passwordsMatch = await bcrypt.compare(password, user.password);
    if (!passwordsMatch) {
      return { error: "Invalid credentials" };
    }

    await createSession(user.id);
  } catch (error) {
    return { error: "Failed to login: " + (error as Error).message };
  }

  return { success: true };
}

export async function logoutUser() {
  await deleteSession();
  return { success: true };
}
