"use client"

import { useState, useEffect } from "react"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { CustomizeResult } from "@/components/customize-dialog"

interface Props {
  open: boolean
  categoryName: string
  onClose: () => void
  onConfirm: (r: CustomizeResult) => void
}

export function CustomItemDialog({ open, categoryName, onClose, onConfirm }: Props) {
  const [name, setName] = useState("")
  const [price, setPrice] = useState("")
  const [qty, setQty] = useState("1")
  const [note, setNote] = useState("")

  useEffect(() => {
    if (open) {
      setName("")
      setPrice("")
      setQty("1")
      setNote("")
    }
  }, [open])

  if (!open) return null

  const priceNum = Number.parseFloat(price) || 0
  const qtyNum = Math.max(1, Number.parseInt(qty) || 1)
  const valid = name.trim().length > 0 && priceNum > 0

  function confirm() {
    onConfirm({
      productId: null,
      name: name.trim(),
      price: priceNum,
      qty: qtyNum,
      removed: [],
      note: note.trim(),
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 p-0 sm:items-center sm:p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-t-3xl bg-card sm:rounded-3xl">
        <div className="flex items-start justify-between border-b border-border p-5">
          <div>
            <h3 className="font-display text-xl font-extrabold text-foreground">Personalizar</h3>
            <p className="text-sm text-muted-foreground">{categoryName}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Cerrar">
            <X className="size-5" />
          </Button>
        </div>

        <div className="space-y-4 p-5">
          <div>
            <label className="mb-1 block text-sm font-semibold text-foreground">Descripción</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Torta especial con milanesa, huevo y queso"
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="mb-1 block text-sm font-semibold text-foreground">Precio (MXN)</label>
              <input
                type="number"
                inputMode="decimal"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div className="w-24">
              <label className="mb-1 block text-sm font-semibold text-foreground">Cantidad</label>
              <input
                type="number"
                inputMode="numeric"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                min={1}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-foreground">Nota para cocina</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              placeholder="Indicaciones especiales…"
              className="w-full resize-none rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        <div className="border-t border-border p-5">
          <Button onClick={confirm} disabled={!valid} className="h-11 w-full text-base font-bold">
            Agregar al pedido
          </Button>
        </div>
      </div>
    </div>
  )
}
