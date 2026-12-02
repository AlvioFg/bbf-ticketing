"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BookingSteps } from "@/components/BookingSteps";
import { BottomNav } from "@/components/BottomNav";
import { MobileShell } from "@/components/MobileShell";
import { SessionPosterCarousel } from "@/components/SessionPosterCarousel";
import { api, getToken } from "@/lib/api";
import { formatIdrFromCents } from "@/lib/money";

type Session = {
  id: number;
  title: string;
  speaker_name: string;
  session_number: number;
  starts_at: string;
  poster_url: string | null;
};

type FoodItem = {
  id: number;
  name: string;
  description: string | null;
  price_cents: number;
  image_url: string | null;
};

type FoodCategory = {
  id: number;
  slug: string;
  name: string;
  items: FoodItem[];
};

type HomeTab = "speaker" | "food";

function SessionsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [categories, setCategories] = useState<FoodCategory[]>([]);
  const [homeTab, setHomeTab] = useState<HomeTab>("speaker");
  const [loading, setLoading] = useState(true);
  const [foodLoading, setFoodLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get("tab") === "food") setHomeTab("food");
  }, [searchParams]);

  useEffect(() => {
    if (!getToken()) {
      window.location.href = "/login";
      return;
    }
    api<{ sessions: Session[] }>("/event", { auth: false })
      .then((data) => setSessions(data.sessions.slice(0, 2)))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
    api<{ categories: FoodCategory[] }>("/menu", { auth: false })
      .then((data) => setCategories(data.categories.filter((c) => c.slug !== "semua")))
      .catch((e) => setError(e.message))
      .finally(() => setFoodLoading(false));
  }, []);

  return (
    <>
      <MobileShell
        title={homeTab === "speaker" ? "CHOOSE SPEAKER" : "SNACK TIME"}
        subtitle="BIKINI BOTTOM FEST"
      >
        <div className="mb-5 flex rounded-full border border-white/20 bg-white/10 p-1">
          <button
            type="button"
            onClick={() => setHomeTab("speaker")}
            className={`flex-1 rounded-full py-2.5 text-sm font-semibold transition ${homeTab === "speaker" ? "bg-white text-[var(--bbf-deep)]" : "text-white/80"}`}
          >
            Pilih pemateri
          </button>
          <button
            type="button"
            onClick={() => setHomeTab("food")}
            className={`flex-1 rounded-full py-2.5 text-sm font-semibold transition ${homeTab === "food" ? "bg-white text-[var(--bbf-deep)]" : "text-white/80"}`}
          >
            Pilih makanan
          </button>
        </div>

        {homeTab === "speaker" ? (
          <>
            <BookingSteps active="speaker" />
            {error ? <p className="text-center text-sm text-red-200">{error}</p> : null}
            {loading ? (
              <div className="bbf-card flex flex-1 items-center justify-center p-8 text-sm text-white/70">
                Memuat sesi…
              </div>
            ) : sessions.length > 0 ? (
              <SessionPosterCarousel sessions={sessions} />
            ) : (
              <div className="bbf-card flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center text-sm text-white/70">
                <strong className="text-white">Belum ada sesi</strong>
                <span>Jadwal pemateri akan segera tersedia.</span>
              </div>
            )}
            <Link
              href="/group"
              className="mb-20 mt-5 text-center text-xs font-semibold text-white/75 underline-offset-4 hover:underline"
            >
              Punya kode duduk bareng?
            </Link>
          </>
        ) : (
          <FoodBrowse
            categories={categories}
            loading={foodLoading}
            onChooseSession={() => setHomeTab("speaker")}
          />
        )}
      </MobileShell>
      <BottomNav />
    </>
  );
}

export default function SessionsPage() {
  return (
    <Suspense fallback={<div className="bbf-gradient min-h-dvh" />}>
      <SessionsContent />
    </Suspense>
  );
}

