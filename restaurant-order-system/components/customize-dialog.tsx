"use client"

import { useState, useEffect } from "react"
import { Minus, Plus, X, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { money, type Product } from "@/lib/store"

export interface CustomizeResult {
  productId: string | null
  name: string
  price: number
  qty: number
  removed: string[]
  note: string
}

interface Props {
  product: Product | null
  open: boolean
  onClose: () => void
  onConfirm: (r: CustomizeResult) => void
}

export function CustomizeDialog({ product, open, onClose, onConfirm }: Props) {
  const [qty, setQty] = useState(1)
  const [removed, setRemoved] = useState<string[]>([])
  const [note, setNote] = useState("")

  useEffect(() => {
    if (open) {
      setQty(1)
      setRemoved([])
      setNote("")
    }
  }, [open, product])

  if (!open || !product) return null

  function toggle(ing: string) {
    setRemoved((prev) => (prev.includes(ing) ? prev.filter((x) => x !== ing) : [...prev, ing]))
  }

  function confirm() {
    if (!product) return
    onConfirm({
      productId: product.id,
      name: product.name,
      price: product.price,
      qty,
      removed,
      note: note.trim(),
    })
  }

  const allWith = removed.length === 0

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 p-0 sm:items-center sm:p-4">
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-card sm:rounded-3xl">
        <div className="flex items-start justify-between border-b border-border p-5">
          <div>
            <h3 className="font-display text-xl font-extrabold text-foreground">{product.name}</h3>
            <p className="text-sm font-semibold text-primary">{money(product.price)}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Cerrar">
            <X className="size-5" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {product.ingredients.length > 0 && (
            <>
              <div className="mb-3 flex items-center justify-between">
                <h4 className="font-display font-bold text-foreground">Ingredientes</h4>
                <button
                  onClick={() => setRemoved([])}
                  className={
                    "rounded-full px-3 py-1 text-xs font-bold transition-colors " +
                    (allWith
                      ? "bg-success text-success-foreground"
                      : "bg-muted text-muted-foreground hover:bg-secondary")
                  }
                >
                  Con todo
                </button>
              </div>
              <p className="mb-3 text-xs text-muted-foreground">
                Toca un ingrediente para quitarlo del pedido.
              </p>
              <div className="mb-5 flex flex-wrap gap-2">
                {product.ingredients.map((ing) => {
                  const isRemoved = removed.includes(ing)
                  return (
                    <button
                      key={ing}
                      onClick={() => toggle(ing)}
                      className={
                        "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold transition-all " +
                        (isRemoved
                          ? "border-destructive/30 bg-destructive/10 text-destructive line-through"
                          : "border-border bg-secondary text-foreground")
                      }
                    >
                      {isRemoved ? <X className="size-3.5" /> : <Check className="size-3.5 text-success" />}
                      {ing}
                    </button>
                  )
                })}
              </div>
            </>
          )}

          <h4 className="mb-2 font-display font-bold text-foreground">Nota para cocina</h4>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ej. término medio, poco hielo, extra queso…"
            rows={2}
            className="w-full resize-none rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="flex items-center gap-3 border-t border-border p-5">
          <div className="flex items-center gap-2 rounded-full border border-border bg-secondary p-1">
            <Button variant="ghost" size="icon-sm" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Menos">
              <Minus className="size-4" />
            </Button>
            <span className="w-6 text-center font-display text-lg font-bold">{qty}</span>
            <Button variant="ghost" size="icon-sm" onClick={() => setQty((q) => q + 1)} aria-label="Más">
              <Plus className="size-4" />
            </Button>
          </div>
          <Button onClick={confirm} className="h-11 flex-1 gap-2 text-base font-bold">
            Agregar {money(product.price * qty)}
          </Button>
        </div>
      </div>
    </div>
  )
}
