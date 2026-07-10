"use client"

import { useState } from "react"
import { Settings, Plus, Pencil, Trash2, X, RotateCcw } from "lucide-react"
import { AppNav } from "@/components/app-nav"
import { Button } from "@/components/ui/button"
import { useMounted } from "@/lib/use-mounted"
import {
  useDB,
  addProduct,
  updateProduct,
  deleteProduct,
  resetAll,
  money,
  type Product,
} from "@/lib/store"

export default function AdminPage() {
  const db = useDB()
  const mounted = useMounted()
  const [activeCat, setActiveCat] = useState(db.menu.categories[0]?.id ?? "")
  const [editing, setEditing] = useState<Product | null>(null)
  const [creating, setCreating] = useState(false)

  const products = mounted ? db.menu.products.filter((p) => p.categoryId === activeCat) : []
  const catName = db.menu.categories.find((c) => c.id === activeCat)?.name ?? ""

  return (
    <div className="min-h-screen">
      <AppNav />
      <main className="mx-auto max-w-5xl px-4 py-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 font-display text-2xl font-extrabold text-foreground sm:text-3xl">
              <Settings className="size-7 text-primary" />
              Menú
            </h1>
            <p className="text-sm text-muted-foreground">Administra productos, precios e ingredientes.</p>
          </div>
          <Button
            variant="outline"
            className="gap-2 font-semibold"
            onClick={() => {
              if (confirm("¿Restablecer todo el sistema (menú, órdenes y ventas)? Esta acción no se puede deshacer.")) {
                resetAll()
              }
            }}
          >
            <RotateCcw className="size-4" />
            Restablecer datos
          </Button>
        </div>

        <div className="mb-5 flex flex-wrap gap-2">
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

        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-foreground">{catName}</h2>
          <Button onClick={() => setCreating(true)} className="gap-1.5 font-bold">
            <Plus className="size-4" />
            Agregar producto
          </Button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {products.map((p) => (
            <div key={p.id} className="flex items-start justify-between rounded-2xl border border-border bg-card p-4">
              <div className="min-w-0">
                <p className="font-display font-bold text-foreground">{p.name}</p>
                <p className="text-sm font-semibold text-primary">{money(p.price)}</p>
                {p.ingredients.length > 0 && (
                  <p className="mt-1 text-xs text-muted-foreground text-pretty">
                    {p.ingredients.join(", ")}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 gap-1">
                <Button variant="ghost" size="icon-sm" onClick={() => setEditing(p)} aria-label="Editar">
                  <Pencil className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => {
                    if (confirm(`¿Eliminar "${p.name}"?`)) deleteProduct(p.id)
                  }}
                  aria-label="Eliminar"
                  className="text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          ))}
          {products.length === 0 && (
            <p className="col-span-full rounded-xl border border-dashed border-border bg-card/50 p-6 text-center text-sm text-muted-foreground">
              No hay productos en esta categoría.
            </p>
          )}
        </div>
      </main>

      {(creating || editing) && (
        <ProductDialog
          product={editing}
          categoryId={activeCat}
          onClose={() => {
            setCreating(false)
            setEditing(null)
          }}
        />
      )}
    </div>
  )
}

function ProductDialog({
  product,
  categoryId,
  onClose,
}: {
  product: Product | null
  categoryId: string
  onClose: () => void
}) {
  const [name, setName] = useState(product?.name ?? "")
  const [price, setPrice] = useState(product ? String(product.price) : "")
  const [ingredients, setIngredients] = useState(product?.ingredients.join(", ") ?? "")

  const priceNum = Number.parseFloat(price) || 0
  const valid = name.trim().length > 0 && priceNum > 0

  function save() {
    const ing = ingredients
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
    if (product) {
      updateProduct(product.id, { name: name.trim(), price: priceNum, ingredients: ing })
    } else {
      addProduct({ categoryId, name: name.trim(), price: priceNum, ingredients: ing })
    }
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 p-0 sm:items-center sm:p-4">
      <div className="w-full max-w-md overflow-hidden rounded-t-3xl bg-card sm:rounded-3xl">
        <div className="flex items-start justify-between border-b border-border p-5">
          <h3 className="font-display text-xl font-extrabold text-foreground">
            {product ? "Editar producto" : "Nuevo producto"}
          </h3>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Cerrar">
            <X className="size-5" />
          </Button>
        </div>

        <div className="space-y-4 p-5">
          <div>
            <label className="mb-1 block text-sm font-semibold text-foreground">Nombre</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Hamburguesa BBQ"
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div>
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
          <div>
            <label className="mb-1 block text-sm font-semibold text-foreground">
              Ingredientes (separados por coma)
            </label>
            <textarea
              value={ingredients}
              onChange={(e) => setIngredients(e.target.value)}
              rows={3}
              placeholder="Carne, Queso, Lechuga, Jitomate, Cebolla"
              className="w-full resize-none rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Estos son los que se podrán quitar al tomar la orden (sin cebolla, etc.).
            </p>
          </div>
        </div>

        <div className="border-t border-border p-5">
          <Button onClick={save} disabled={!valid} className="h-11 w-full text-base font-bold">
            {product ? "Guardar cambios" : "Agregar producto"}
          </Button>
        </div>
      </div>
    </div>
  )
}
