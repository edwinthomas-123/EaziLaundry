import { WhatsAppDashboard } from "@/components/WhatsAppDashboard";

const TEMPLATES = [
  {
    "id": "dropoff",
    "title": "Drop-off Tag Confirmation",
    "trigger": "On Drop-off",
    "enabled": true,
    "message": "Hi {customerName}, {garmentCount} garment(s) tagged ({orderCode}) at {shopName}. Total: ₹{amount}."
  },
  {
    "id": "ready",
    "title": "Packed & Ready in Rack",
    "trigger": "Stage: PACKED",
    "enabled": true,
    "message": "Fresh clothes alert! Tag {orderCode} at {shopName} is packed in {rackBin}. Pickup slot: {pickupSlot}."
  },
  {
    "id": "payment",
    "title": "Unpaid Balance Reminder",
    "trigger": "Before Delivery",
    "enabled": true,
    "message": "Friendly reminder from {shopName}: Please complete ₹{amount} payment for tag {orderCode}."
  },
  {
    "id": "autoreply",
    "title": "Laundry Auto-Reply",
    "trigger": "Inbound Message",
    "enabled": true,
    "message": "Welcome to {shopName}! Reply PICKUP to schedule a doorstep laundry pickup today."
  }
];

export default function WhatsAppPage() {
  return (
    <WhatsAppDashboard
      appKey="eazilaundry"
      appName="EaziLaundry"
      defaultShopName="Crispwash express"
      defaultTemplates={TEMPLATES}
    />
  );
}
