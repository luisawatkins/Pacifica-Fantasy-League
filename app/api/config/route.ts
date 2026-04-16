import { NextResponse } from "next/server";
import { SETTINGS } from "../../../engine";

export async function GET() {
  return NextResponse.json({ settings: SETTINGS });
}