function FoodBrowse({
  categories,
  loading,
  onChooseSession,
}: {
  categories: FoodCategory[];
  loading: boolean;
  onChooseSession: () => void;
}) {
  const [active, setActive] = useState("semua");
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const allItems = categories.flatMap((category) =>
    category.items.map((item) => ({ ...item, category: category.slug }))
  );
  const items = active === "semua"
    ? allItems
    : allItems.filter((item) => item.category === active);
  const total = allItems.reduce(
    (sum, item) => sum + item.price_cents * (quantities[item.id] ?? 0),
    0
  );
  const count = Object.values(quantities).reduce((sum, q) => sum + q, 0);

  useEffect(() => {
    const saved = sessionStorage.getItem("bbf_preorder_cart");
    if (saved) {
      try {
        setQuantities(JSON.parse(saved) as Record<number, number>);
      } catch {
        sessionStorage.removeItem("bbf_preorder_cart");
      }
    }
  }, []);

  function change(id: number, diff: number) {
    setQuantities((prev) => {
      const next = {
        ...prev,
        [id]: Math.max(0, Math.min(10, (prev[id] ?? 0) + diff)),
      };
      sessionStorage.setItem("bbf_preorder_cart", JSON.stringify(next));
      return next;
    });
  }

  return (
    <section className="pb-24">
      <p className="mb-3 text-sm leading-relaxed text-white/75">
        Lihat pilihan snack dan simpan pesananmu. Checkout setelah memilih sesi dan kursi.
      </p>
      <div className="sticky top-0 z-20 -mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-2">
        {[{ slug: "semua", name: "Semua" }, ...categories].map((category) => (
          <button
            key={category.slug}
            type="button"
            onClick={() => setActive(category.slug)}
            className={`bbf-chip shrink-0 ${active === category.slug ? "bbf-chip-active" : "bbf-chip-idle"}`}
          >
            {category.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex h-40 items-center justify-center gap-2 text-sm text-white/65">
          <span className="bbf-spinner" aria-hidden /> Memuat menu…
        </div>
      ) : categories.length < 5 ? (
        <div className="mb-3 rounded-xl border border-amber-100/25 bg-amber-50/10 px-3 py-2 text-xs text-white/75">
          Menu contoh belum lengkap. Admin dapat menambah kategori dan item melalui database.
        </div>
      ) : null}

      {!loading && items.length === 0 ? (
        <p className="py-10 text-center text-sm text-white/60">Belum ada makanan di kategori ini.</p>
      ) : null}
      <div className="flex flex-col gap-3">
        {items.map((item) => (
          <article key={item.id} className="bbf-food-card">
            <div className="bbf-food-placeholder" aria-label="Placeholder foto makanan">
              {item.name.split(" ").slice(0, 2).join(" ")}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold">{item.name}</h3>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/65">
                {item.description || "Menu pilihan acara."}
              </p>
              <p className="mt-2 text-sm font-extrabold">{formatIdrFromCents(item.price_cents)}</p>
            </div>
            <div className="flex items-center gap-2">
              {quantities[item.id] ? (
                <>
                  <button type="button" className="bbf-quantity-btn" onClick={() => change(item.id, -1)} aria-label="Kurangi">−</button>
                  <span className="min-w-4 text-center text-sm font-bold">{quantities[item.id]}</span>
                  <button type="button" className="bbf-quantity-btn" onClick={() => change(item.id, 1)} aria-label="Tambah">+</button>
                </>
              ) : (
                <button type="button" className="bbf-food-add" onClick={() => change(item.id, 1)}>Tambah</button>
              )}
            </div>
          </article>
        ))}
      </div>

      {count > 0 ? (
        <div className="bbf-bottom-bar flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold text-white/60">{count} item tersimpan</p>
            <p className="font-extrabold">{formatIdrFromCents(total)}</p>
          </div>
          <button type="button" onClick={onChooseSession} className="bbf-btn-primary px-5 text-sm">
            Pilih sesi dulu
          </button>
        </div>
      ) : null}
    </section>
  );
}
