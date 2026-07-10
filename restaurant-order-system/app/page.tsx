"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { ShoppingBag, HelpCircle, Clock, ArrowRight, MapPin } from "lucide-react"
import { AppNav } from "@/components/app-nav"
import { TableDrawing } from "@/components/table-drawing"
import { Button } from "@/components/ui/button"
import { useMounted } from "@/lib/use-mounted"
import {
  useDB,
  createOrder,
  getOpenTableOrder,
  assignTable,
  orderTotal,
  money,
  TABLE_LAYOUT,
  TABLE_COUNT,
  type Order,
} from "@/lib/store"

export default function SalonPage() {
  const router = useRouter()
  const db = useDB()
  const mounted = useMounted()

  function openTable(n: number) {
    const existing = getOpenTableOrder(db, n)
    const id = existing ? existing.id : createOrder("mesa", n)
    router.push(`/orden?id=${id}`)
  }

  function newTakeaway() {
    router.push(`/orden?id=${createOrder("llevar", null)}`)
  }

  function newPending() {
    router.push(`/orden?id=${createOrder("pendiente", null)}`)
  }

  const openOrders = mounted ? db.orders.filter((o) => o.status === "abierta") : []
  const unseatedOrders = openOrders.filter((o) => o.type === "llevar" || o.type === "pendiente")
  const occupiedTables = new Set(
    openOrders.filter((o) => o.type === "mesa" && o.tableId != null).map((o) => o.tableId as number),
  )
  const freeTables = Array.from({ length: TABLE_COUNT }, (_, i) => i + 1).filter(
    (n) => !occupiedTables.has(n),
  )

  return (
    <div className="min-h-screen">
      <AppNav />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Salón
            </h1>
            <p className="text-sm text-muted-foreground">
              Toca una mesa para abrir o continuar su cuenta.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={newTakeaway}
              className="h-11 gap-2 bg-accent px-4 text-base font-bold text-accent-foreground hover:bg-accent/80"
            >
              <ShoppingBag className="size-5" />
              Para llevar
            </Button>
            <Button
              onClick={newPending}
              variant="outline"
              className="h-11 gap-2 px-4 text-base font-bold"
            >
              <HelpCircle className="size-5" />
              Aún no lo sé
            </Button>
          </div>
        </div>

        {/* Salón: 7-8-1-2 / 6-5-4-3 */}
        <section className="rounded-3xl border border-border bg-secondary/40 p-4 sm:p-6">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
            <MapPin className="size-4" />
            Distribución del salón
          </div>
          <div className="mx-auto flex max-w-3xl flex-col gap-3 sm:gap-4">
            {TABLE_LAYOUT.map((row, i) => (
              <div key={i} className="grid grid-cols-4 gap-3 sm:gap-4">
                {row.map((n) => {
                  const order = mounted ? getOpenTableOrder(db, n) : undefined
                  const count = order ? order.lines.reduce((s, l) => s + l.qty, 0) : 0
                  return (
                    <TableDrawing
                      key={n}
                      number={n}
                      occupied={!!order}
                      itemsCount={count}
                      total={order ? money(orderTotal(order)) : undefined}
                      onClick={() => openTable(n)}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </section>

        {/* Pedidos sin mesa */}
        <section className="mt-8">
          <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-foreground">
            <Clock className="size-5 text-primary" />
            Pedidos sin mesa
            {unseatedOrders.length > 0 && (
              <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">
                {unseatedOrders.length}
              </span>
            )}
          </h2>
          {unseatedOrders.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border bg-card/50 p-6 text-center text-sm text-muted-foreground">
              No hay pedidos para llevar ni por asignar.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {unseatedOrders.map((o) => (
                <UnseatedCard key={o.id} order={o} freeTables={freeTables} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

function UnseatedCard({ order, freeTables }: { order: Order; freeTables: number[] }) {
  const router = useRouter()
  const [assigning, setAssigning] = useState(false)
  const count = order.lines.reduce((s, l) => s + l.qty, 0)

  return (
    <div className="flex flex-col rounded-2xl border border-border bg-card p-4">
      <div className="mb-2 flex items-center justify-between">
        <span
          className={
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold " +
            (order.type === "llevar"
              ? "bg-accent/50 text-accent-foreground"
              : "bg-muted text-muted-foreground")
          }
        >
          {order.type === "llevar" ? <ShoppingBag className="size-3.5" /> : <HelpCircle className="size-3.5" />}
          {order.type === "llevar" ? "Para llevar" : "Sin asignar"}
        </span>
        <span className="font-display font-bold text-foreground">{money(orderTotal(order))}</span>
      </div>
      <p className="mb-3 text-sm text-muted-foreground">
        {count > 0 ? `${count} artículo(s)` : "Sin artículos aún"}
      </p>

      {assigning ? (
        <div className="mt-auto">
          <p className="mb-2 text-xs font-semibold text-muted-foreground">Selecciona la mesa:</p>
          {freeTables.length === 0 ? (
            <p className="text-xs text-destructive">No hay mesas libres.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {freeTables.map((n) => (
                <button
                  key={n}
                  onClick={() => {
                    assignTable(order.id, n)
                    router.push(`/orden?id=${order.id}`)
                  }}
                  className="size-9 rounded-lg border border-border bg-secondary font-display text-sm font-bold text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  {n}
                </button>
              ))}
            </div>
          )}
          <button
            onClick={() => setAssigning(false)}
            className="mt-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            Cancelar
          </button>
        </div>
      ) : (
        <div className="mt-auto flex gap-2">
          <Button
            onClick={() => router.push(`/orden?id=${order.id}`)}
            className="h-9 flex-1 gap-1.5 font-semibold"
          >
            Abrir <ArrowRight className="size-4" />
          </Button>
          <Button
            onClick={() => setAssigning(true)}
            variant="outline"
            className="h-9 gap-1.5 font-semibold"
          >
            <MapPin className="size-4" />
            Asignar mesa
          </Button>
        </div>
      )}
    </div>
  )
}
