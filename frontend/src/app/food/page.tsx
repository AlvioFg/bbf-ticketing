"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { BookingSteps } from "@/components/BookingSteps";
import { MobileShell } from "@/components/MobileShell";
import { api } from "@/lib/api";
import { formatIdrFromCents } from "@/lib/money";

type MenuItem = { id: number; name: string; description: string | null; price_cents: number };
type Category = { slug: string; name: string; items: MenuItem[] };

function FoodContent() {
  const search = useSearchParams();
  const ticketId = search.get("ticketId") ?? "";
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [filter, setFilter] = useState("semua");
  const [qty, setQty] = useState<Record<number, number>>({});
  const [error, setError] = useState<string | null>(null);
  const [menuLoading, setMenuLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  useEffect(() => {
    const saved = sessionStorage.getItem("bbf_preorder_cart");
    if (saved) {
      try {
        setQty(JSON.parse(saved) as Record<number, number>);
      } catch {
        sessionStorage.removeItem("bbf_preorder_cart");
      }
    }
    api<{ categories: Category[] }>("/menu", { auth: false })
      .then((d) => setCategories(d.categories))
      .catch((e) => setError(e instanceof Error ? e.message : "Gagal memuat menu"))
      .finally(() => setMenuLoading(false));
  }, []);

  const chips = useMemo(() => {
    const fromApi = categories.filter((c) => c.slug !== "semua");
    return [{ slug: "semua", name: "Semua" }, ...fromApi];
  }, [categories]);

  const items = useMemo(() => {
    const all = categories.flatMap((c) => c.items.map((i) => ({ ...i, category: c.slug })));
    const unique = new Map<number, (typeof all)[0]>();
    all.forEach((item) => unique.set(item.id, item));
    const list = [...unique.values()].filter((i) => i.category !== "semua");
    return filter === "semua" ? list : list.filter((i) => i.category === filter);
  }, [categories, filter]);

  const allItems = categories.flatMap((c) => c.items);
  const count = Object.values(qty).reduce((sum, quantity) => sum + quantity, 0);
  const total = allItems.reduce((sum, item) => sum + item.price_cents * (qty[item.id] ?? 0), 0);

  function change(id: number, amount: number) {
    setQty((prev) => {
      const next = { ...prev, [id]: Math.max(0, Math.min(10, (prev[id] ?? 0) + amount)) };
      sessionStorage.setItem("bbf_preorder_cart", JSON.stringify(next));
      return next;
    });
  }

  async function checkout() {
    setError(null);
    if (!ticketId) {
      setError("Booking kursi tidak ditemukan. Pilih kursi terlebih dahulu.");
      return;
    }
    setCheckoutLoading(true);
    try {
      let orderId: number | null = null;
      const lines = Object.entries(qty)
        .filter(([, quantity]) => quantity > 0)
        .map(([id, quantity]) => ({ menu_item_id: Number(id), quantity }));
      if (lines.length > 0) {
        const result = await api<{ order: { id: number } }>(`/tickets/${ticketId}/food-order`, {
          method: "PUT",
          body: JSON.stringify({ items: lines }),
        });
        orderId = result.order.id;
        sessionStorage.setItem("bbf_food_order_id", String(orderId));
        sessionStorage.removeItem("bbf_preorder_cart");
      }
      const review = await api<{ request_id: string; status: string }>(`/tickets/${ticketId}/checkout`, {
        method: "POST",
        body: JSON.stringify({ food_order_id: orderId }),
      });
      sessionStorage.setItem("bbf_checkout_request_id", review.request_id);
      router.push(orderId ? `/checkout?ticketId=${ticketId}&orderId=${orderId}` : `/checkout?ticketId=${ticketId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Checkout gagal. Coba lagi.");
    } finally {
      setCheckoutLoading(false);
    }
  }

  return (
    <MobileShell title="SNACK TIME" subtitle="BIKINI BOTTOM FEST" backHref="/sessions">
      <BookingSteps active="food" />
      <p className="mb-3 text-sm leading-relaxed text-white/70">
        Tambahkan camilan untuk sesi. Kamu bisa lewati dan konfirmasi tiket tanpa makanan.
      </p>
      <div className="sticky top-0 z-20 -mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-2">
        {chips.map((category) => (
          <button
            key={category.slug}
            type="button"
            onClick={() => setFilter(category.slug)}
            className={`bbf-chip shrink-0 ${filter === category.slug ? "bbf-chip-active" : "bbf-chip-idle"}`}
          >
            {category.name}
          </button>
        ))}
      </div>

      {menuLoading ? (
        <div className="flex h-40 items-center justify-center gap-2 text-sm text-white/65">
          <span className="bbf-spinner" aria-hidden /> Memuat menu…
        </div>
      ) : null}
      {!menuLoading && items.length === 0 ? (
        <p className="py-10 text-center text-sm text-white/60">Belum ada makanan di kategori ini.</p>
      ) : null}
      <ul className="flex flex-1 flex-col gap-3 overflow-y-auto pb-32">
        {items.map((item) => {
          const quantity = qty[item.id] ?? 0;
          return (
            <li key={item.id} className="bbf-food-card">
              <div className="bbf-food-placeholder" aria-hidden>{item.name.split(" ").slice(0, 2).join(" ")}</div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold">{item.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/65">{item.description || "Menu pilihan acara."}</p>
                <p className="mt-2 text-sm font-extrabold">{formatIdrFromCents(item.price_cents)}</p>
              </div>
              <div className="flex items-center gap-2">
                {quantity > 0 ? (
                  <>
                    <button type="button" className="bbf-quantity-btn" onClick={() => change(item.id, -1)} aria-label="Kurangi">−</button>
                    <span className="min-w-4 text-center text-sm font-bold">{quantity}</span>
                    <button type="button" className="bbf-quantity-btn" onClick={() => change(item.id, 1)} aria-label="Tambah">+</button>
                  </>
                ) : (
                  <button type="button" className="bbf-food-add" onClick={() => change(item.id, 1)}>Tambah</button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {error ? <p className="text-sm text-red-200">{error}</p> : null}
      <div className="bbf-bottom-bar flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold text-white/60">
            {count ? `${count} item · ${formatIdrFromCents(total)}` : "Tidak ada snack"}
          </p>
          <p className="text-[11px] text-white/55">{count ? "Pesanan makanan" : "Tiket masuk gratis"}</p>
          {ticketId ? (
            <p className="text-[10px] text-white/45">Kursi {typeof window !== "undefined" ? sessionStorage.getItem("bbf_seat_label") : ""} · hold 15 menit</p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={checkout}
          disabled={checkoutLoading || menuLoading}
          className="bbf-btn-primary min-w-32 px-5 text-sm"
        >
          {checkoutLoading ? "Memproses…" : count > 0 ? "Checkout" : "Confirm"}
        </button>
      </div>
    </MobileShell>
  );
}

export default function FoodPage() {
  return (
    <Suspense fallback={<div className="bbf-gradient min-h-dvh" />}>
      <FoodContent />
    </Suspense>
  );
}
