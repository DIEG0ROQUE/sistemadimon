"use client"

import { Suspense, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import {
  ArrowLeft,
  Plus,
  Minus,
  Trash2,
  Sparkles,
  ShoppingBag,
  HelpCircle,
  MapPin,
  Receipt,
} from "lucide-react"
import { AppNav } from "@/components/app-nav"
import { Button } from "@/components/ui/button"
import { CustomizeDialog, type CustomizeResult } from "@/components/customize-dialog"
import { CustomItemDialog } from "@/components/custom-item-dialog"
import { useMounted } from "@/lib/use-mounted"
import {
  useDB,
  addLine,
  removeLine,
  setLineQty,
  assignTable,
  orderTotal,
  lineTotal,
  money,
  TABLE_COUNT,
  type Product,
} from "@/lib/store"

function OrderPageContent() {
  const searchParams = useSearchParams()
  const id = searchParams.get("id") ?? ""
  const router = useRouter()
  const db = useDB()
  const mounted = useMounted()

  const [activeCat, setActiveCat] = useState(db.menu.categories[0]?.id ?? "")
  const [custProduct, setCustProduct] = useState<Product | null>(null)
  const [freeItemOpen, setFreeItemOpen] = useState(false)

  const order = db.orders.find((o) => o.id === id)

  if (mounted && !order) {
    return (
      <div className="min-h-screen">
        <AppNav />
        <main className="mx-auto max-w-md px-4 py-16 text-center">
          <p className="mb-4 text-muted-foreground">Este pedido ya no existe.</p>
          <Button asChild>
            <Link href="/">Volver al salón</Link>
          </Button>
        </main>
      </div>
    )
  }

  const products = db.menu.products.filter((p) => p.categoryId === activeCat)
  const activeCatName = db.menu.categories.find((c) => c.id === activeCat)?.name ?? ""

  function handleAdd(r: CustomizeResult) {
    addLine(id, {
      productId: r.productId,
      name: r.name,
      price: r.price,
      qty: r.qty,
      removed: r.removed,
      note: r.note,
    })
    setCustProduct(null)
    setFreeItemOpen(false)
  }

  const occupiedTables = new Set(
    db.orders
      .filter((o) => o.status === "abierta" && o.type === "mesa" && o.tableId != null && o.id !== id)
      .map((o) => o.tableId as number),
  )
  const freeTables = Array.from({ length: TABLE_COUNT }, (_, i) => i + 1).filter(
    (n) => !occupiedTables.has(n),
  )

  const total = order ? orderTotal(order) : 0

  return (
    <div className="min-h-screen">
      <AppNav />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="icon-lg" onClick={() => router.push("/")} aria-label="Volver">
              <ArrowLeft className="size-5" />
            </Button>
            <div>
              <h1 className="flex items-center gap-2 font-display text-2xl font-extrabold text-foreground">
                {order?.type === "llevar" && <ShoppingBag className="size-6 text-primary" />}
                {order?.type === "pendiente" && <HelpCircle className="size-6 text-primary" />}
                {order?.type === "mesa" && <MapPin className="size-6 text-primary" />}
                {order?.label ?? "Pedido"}
              </h1>
              <p className="text-sm text-muted-foreground">Selecciona los productos para tomar la orden.</p>
            </div>
          </div>

          {order?.type === "pendiente" && (
            <div className="flex items-center gap-2 rounded-xl border border-dashed border-primary/40 bg-primary/5 px-3 py-2">
              <span className="text-xs font-bold text-muted-foreground">Asignar mesa:</span>
              <div className="flex flex-wrap gap-1">
                {freeTables.map((n) => (
                  <button
                    key={n}
                    onClick={() => assignTable(id, n)}
                    className="size-8 rounded-lg border border-border bg-card font-display text-sm font-bold text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          {/* Menú */}
          <div>
            <div className="mb-4 flex flex-wrap gap-2">
              {db.menu.categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActiveCat(c.id)}
                  className={
                    "rounded-full px-4 py-2 text-sm font-bold transition-colors " +
                    (activeCat === c.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-secondary-foreground hover:bg-muted")
                  }
                >
                  {c.name}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <button
                onClick={() => setFreeItemOpen(true)}
                className="flex min-h-24 flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-accent bg-accent/10 p-3 text-center transition-colors hover:bg-accent/20"
              >
                <Sparkles className="size-6 text-accent-foreground" />
                <span className="font-display text-sm font-bold text-accent-foreground">Personalizar</span>
                <span className="text-xs text-muted-foreground">Arma y pon precio</span>
              </button>

              {products.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setCustProduct(p)}
                  className="flex min-h-24 flex-col justify-between rounded-2xl border border-border bg-card p-3 text-left transition-all hover:border-primary/40 hover:shadow-sm active:translate-y-px"
                >
                  <span className="font-display text-sm font-bold leading-tight text-foreground text-pretty">
                    {p.name}
                  </span>
                  <span className="mt-2 self-start rounded-full bg-secondary px-2 py-0.5 text-sm font-bold text-primary">
                    {money(p.price)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Cuenta */}
          <aside className="lg:sticky lg:top-20 lg:self-start">
            <div className="flex max-h-[calc(100vh-6rem)] flex-col rounded-2xl border border-border bg-card">
              <div className="flex items-center gap-2 border-b border-border p-4">
                <Receipt className="size-5 text-primary" />
                <h2 className="font-display font-bold text-foreground">Cuenta actual</h2>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                {!order || order.lines.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    Aún no hay productos. Toca el menú para agregar.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {order.lines.map((l) => (
                      <li key={l.id} className="rounded-xl border border-border bg-background p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-foreground text-pretty">{l.name}</p>
                            {l.removed.length > 0 && (
                              <p className="text-xs font-medium text-destructive">
                                Sin: {l.removed.join(", ")}
                              </p>
                            )}
                            {l.note && (
                              <p className="text-xs italic text-muted-foreground">“{l.note}”</p>
                            )}
                          </div>
                          <button
                            onClick={() => removeLine(id, l.id)}
                            className="text-muted-foreground hover:text-destructive"
                            aria-label="Quitar"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center gap-1.5 rounded-full border border-border bg-secondary p-0.5">
                            <button
                              onClick={() => setLineQty(id, l.id, l.qty - 1)}
                              className="flex size-6 items-center justify-center rounded-full hover:bg-card"
                              aria-label="Menos"
                            >
                              <Minus className="size-3.5" />
                            </button>
                            <span className="w-5 text-center text-sm font-bold">{l.qty}</span>
                            <button
                              onClick={() => setLineQty(id, l.id, l.qty + 1)}
                              className="flex size-6 items-center justify-center rounded-full hover:bg-card"
                              aria-label="Más"
                            >
                              <Plus className="size-3.5" />
                            </button>
                          </div>
                          <span className="font-display font-bold text-foreground">
                            {money(lineTotal(l))}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="border-t border-border p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-display text-lg font-bold text-foreground">Total</span>
                  <span className="font-display text-2xl font-extrabold text-primary">{money(total)}</span>
                </div>
                <Button onClick={() => router.push("/")} className="h-11 w-full text-base font-bold">
                  Guardar y volver al salón
                </Button>
                <p className="mt-2 text-center text-xs text-muted-foreground">
                  Los productos se envían a cocina automáticamente.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <CustomizeDialog
        product={custProduct}
        open={!!custProduct}
        onClose={() => setCustProduct(null)}
        onConfirm={handleAdd}
      />
      <CustomItemDialog
        open={freeItemOpen}
        categoryName={activeCatName}
        onClose={() => setFreeItemOpen(false)}
        onConfirm={handleAdd}
      />
    </div>
  )
}

export default function OrderPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-display text-muted-foreground text-sm font-semibold">Cargando pedido...</div>}>
      <OrderPageContent />
    </Suspense>
  )
}
