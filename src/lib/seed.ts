import { prisma } from "./prisma";

export async function ensureSeeded() {
  const count = await prisma.laundryOrder.count();
  if (count > 0) return;

  await prisma.laundryOrder.createMany({
    data: [
      {
        tagCode: "TAG-301",
        customerName: "Ananya Das",
        phone: "9847044111",
        serviceType: "Dry Clean",
        garmentCount: 4,
        weightKg: 0,
        rackBin: "RACK-A2",
        status: "PACKED",
        pickupSlot: "06:00 PM - 08:00 PM",
        totalAmount: 780,
        paid: true,
      },
      {
        tagCode: "TAG-302",
        customerName: "Karthik Nair",
        phone: "9847044222",
        serviceType: "Wash & Fold",
        garmentCount: 14,
        weightKg: 4.5,
        rackBin: "BIN-B4",
        status: "WASHING",
        pickupSlot: "07:00 PM - 09:00 PM",
        totalAmount: 405,
        paid: false,
      },
      {
        tagCode: "TAG-303",
        customerName: "Priya Menon",
        phone: "9847044333",
        serviceType: "Steam Iron",
        garmentCount: 8,
        weightKg: 0,
        rackBin: "RACK-C1",
        status: "IRONING",
        pickupSlot: "10:00 AM - 12:00 PM",
        totalAmount: 240,
        paid: true,
      },
    ],
  });
}
