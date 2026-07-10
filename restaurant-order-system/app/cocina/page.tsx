"use client"

import { ChefHat, Clock, Flame, Check, ShoppingBag, HelpCircle, MapPin } from "lucide-react"
import { AppNav } from "@/components/app-nav"
import { Button } from "@/components/ui/button"
import { useMounted } from "@/lib/use-mounted"
import { useDB, setLineStatus, type Order, type LineStatus } from "@/lib/store"

function minutesAgo(ts: number): string {
  const m = Math.floor((Date.now() - ts) / 60000)
  if (m < 1) return "ahora"
  if (m === 1) return "hace 1 min"
  return `hace ${m} min`
}

const statusMeta: Record<LineStatus, { label: string; className: string }> = {
  pendiente: { label: "Pendiente", className: "bg-warning/20 text-warning-foreground" },
  preparando: { label: "Preparando", className: "bg-primary/15 text-primary" },
  listo: { label: "Listo", className: "bg-success/15 text-success" },
}

export default function CocinaPage() {
  const db = useDB()
  const mounted = useMounted()

  const activeOrders = mounted
    ? db.orders
        .filter((o) => o.status === "abierta" && o.lines.some((l) => l.status !== "listo"))
        .sort((a, b) => a.createdAt - b.createdAt)
    : []

  const totalPending = activeOrders.reduce(
    (s, o) => s + o.lines.filter((l) => l.status !== "listo").length,
    0,
  )

  return (
    <div className="min-h-screen">
      <AppNav />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="flex items-center gap-2 font-display text-2xl font-extrabold text-foreground sm:text-3xl">
              <ChefHat className="size-7 text-primary" />
              Cocina
            </h1>
            <p className="text-sm text-muted-foreground">
              Se actualiza sola. {totalPending} platillo(s) por preparar.
            </p>
          </div>
          <span className="flex items-center gap-1.5 rounded-full bg-success/15 px-3 py-1.5 text-xs font-bold text-success">
            <span className="size-2 animate-pulse rounded-full bg-success" />
            En vivo
          </span>
        </div>

        {activeOrders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border bg-card/50 p-16 text-center">
            <ChefHat className="mx-auto mb-3 size-12 text-muted-foreground/50" />
            <p className="font-display text-lg font-bold text-foreground">Todo al día</p>
            <p className="text-sm text-muted-foreground">No hay platillos pendientes en este momento.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activeOrders.map((o) => (
              <KitchenTicket key={o.id} order={o} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

function KitchenTicket({ order }: { order: Order }) {
  const pending = order.lines.filter((l) => l.status !== "listo")

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border bg-secondary/50 px-4 py-3">
        <span className="flex items-center gap-2 font-display font-extrabold text-foreground">
          {order.type === "llevar" ? (
            <ShoppingBag className="size-4 text-primary" />
          ) : order.type === "pendiente" ? (
            <HelpCircle className="size-4 text-primary" />
          ) : (
            <MapPin className="size-4 text-primary" />
          )}
          {order.label}
        </span>
        <span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
          <Clock className="size-3.5" />
          {minutesAgo(order.createdAt)}
        </span>
      </div>

      <ul className="flex-1 divide-y divide-border">
        {pending.map((l) => {
          const meta = statusMeta[l.status]
          return (
            <li key={l.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="font-display font-bold text-foreground">
                  <span className="text-primary">{l.qty}×</span> {l.name}
                </p>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${meta.className}`}>
                  {meta.label}
                </span>
              </div>
              {l.removed.length > 0 && (
                <p className="mt-1 text-sm font-bold text-destructive">Sin: {l.removed.join(", ")}</p>
              )}
              {l.note && <p className="mt-0.5 text-sm italic text-muted-foreground">“{l.note}”</p>}

              <div className="mt-3 flex gap-2">
                {l.status === "pendiente" && (
                  <Button
                    size="sm"
                    onClick={() => setLineStatus(order.id, l.id, "preparando")}
                    className="h-8 flex-1 gap-1.5 bg-primary font-bold"
                  >
                    <Flame className="size-4" />
                    Preparar
                  </Button>
                )}
                {l.status === "preparando" && (
                  <Button
                    size="sm"
                    onClick={() => setLineStatus(order.id, l.id, "listo")}
                    className="h-8 flex-1 gap-1.5 bg-success font-bold text-success-foreground hover:bg-success/90"
                  >
                    <Check className="size-4" />
                    Marcar listo
                  </Button>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
