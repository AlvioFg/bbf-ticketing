"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { BottomNav } from "@/components/BottomNav";
import { MobileShell } from "@/components/MobileShell";
import { api } from "@/lib/api";
import { menuItemSlug } from "@/lib/placeholders";
import { formatIdrFromCents } from "@/lib/money";

type MenuItem = {
  id: number;
  name: string;
  description: string | null;
  price_cents: number;
  image_url: string | null;
};
type Category = { slug: string; name: string; items: MenuItem[] };

/** Keranjang dibaca sekali saat inisialisasi (bukan di effect). */
function readSavedCart(): Record<number, number> {
  if (typeof window === "undefined") return {};
  const saved = sessionStorage.getItem("bbf_preorder_cart");
  if (!saved) return {};
  try {
    return JSON.parse(saved) as Record<number, number>;
  } catch {
    sessionStorage.removeItem("bbf_preorder_cart");
    return {};
  }
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden>
      <circle cx="11" cy="11" r="6.4" stroke="currentColor" strokeWidth="1.8" />
      <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function MenuThumbSlot() {
  return (
    <div className="bbf-food-thumb bbf-food-thumb--slot" aria-hidden>
      <span className="bbf-food-thumb-icon">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" aria-hidden>
          <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="8.5" cy="10" r="1.5" fill="currentColor" />
          <path d="m5 17 4.5-4.5 3 3L15 11l4 6" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      </span>
    </div>
  );
}

function MenuThumb({ item }: { item: MenuItem }) {
  const localPath = `/menu/${menuItemSlug(item.name)}.jpg`;
  const apiUrl = item.image_url?.trim() ?? "";
  const [src, setSrc] = useState<string | null>(apiUrl || null);

  useEffect(() => {
    if (apiUrl) return;
    let cancelled = false;
    fetch(localPath, { method: "HEAD" })
      .then((res) => {
        if (!cancelled && res.ok) setSrc(localPath);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [apiUrl, localPath]);

  if (!src) return <MenuThumbSlot />;

  return (
    <div className="bbf-food-thumb">
      <Image
        src={src}
        alt=""
        width={98}
        height={98}
        className="h-full w-full object-cover"
        sizes="98px"
        onError={() => setSrc(null)}
      />
    </div>
  );
}

function FoodContent() {
  const search = useSearchParams();
  const ticketId = search.get("ticketId") ?? "";
  const flowSessionId = search.get("sessionId") ?? "";
  const foodOnlyMode = search.get("mode") === "food-only";
  /** Bagian alur tiket talkshow — tanpa tab bawah. */
  const isTicketFlow = ticketId.length > 0;
  const foodBackHref =
    isTicketFlow && flowSessionId
      ? `/sessions/${flowSessionId}/seats`
      : isTicketFlow
        ? "/sessions"
        : undefined;

  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [filter, setFilter] = useState("semua");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [qty, setQty] = useState<Record<number, number>>(readSavedCart);
  const [error, setError] = useState<string | null>(null);
  const [menuLoading, setMenuLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  useEffect(() => {
    api<{ categories: Category[] }>("/menu", { auth: false })
      .then((d) => setCategories(d.categories))
      .catch((e) => setError(e instanceof Error ? e.message : "Gagal memuat menu"))
      .finally(() => setMenuLoading(false));
  }, []);

  const chips = useMemo(() => {
    const fromApi = categories.filter(
      (c) => c.slug.toLowerCase() !== "semua" && c.items.length > 0
    );
    return [{ slug: "semua", name: "Semua" }, ...fromApi];
  }, [categories]);

  const items = useMemo(() => {
    const all = categories.flatMap((c) =>
      c.items.map((i) => ({ ...i, category: c.slug.toLowerCase() }))
    );
    const unique = new Map<number, (typeof all)[0]>();
    all.forEach((item) => unique.set(item.id, item));
    let list = [...unique.values()].filter((i) => i.category !== "semua");
    if (filter !== "semua") {
      list = list.filter((i) => i.category === filter);
    }
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          (i.description ?? "").toLowerCase().includes(q)
      );
    }
    return list;
  }, [categories, filter, query]);

  const allItems = categories.flatMap((c) => c.items);
  const count = Object.values(qty).reduce((sum, quantity) => sum + quantity, 0);
  const total = allItems.reduce(
    (sum, item) => sum + item.price_cents * (qty[item.id] ?? 0),
    0
  );

  function change(id: number, amount: number) {
    setQty((prev) => {
      const next = {
        ...prev,
        [id]: Math.max(0, Math.min(10, (prev[id] ?? 0) + amount)),
      };
      sessionStorage.setItem("bbf_preorder_cart", JSON.stringify(next));
      return next;
    });
  }

  async function checkout() {
    setError(null);
    const lines = Object.entries(qty)
      .filter(([, quantity]) => quantity > 0)
      .map(([id, quantity]) => ({ menu_item_id: Number(id), quantity }));

    if (lines.length === 0) {
      setError("Pilih makanan terlebih dahulu.");
      return;
    }

    setCheckoutLoading(true);
    try {
      if (ticketId) {
        const result = await api<{ order: { id: number } }>(
          `/tickets/${ticketId}/food-order`,
          { method: "PUT", body: JSON.stringify({ items: lines }) }
        );
        sessionStorage.setItem("bbf_food_order_id", String(result.order.id));
        sessionStorage.removeItem("bbf_preorder_cart");
        router.push(`/checkout?ticketId=${ticketId}&orderId=${result.order.id}`);
        return;
      }

      const result = await api<{ order: { id: number } }>("/food-orders", {
        method: "POST",
        body: JSON.stringify({ items: lines }),
      });
      sessionStorage.setItem("bbf_food_order_id", String(result.order.id));
      sessionStorage.removeItem("bbf_preorder_cart");
      router.push(`/checkout?orderId=${result.order.id}&mode=food-only`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Checkout gagal. Coba lagi.");
    } finally {
      setCheckoutLoading(false);
    }
  }

  const searchToggle = (
    <button
      type="button"
      onClick={() => {
        setSearchOpen((v) => !v);
        if (searchOpen) setQuery("");
      }}
      aria-label={searchOpen ? "Tutup pencarian" : "Cari menu"}
      aria-expanded={searchOpen}
      className="bbf-header-icon-btn"
    >
      <SearchIcon />
    </button>
  );

  return (
    <>
      <MobileShell
        backHref={foodBackHref}
        title={searchOpen ? "CARI MENU" : "SNACK TIME"}
        subtitle="BIKINI BOTTOM FEST"
        rightSlot={searchToggle}
        pageClassName={!isTicketFlow ? "bbf-page--food" : undefined}
        withBottomNav={!isTicketFlow}
        footer={
          !isTicketFlow ? (
            <>
              {count > 0 ? (
                <div className="bbf-bottom-bar bbf-bottom-bar--page flex w-full max-w-md items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-medium text-white/70">Total pesanan</p>
                    <p className="text-lg font-extrabold">{formatIdrFromCents(total)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={checkout}
                    disabled={checkoutLoading || menuLoading}
                    className="bbf-btn-primary inline-flex items-center gap-2 px-5 text-sm disabled:opacity-60"
                  >
                    <span aria-hidden>🛒</span>
                    {checkoutLoading
                      ? "Memproses…"
                      : foodOnlyMode || !ticketId
                        ? "Go to checkout"
                        : "Checkout"}
                  </button>
                </div>
              ) : null}
              <BottomNav />
            </>
          ) : undefined
        }
      >
        {searchOpen ? (
          <label className="mb-3 block">
            <span className="sr-only">Cari makanan</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari makanan atau minuman…"
              className="bbf-auth-input"
              autoFocus
            />
          </label>
        ) : null}

        <div className="bbf-food-filters -mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1">
          {chips.map((category) => {
            const slug = category.slug.toLowerCase();
            const isActive = filter === slug;
            return (
              <button
                key={slug}
                type="button"
                aria-pressed={isActive}
                onClick={() => setFilter(slug)}
                className={`bbf-chip shrink-0 ${isActive ? "bbf-chip-active" : "bbf-chip-idle"}`}
              >
                {category.name}
              </button>
            );
          })}
        </div>

        {menuLoading ? (
          <div className="flex h-40 items-center justify-center gap-2 text-sm text-white/65">
            <span className="bbf-spinner" aria-hidden /> Memuat menu…
          </div>
        ) : null}

        {!menuLoading && items.length === 0 ? (
          <p className="py-10 text-center text-sm text-white/60">
            {query ? "Menu tidak ditemukan." : "Belum ada makanan di kategori ini."}
          </p>
        ) : null}

        <div className="bbf-food-list flex flex-col gap-3">
          {items.map((item) => {
            const quantity = qty[item.id] ?? 0;
            return (
              <article key={item.id} className="bbf-food-card">
                <MenuThumb item={item} />
                <div className="min-w-0 flex-1">
                  <h2 className="text-sm font-bold">{item.name}</h2>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/65">
                    {item.description || "Menu pilihan acara."}
                  </p>
                  <p className="mt-2 text-sm font-extrabold">
                    {formatIdrFromCents(item.price_cents)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {quantity > 0 ? (
                    <>
                      <button
                        type="button"
                        className="bbf-quantity-btn"
                        onClick={() => change(item.id, -1)}
                        aria-label={`Kurangi ${item.name}`}
                      >
                        −
                      </button>
                      <span className="min-w-4 text-center text-sm font-bold">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        className="bbf-quantity-btn"
                        onClick={() => change(item.id, 1)}
                        aria-label={`Tambah ${item.name}`}
                      >
                        +
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="bbf-food-add"
                      onClick={() => change(item.id, 1)}
                    >
                      Add
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {error ? <p className="mt-3 text-sm text-red-200">{error}</p> : null}

        {isTicketFlow && count > 0 ? (
          <div className="bbf-bottom-bar mt-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium text-white/70">Total pesanan</p>
              <p className="text-lg font-extrabold">{formatIdrFromCents(total)}</p>
            </div>
            <button
              type="button"
              onClick={checkout}
              disabled={checkoutLoading || menuLoading}
              className="bbf-btn-primary inline-flex items-center gap-2 px-5 text-sm disabled:opacity-60"
            >
              <span aria-hidden>🛒</span>
              {checkoutLoading ? "Memproses…" : "Checkout"}
            </button>
          </div>
        ) : null}
      </MobileShell>
    </>
  );
}

export default function FoodPage() {
  return (
    <Suspense fallback={<div className="bbf-gradient bbf-page" />}>
      <FoodContent />
    </Suspense>
  );
}
