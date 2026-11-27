import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { contactMessages, newsletterSubscribers } from "@/db/schema";
import { isAdminRequest } from "@/lib/admin";

export async function GET() {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 401 });
  }
  try {
    const [subscribers, messages] = await Promise.all([
      db.select().from(newsletterSubscribers).orderBy(desc(newsletterSubscribers.id)).limit(200),
      db.select().from(contactMessages).orderBy(desc(contactMessages.id)).limit(200),
    ]);
    return NextResponse.json({ subscribers, messages });
  } catch (err) {
    console.error("[api/admin/subscribers GET]", err);
    return NextResponse.json({ error: "تعذّر تحميل البيانات" }, { status: 500 });
  }
}
