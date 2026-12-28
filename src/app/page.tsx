"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, PackageCheck, Plus, Shirt, Sparkles, Tag, Truck } from "lucide-react";

interface LaundryOrder {
  id: string;
  tagCode: string;
  customerName: string;
  phone: string;
  serviceType: string;
  garmentCount: number;
  weightKg: number;
  rackBin: string;
  status: string;
  pickupSlot: string;
  totalAmount: number;
  paid: boolean;
}

const STAGES = ["RECEIVED", "WASHING", "IRONING", "PACKED", "DELIVERED"] as const;

export default function EaziLaundryPage() {
  const [tab, setTab] = useState<"board" | "intake" | "racks">("board");
  const [orders, setOrders] = useState<LaundryOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  // Intake form
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [serviceType, setServiceType] = useState<"Wash & Fold" | "Dry Clean" | "Steam Iron">("Wash & Fold");
  const [garmentCount, setGarmentCount] = useState("10");
  const [weightKg, setWeightKg] = useState("3.5");
  const [rackBin, setRackBin] = useState("RACK-A1");
  const [pickupSlot, setPickupSlot] = useState("06:00 PM - 08:00 PM");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/laundry", { cache: "no-store" });
      const data = await res.json();
      setOrders(data.orders || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const computedTotal =
    serviceType === "Wash & Fold"
      ? Math.round((Number(weightKg) || 1) * 90)
      : serviceType === "Dry Clean"
      ? (Number(garmentCount) || 1) * 180
      : (Number(garmentCount) || 1) * 30;

  const advanceOrder = async (o: LaundryOrder) => {
    const idx = STAGES.indexOf(o.status as (typeof STAGES)[number]);
    if (idx < 0 || idx === STAGES.length - 1) return;
    const next = STAGES[idx + 1];
    const res = await fetch("/api/laundry", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: o.id, status: next }),
    });
    if (res.ok) {
      notify(`${o.tagCode} → ${next}`);
      loadData();
    }
  };

  const togglePaid = async (o: LaundryOrder) => {
    const res = await fetch("/api/laundry", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: o.id, paid: !o.paid }),
    });
    if (res.ok) loadData();
  };

  const handleIntake = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/laundry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName,
        phone,
        serviceType,
        garmentCount: Number(garmentCount) || 1,
        weightKg: Number(weightKg) || 0,
        rackBin,
        pickupSlot,
        totalAmount: computedTotal,
        paid: false,
      }),
    });
    const data = await res.json();
    if (!res.ok) return notify(data.error || "Intake failed");
    setCustomerName("");
    setPhone("");
    notify(`Tagged ${data.order.tagCode} in ${rackBin}`);
    setTab("board");
    loadData();
  };

  return (
    <div className="min-h-screen bg-[#E3EBF0] pb-24">
      <header className="sticky top-0 z-30 bg-[#0B5374] text-white shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAB308] text-[#0B5374]">
              <Shirt className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold">EaziLaundry</h1>
              <p className="text-[11px] text-[#99DBE5]">
                Garment Tagging, Rack/Bin Tracker & Pickup Slots • Preview Mode
              </p>
            </div>
          </div>
          <button
            onClick={() => setTab("intake")}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#EAB308] px-4 py-1.5 text-xs font-extrabold text-[#0B5374]"
          >
            <Plus className="h-4 w-4" /> New Drop-off
          </button>
        </div>
      </header>

      {toast && (
        <div className="fixed left-1/2 top-16 z-50 -translate-x-1/2 rounded-full bg-[#0B5374] px-5 py-2 text-xs font-bold text-white shadow-xl ring-2 ring-[#EAB308]">
          {toast}
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 pt-5">
        {loading ? (
          <div className="h-64 animate-pulse rounded-3xl bg-white/80" />
        ) : (
          <>
            {tab === "board" && (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {orders.map((o) => (
                  <div key={o.id} className="flex flex-col justify-between rounded-3xl bg-white p-5 shadow-sm">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 font-mono text-xs font-black text-[#5CB2C7]">
                          <Tag className="h-3.5 w-3.5" /> {o.tagCode}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                            o.status === "PACKED"
                              ? "bg-[#EAB308] text-[#0B5374]"
                              : "bg-[#99DBE5]/60 text-[#0B5374]"
                          }`}
                        >
                          {o.status}
                        </span>
                      </div>

                      <h3 className="mt-2 text-base font-extrabold text-[#0B5374]">{o.customerName}</h3>
                      <p className="text-xs font-semibold text-[#0B5374]/70">
                        {o.serviceType} • {o.garmentCount} pcs {o.weightKg > 0 ? `(${o.weightKg}kg)` : ""}
                      </p>

                      <div className="mt-3 flex items-center justify-between rounded-2xl bg-[#E3EBF0]/60 px-3 py-2 text-xs">
                        <span className="font-mono font-bold text-[#0B5374]">{o.rackBin}</span>
                        <span className="flex items-center gap-1 text-[#5CB2C7] font-semibold">
                          <Truck className="h-3.5 w-3.5" /> {o.pickupSlot}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 border-t border-[#E3EBF0] pt-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-sm font-black text-[#0B5374]">₹{o.totalAmount}</span>
                        <button
                          onClick={() => togglePaid(o)}
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                            o.paid ? "bg-[#99DBE5] text-[#0B5374]" : "bg-[#EAB308]/30 text-[#0B5374]"
                          }`}
                        >
                          {o.paid ? "PAID" : "UNPAID (Tap to Mark)"}
                        </button>
                      </div>
                      {o.status !== "DELIVERED" && (
                        <button
                          onClick={() => advanceOrder(o)}
                          className="mt-3 w-full rounded-xl bg-[#0B5374] py-2 text-xs font-bold text-white"
                        >
                          Move to Next Stage
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === "intake" && (
              <form onSubmit={handleIntake} className="mx-auto max-w-lg rounded-3xl bg-white p-6 shadow-sm">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0B5374]">
                  <Sparkles className="h-5 w-5 text-[#EAB308]" /> Garment Intake & Tagging
                </h2>
                <div className="mt-4 space-y-3">
                  <input required placeholder="Customer Name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3.5 py-2.5 text-sm" />
                  <input required maxLength={10} placeholder="10-digit Mobile" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} className="w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3.5 py-2.5 font-mono text-sm" />

                  <div className="grid grid-cols-3 gap-2">
                    {(["Wash & Fold", "Dry Clean", "Steam Iron"] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setServiceType(st)}
                        className={`rounded-xl py-2.5 text-xs font-bold ${
                          serviceType === st ? "bg-[#0B5374] text-white" : "bg-[#E3EBF0] text-[#0B5374]"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs font-bold">
                      Garment Count
                      <input type="number" min={1} value={garmentCount} onChange={(e) => setGarmentCount(e.target.value)} className="mt-1 w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3 py-2 font-mono text-sm" />
                    </label>
                    <label className="text-xs font-bold">
                      Weight (kg)
                      <input type="number" step="0.5" min={0} value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className="mt-1 w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3 py-2 font-mono text-sm" />
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <input placeholder="Rack / Bin (e.g. RACK-A1)" value={rackBin} onChange={(e) => setRackBin(e.target.value)} className="rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3 py-2.5 font-mono text-sm" />
                    <input placeholder="Pickup Slot" value={pickupSlot} onChange={(e) => setPickupSlot(e.target.value)} className="rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3 py-2.5 text-xs font-semibold" />
                  </div>

                  <div className="flex items-center justify-between rounded-2xl bg-[#0B5374] px-4 py-3 text-white">
                    <span className="text-xs font-semibold text-[#99DBE5]">Calculated Bill</span>
                    <span className="font-mono text-xl font-black text-[#EAB308]">₹{computedTotal}</span>
                  </div>

                  <button type="submit" className="w-full rounded-xl bg-[#EAB308] py-3 text-sm font-extrabold text-[#0B5374]">
                    Print Tag & Add to Rack
                  </button>
                </div>
              </form>
            )}

            {tab === "racks" && (
              <div className="grid gap-4 md:grid-cols-3">
                {["RACK-A1", "RACK-A2", "BIN-B4", "RACK-C1"].map((rack) => {
                  const items = orders.filter((o) => o.rackBin === rack && o.status !== "DELIVERED");
                  return (
                    <div key={rack} className="rounded-3xl bg-white p-5 shadow-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-sm font-black text-[#0B5374]">{rack}</span>
                        <CheckCircle2 className="h-4 w-4 text-[#5CB2C7]" />
                      </div>
                      <p className="mt-1 text-xs text-[#0B5374]/65">{items.length} active batch(es)</p>
                      <div className="mt-3 space-y-1.5">
                        {items.map((i) => (
                          <div key={i.id} className="flex justify-between rounded-xl bg-[#E3EBF0]/50 px-3 py-1.5 text-xs">
                            <span className="font-bold">{i.tagCode}</span>
                            <span>{i.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      <nav className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#0B5374] p-1.5 text-white shadow-2xl">
        {[
          { key: "board", label: "Orders", icon: Shirt },
          { key: "intake", label: "Drop-off", icon: Plus },
          { key: "racks", label: "Racks", icon: PackageCheck },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key as typeof tab)}
            className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
              tab === key ? "bg-[#EAB308] text-[#0B5374]" : "text-[#99DBE5] hover:text-white"
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
