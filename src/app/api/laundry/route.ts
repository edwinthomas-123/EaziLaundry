import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";

const createOrderSchema = z.object({
  customerName: z.string().trim().min(2),
  phone: z.string().trim().regex(/^[0-9]{10}$/, "Enter a 10-digit phone number"),
  serviceType: z.enum(["Wash & Fold", "Dry Clean", "Steam Iron"]),
  garmentCount: z.number().int().min(1),
  weightKg: z.number().min(0).default(0),
  rackBin: z.string().trim().min(2).default("RACK-A1"),
  pickupSlot: z.string().trim().default("06:00 PM - 08:00 PM"),
  totalAmount: z.number().min(10),
  paid: z.boolean().default(false),
});

const patchOrderSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["RECEIVED", "WASHING", "IRONING", "PACKED", "DELIVERED"]).optional(),
  paid: z.boolean().optional(),
});

export async function GET() {
  try {
    await ensureSeeded();
    const orders = await prisma.laundryOrder.findMany({ orderBy: { updatedAt: "desc" } });
    return NextResponse.json({ orders });
  } catch (error) {
    console.error("GET /api/laundry failed:", error);
    return NextResponse.json({ error: "Failed to load laundry orders" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
    }
    const order = await prisma.laundryOrder.create({
      data: {
        ...parsed.data,
        tagCode: `TAG-${Math.floor(310 + Math.random() * 680)}`,
        status: "RECEIVED",
      },
    });
    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("POST /api/laundry failed:", error);
    return NextResponse.json({ error: "Failed to create laundry tag" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const parsed = patchOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid update" }, { status: 400 });
    }
    const order = await prisma.laundryOrder.update({
      where: { id: parsed.data.id },
      data: {
        ...(parsed.data.status ? { status: parsed.data.status } : {}),
        ...(typeof parsed.data.paid === "boolean" ? { paid: parsed.data.paid } : {}),
      },
    });
    return NextResponse.json({ order });
  } catch (error) {
    console.error("PATCH /api/laundry failed:", error);
    return NextResponse.json({ error: "Failed to update laundry order" }, { status: 500 });
  }
}
