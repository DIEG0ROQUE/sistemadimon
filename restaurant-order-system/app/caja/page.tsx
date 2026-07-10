"use client"

import { useState } from "react"
import { Wallet, CreditCard, Banknote, Receipt, TrendingUp, X, Check } from "lucide-react"
import { AppNav } from "@/components/app-nav"
import { Button } from "@/components/ui/button"
import { useMounted } from "@/lib/use-mounted"
import { useDB, payOrder, orderTotal, money, type Order, type Sale } from "@/lib/store"

function dayKey(ts: number): string {
  const d = new Date(ts)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

function dayLabel(key: string): string {
  const [y, m, d] = key.split("-").map(Number)
  const date = new Date(y, m - 1, d)
  const today = dayKey(Date.now())
  if (key === today) return "Hoy"
  return date.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" })
}

function timeOf(ts: number): string {
  return new Date(ts).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })
}

export default function CajaPage() {
  const db = useDB()
  const mounted = useMounted()
  const [payTarget, setPayTarget] = useState<Order | null>(null)
  const [expandedSale, setExpandedSale] = useState<string | null>(null)

  const openOrders = mounted
    ? db.orders.filter((o) => o.status === "abierta").sort((a, b) => a.createdAt - b.createdAt)
    : []

  // Agrupar ventas por día
  const salesByDay = new Map<string, Sale[]>()
  if (mounted) {
    for (const s of [...db.sales].sort((a, b) => b.paidAt - a.paidAt)) {
      const k = dayKey(s.paidAt)
      if (!salesByDay.has(k)) salesByDay.set(k, [])
      salesByDay.get(k)!.push(s)
    }
  }
  const days = Array.from(salesByDay.keys())
  const todayTotal = (salesByDay.get(dayKey(Date.now())) ?? []).reduce((s, x) => s + x.total, 0)
  const grandTotal = db.sales.reduce((s, x) => s + x.total, 0)

  return (
    <div className="min-h-screen">
      <AppNav />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-6">
          <h1 className="flex items-center gap-2 font-display text-2xl font-extrabold text-foreground sm:text-3xl">
            <Wallet className="size-7 text-primary" />
            Caja
          </h1>
          <p className="text-sm text-muted-foreground">Cobra las cuentas y revisa el registro de ventas.</p>
        </div>

        {/* Resumen */}
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          <StatCard label="Ventas de hoy" value={money(todayTotal)} icon={TrendingUp} highlight />
          <StatCard label="Cuentas abiertas" value={String(openOrders.length)} icon={Receipt} />
          <StatCard label="Total histórico" value={money(grandTotal)} icon={Wallet} />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Cuentas por cobrar */}
          <section>
            <h2 className="mb-3 font-display text-lg font-bold text-foreground">Cuentas por cobrar</h2>
            {openOrders.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border bg-card/50 p-6 text-center text-sm text-muted-foreground">
                No hay cuentas abiertas.
              </p>
            ) : (
              <div className="space-y-3">
                {openOrders.map((o) => (
                  <div key={o.id} className="flex items-center justify-between rounded-2xl border border-border bg-card p-4">
                    <div>
                      <p className="font-display font-bold text-foreground">{o.label}</p>
                      <p className="text-sm text-muted-foreground">
                        {o.lines.reduce((s, l) => s + l.qty, 0)} artículo(s) · {timeOf(o.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-display text-xl font-extrabold text-primary">
                        {money(orderTotal(o))}
                      </span>
                      <Button
                        onClick={() => setPayTarget(o)}
                        disabled={o.lines.length === 0}
                        className="h-9 font-bold"
                      >
                        Cobrar
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Registro por día */}
          <section>
            <h2 className="mb-3 font-display text-lg font-bold text-foreground">Registro de ventas</h2>
            {days.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border bg-card/50 p-6 text-center text-sm text-muted-foreground">
                Aún no hay ventas registradas.
              </p>
            ) : (
              <div className="space-y-4">
                {days.map((k) => {
                  const list = salesByDay.get(k)!
                  const total = list.reduce((s, x) => s + x.total, 0)
                  return (
                    <div key={k} className="overflow-hidden rounded-2xl border border-border bg-card">
                      <div className="flex items-center justify-between border-b border-border bg-secondary/50 px-4 py-2.5">
                        <span className="font-display font-bold capitalize text-foreground">{dayLabel(k)}</span>
                        <div className="text-right">
                          <span className="font-display font-extrabold text-primary">{money(total)}</span>
                          <span className="ml-2 text-xs text-muted-foreground">{list.length} venta(s)</span>
                        </div>
                      </div>
                      <ul className="divide-y divide-border">
                        {list.map((s) => (
                          <li key={s.id} className="flex flex-col">
                            <button
                              onClick={() => setExpandedSale(expandedSale === s.id ? null : s.id)}
                              className="flex w-full items-center justify-between px-4 py-3 text-sm hover:bg-secondary/20 text-left transition-colors"
                            >
                              <div className="flex items-center gap-2">
                                {s.method === "Tarjeta" ? (
                                  <CreditCard className="size-4 text-muted-foreground" />
                                ) : (
                                  <Banknote className="size-4 text-muted-foreground" />
                                )}
                                <span className="font-semibold text-foreground">{s.label}</span>
                                <span className="text-muted-foreground">· {timeOf(s.paidAt)}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-foreground">{money(s.total)}</span>
                                <span className="text-xs text-muted-foreground">
                                  {expandedSale === s.id ? "▲" : "▼"}
                                </span>
                              </div>
                            </button>
                            {expandedSale === s.id && (
                              <div className="bg-secondary/20 px-8 py-2 pb-3 border-t border-dashed border-border/60">
                                <p className="mb-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">Detalle de la venta:</p>
                                <ul className="space-y-1">
                                  {(s.lines || []).map((l, idx) => (
                                    <li key={idx} className="flex justify-between text-xs text-foreground/85">
                                      <span>{l.qty}x {l.name}</span>
                                      <span className="font-medium">{money(l.price * l.qty)}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      {payTarget && (
        <PayDialog
          order={payTarget}
          onClose={() => setPayTarget(null)}
          onPaid={(method) => {
            payOrder(payTarget.id, method)
            setPayTarget(null)
          }}
        />
      )}
    </div>
  )
}

function StatCard({
  label,
  value,
  icon: Icon,
  highlight,
}: {
  label: string
  value: string
  icon: React.ComponentType<{ className?: string }>
  highlight?: boolean
}) {
  return (
    <div
      className={
        "rounded-2xl border p-4 " +
        (highlight ? "border-primary/30 bg-primary/10" : "border-border bg-card")
      }
    >
      <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        <Icon className="size-4" />
        {label}
      </div>
      <p className="font-display text-2xl font-extrabold text-foreground">{value}</p>
    </div>
  )
}

function PayDialog({
  order,
  onClose,
  onPaid,
}: {
  order: Order
  onClose: () => void
  onPaid: (method: string) => void
}) {
  const [method, setMethod] = useState("Efectivo")
  const total = orderTotal(order)

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 p-0 sm:items-center sm:p-4">
      <div className="w-full max-w-md overflow-hidden rounded-t-3xl bg-card sm:rounded-3xl">
        <div className="flex items-start justify-between border-b border-border p-5">
          <div>
            <h3 className="font-display text-xl font-extrabold text-foreground">Cobrar {order.label}</h3>
            <p className="text-sm text-muted-foreground">
              {order.lines.reduce((s, l) => s + l.qty, 0)} artículo(s)
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Cerrar">
            <X className="size-5" />
          </Button>
        </div>

        <div className="p-5">
          <ul className="mb-4 max-h-48 space-y-1.5 overflow-y-auto">
            {order.lines.map((l) => (
              <li key={l.id} className="flex justify-between text-sm">
                <span className="text-foreground">
                  {l.qty}× {l.name}
                </span>
                <span className="font-semibold text-foreground">{money(l.price * l.qty)}</span>
              </li>
            ))}
          </ul>

          <div className="mb-4 flex items-center justify-between rounded-xl bg-secondary/60 px-4 py-3">
            <span className="font-display text-lg font-bold text-foreground">Total</span>
            <span className="font-display text-2xl font-extrabold text-primary">{money(total)}</span>
          </div>

          <p className="mb-2 text-sm font-semibold text-foreground">Método de pago</p>
          <div className="mb-5 grid grid-cols-2 gap-2">
            {[
              { key: "Efectivo", icon: Banknote },
              { key: "Tarjeta", icon: CreditCard },
            ].map(({ key, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setMethod(key)}
                className={
                  "flex items-center justify-center gap-2 rounded-xl border-2 py-3 text-sm font-bold transition-colors " +
                  (method === key
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-background text-muted-foreground hover:bg-muted")
                }
              >
                <Icon className="size-4" />
                {key}
              </button>
            ))}
          </div>

          <Button onClick={() => onPaid(method)} className="h-12 w-full gap-2 text-base font-bold">
            <Check className="size-5" />
            Confirmar cobro {money(total)}
          </Button>
        </div>
      </div>
    </div>
  )
}
