"use client"

import { useSyncExternalStore } from "react"
import { supabase } from "./supabase"

// ---------- Tipos ----------
export type LineStatus = "pendiente" | "preparando" | "listo"
export type OrderType = "mesa" | "llevar" | "pendiente"
export type OrderStatus = "abierta" | "cobrada"

export interface Category {
  id: string
  name: string
}

export interface Product {
  id: string
  categoryId: string
  name: string
  price: number
  /** Ingredientes que se pueden quitar */
  ingredients: string[]
}

export interface OrderLine {
  id: string
  productId: string | null // null si es personalizado
  name: string
  price: number
  qty: number
  removed: string[]
  note: string
  status: LineStatus
  createdAt: number
}

export interface Order {
  id: string
  type: OrderType
  tableId: number | null // 1..8
  label: string
  lines: OrderLine[]
  status: OrderStatus
  createdAt: number
  paidAt?: number
  total?: number
  method?: string
}

export interface SaleLine {
  name: string
  qty: number
  price: number
}

export interface Sale {
  id: string
  label: string
  total: number
  method: string
  paidAt: number
  lines: SaleLine[]
}

export interface DB {
  menu: {
    categories: Category[]
    products: Product[]
  }
  orders: Order[]
  sales: Sale[]
}

export const TABLE_COUNT = 8
/** Orden visual del salón (filas de 4) */
export const TABLE_LAYOUT: number[][] = [
  [7, 8, 1, 2],
  [6, 5, 4, 3],
]

// ---------- Utilidades ----------
export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
}

const mxn = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
})
export function money(n: number): string {
  return mxn.format(n || 0)
}

export function lineTotal(l: OrderLine): number {
  return l.price * l.qty
}
export function orderTotal(o: Order): number {
  return o.lines.reduce((s, l) => s + lineTotal(l), 0)
}

// ---------- Menú semilla ----------
function seedMenu() {
  const categories: Category[] = [
    { id: "hamburguesas", name: "Hamburguesas" },
    { id: "papas", name: "Papas a la francesa" },
    { id: "tortas", name: "Tortas" },
    { id: "frappes", name: "Frappés" },
    { id: "crepas", name: "Crepas" },
    { id: "bebidas", name: "Bebidas" },
  ]

  const burgerIng = ["Carne", "Queso", "Lechuga", "Jitomate", "Cebolla", "Mayonesa", "Catsup", "Mostaza"]
  const tortaIng = ["Frijoles", "Aguacate", "Jitomate", "Cebolla", "Chile", "Mayonesa", "Queso", "Crema"]
  const frappeIng = ["Crema batida", "Jarabe", "Chispas"]
  const crepaIng = ["Lechera", "Crema batida", "Nueces"]

  const products: Product[] = [
    { id: "sen-01", categoryId: "hamburguesas", name: "Sencilla", price: 75, ingredients: burgerIng },
    { id: "dob-02", categoryId: "hamburguesas", name: "Doble carne", price: 105, ingredients: burgerIng },
    { id: "bbq-03", categoryId: "hamburguesas", name: "BBQ", price: 95, ingredients: [...burgerIng, "Salsa BBQ", "Aros de cebolla"] },
    { id: "haw-04", categoryId: "hamburguesas", name: "Hawaiana", price: 98, ingredients: [...burgerIng, "Piña", "Jamón"] },
    { id: "toc-05", categoryId: "hamburguesas", name: "Con tocino", price: 110, ingredients: [...burgerIng, "Tocino"] },
    { id: "esp-06", categoryId: "hamburguesas", name: "Especial de la casa", price: 130, ingredients: [...burgerIng, "Tocino", "Aguacate", "Huevo"] },
    { id: "pol-07", categoryId: "hamburguesas", name: "Pollo crispy", price: 100, ingredients: ["Pollo crispy", "Queso", "Lechuga", "Jitomate", "Mayonesa"] },
    { id: "pap-01", categoryId: "papas", name: "Papas francesas", price: 45, ingredients: ["Sal", "Catsup"] },
    { id: "pap-02", categoryId: "papas", name: "Papas con queso", price: 65, ingredients: ["Sal", "Queso amarillo", "Tocino"] },
    { id: "mil-01", categoryId: "tortas", name: "Milanesa", price: 70, ingredients: tortaIng },
    { id: "jam-02", categoryId: "tortas", name: "Jamón", price: 55, ingredients: tortaIng },
    { id: "cub-03", categoryId: "tortas", name: "Cubana", price: 85, ingredients: [...tortaIng, "Salchicha", "Milanesa", "Huevo"] },
    { id: "pie-04", categoryId: "tortas", name: "Pierna", price: 75, ingredients: tortaIng },
    { id: "cho-05", categoryId: "tortas", name: "Chorizo con huevo", price: 68, ingredients: tortaIng },
    { id: "fra-01", categoryId: "frappes", name: "Vainilla", price: 55, ingredients: frappeIng },
    { id: "fra-02", categoryId: "frappes", name: "Chocolate", price: 55, ingredients: frappeIng },
    { id: "fra-03", categoryId: "frappes", name: "Oreo", price: 62, ingredients: frappeIng },
    { id: "fra-04", categoryId: "frappes", name: "Café", price: 58, ingredients: frappeIng },
    { id: "fra-05", categoryId: "frappes", name: "Fresa", price: 58, ingredients: frappeIng },
    { id: "fra-06", categoryId: "frappes", name: "Caramelo", price: 60, ingredients: frappeIng },
    { id: "fra-07", categoryId: "frappes", name: "Taro", price: 65, ingredients: frappeIng },
    { id: "fra-08", categoryId: "frappes", name: "Matcha", price: 68, ingredients: frappeIng },
    { id: "cre-01", categoryId: "crepas", name: "Nutella", price: 55, ingredients: crepaIng },
    { id: "cre-02", categoryId: "crepas", name: "Cajeta", price: 50, ingredients: crepaIng },
    { id: "cre-03", categoryId: "crepas", name: "Fresa con crema", price: 60, ingredients: crepaIng },
    { id: "cre-04", categoryId: "crepas", name: "Nutella con plátano", price: 65, ingredients: crepaIng },
    { id: "cre-05", categoryId: "crepas", name: "Queso crema", price: 58, ingredients: crepaIng },
    { id: "cre-06", categoryId: "crepas", name: "Mermelada", price: 48, ingredients: crepaIng },
    { id: "cre-07", categoryId: "crepas", name: "Lechera", price: 48, ingredients: crepaIng },
    { id: "cre-08", categoryId: "crepas", name: "Mixta", price: 70, ingredients: crepaIng },
    { id: "beb-01", categoryId: "bebidas", name: "Coca-Cola", price: 30, ingredients: ["Hielo"] },
    { id: "beb-02", categoryId: "bebidas", name: "Agua natural", price: 18, ingredients: [] },
    { id: "beb-03", categoryId: "bebidas", name: "Limonada", price: 35, ingredients: ["Hielo", "Azúcar"] },
    { id: "beb-04", categoryId: "bebidas", name: "Naranjada", price: 35, ingredients: ["Hielo", "Azúcar"] },
    { id: "beb-05", categoryId: "bebidas", name: "Té helado", price: 32, ingredients: ["Hielo"] },
    { id: "beb-06", categoryId: "bebidas", name: "Café americano", price: 30, ingredients: ["Azúcar"] },
  ]

  return { categories, products }
}

const seed = seedMenu()
const serverSnapshot: DB = { menu: seed, orders: [], sales: [] }

// ---------- Estado Local (Caché Optimista y Réplica) ----------
let localCategories: Category[] = []
let localProducts: any[] = []
let localOrders: any[] = []
let localOrderLines: any[] = []
let localSales: Sale[] = []

const listeners = new Set<() => void>()
let isInitialized = false

let cachedDB: DB | null = null
let needsReassemble = true

function notify() {
  needsReassemble = true
  listeners.forEach((l) => l())
}

function initSupabase() {
  if (typeof window === "undefined" || isInitialized) return
  isInitialized = true

  // 1. Carga inicial
  Promise.all([
    supabase.from("categories").select("*"),
    supabase.from("products").select("*"),
    supabase.from("orders").select("*"),
    supabase.from("order_lines").select("*"),
    supabase.from("sales").select("*"),
  ]).then(([catsRes, prodsRes, ordersRes, linesRes, salesRes]) => {
    if (catsRes.error) console.error("Error loading categories:", catsRes.error)
    if (prodsRes.error) console.error("Error loading products:", prodsRes.error)
    if (ordersRes.error) console.error("Error loading orders:", ordersRes.error)
    if (linesRes.error) console.error("Error loading order lines:", linesRes.error)
    if (salesRes.error) console.error("Error loading sales:", salesRes.error)

    localCategories = catsRes.data || []
    localProducts = prodsRes.data || []
    localOrders = ordersRes.data || []
    localOrderLines = linesRes.data || []
    localSales = salesRes.data || []

    notify()
  })

  // 2. Suscripciones en tiempo real
  supabase
    .channel("la-comanda-changes")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "categories" },
      (payload) => {
        const { eventType, new: newRow, old: oldRow } = payload
        if (eventType === "INSERT") {
          localCategories = [...localCategories, newRow as Category]
        } else if (eventType === "UPDATE") {
          localCategories = localCategories.map((c) => (c.id === newRow.id ? (newRow as Category) : c))
        } else if (eventType === "DELETE") {
          localCategories = localCategories.filter((c) => c.id !== oldRow.id)
        }
        notify()
      }
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "products" },
      (payload) => {
        const { eventType, new: newRow, old: oldRow } = payload
        if (eventType === "INSERT") {
          localProducts = [...localProducts, newRow]
        } else if (eventType === "UPDATE") {
          localProducts = localProducts.map((p) => (p.id === newRow.id ? newRow : p))
        } else if (eventType === "DELETE") {
          localProducts = localProducts.filter((p) => p.id !== oldRow.id)
        }
        notify()
      }
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "orders" },
      (payload) => {
        const { eventType, new: newRow, old: oldRow } = payload
        if (eventType === "INSERT") {
          if (!localOrders.some((o) => o.id === newRow.id)) {
            localOrders = [...localOrders, newRow]
          }
        } else if (eventType === "UPDATE") {
          localOrders = localOrders.map((o) => (o.id === newRow.id ? newRow : o))
        } else if (eventType === "DELETE") {
          localOrders = localOrders.filter((o) => o.id !== oldRow.id)
        }
        notify()
      }
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "order_lines" },
      (payload) => {
        const { eventType, new: newRow, old: oldRow } = payload
        if (eventType === "INSERT") {
          if (!localOrderLines.some((l) => l.id === newRow.id)) {
            localOrderLines = [...localOrderLines, newRow]
          }
        } else if (eventType === "UPDATE") {
          localOrderLines = localOrderLines.map((l) => (l.id === newRow.id ? newRow : l))
        } else if (eventType === "DELETE") {
          localOrderLines = localOrderLines.filter((l) => l.id !== oldRow.id)
        }
        notify()
      }
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "sales" },
      (payload) => {
        const { eventType, new: newRow, old: oldRow } = payload
        if (eventType === "INSERT") {
          if (!localSales.some((s) => s.id === newRow.id)) {
            localSales = [...localSales, newRow as Sale]
          }
        } else if (eventType === "UPDATE") {
          localSales = localSales.map((s) => (s.id === newRow.id ? (newRow as Sale) : s))
        } else if (eventType === "DELETE") {
          localSales = localSales.filter((s) => s.id !== oldRow.id)
        }
        notify()
      }
    )
    .subscribe()
}

function assembleDB(): DB {
  // Si las categorías están vacías en local, mostramos los valores por defecto (semilla)
  const cats = localCategories.length > 0 ? localCategories : seed.categories
  const prods = localProducts.length > 0 ? localProducts.map((p) => ({
    id: p.id,
    categoryId: p.category_id,
    name: p.name,
    price: Number(p.price),
    ingredients: p.ingredients || [],
  })) : seed.products

  const joinedOrders: Order[] = localOrders.map((o) => {
    const lines = localOrderLines
      .filter((l) => l.order_id === o.id)
      .map((l) => ({
        id: l.id,
        productId: l.product_id,
        name: l.name,
        price: Number(l.price),
        qty: Number(l.qty),
        removed: l.removed || [],
        note: l.note || "",
        status: l.status,
        createdAt: Number(l.created_at),
      }))
      .sort((a, b) => a.createdAt - b.createdAt)

    return {
      id: o.id,
      type: o.type,
      tableId: o.table_id,
      label: o.label,
      status: o.status,
      createdAt: Number(o.created_at),
      paidAt: o.paid_at ? Number(o.paid_at) : undefined,
      total: o.total ? Number(o.total) : undefined,
      method: o.method || undefined,
      lines,
    }
  })

  return {
    menu: {
      categories: cats,
      products: prods,
    },
    orders: joinedOrders,
    sales: localSales.map((s) => ({
      id: s.id,
      label: s.label,
      total: Number(s.total),
      method: s.method,
      paidAt: Number(s.paid_at),
      lines: s.lines || [],
    })),
  }
}

export function getDB(): DB {
  initSupabase()
  if (needsReassemble || !cachedDB) {
    cachedDB = assembleDB()
    needsReassemble = false
  }
  return cachedDB
}

function subscribe(cb: () => void): () => void {
  initSupabase()
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}

// ---------- Hook de React ----------
export function useDB(): DB {
  return useSyncExternalStore(subscribe, getDB, () => serverSnapshot)
}

// ---------- Acciones con Actualizaciones Optimistas ----------
export function createOrder(type: OrderType, tableId: number | null): string {
  const id = uid()
  const label =
    type === "mesa" && tableId != null
      ? `Mesa ${tableId}`
      : type === "llevar"
        ? "Para llevar"
        : "Sin asignar"

  const newOrder = {
    id,
    type,
    table_id: tableId,
    label,
    status: "abierta" as OrderStatus,
    created_at: Date.now(),
    paid_at: null,
    total: null,
    method: null,
  }

  // Actualización optimista local
  localOrders = [...localOrders, newOrder]
  notify()

  // Guardado asíncrono en base de datos
  supabase
    .from("orders")
    .insert([newOrder])
    .then(({ error }) => {
      if (error) console.error("Error creating order:", error)
    })

  return id
}

export function getOpenTableOrder(db: DB, tableId: number): Order | undefined {
  return db.orders.find((o) => o.status === "abierta" && o.type === "mesa" && o.tableId === tableId)
}

export function addLine(orderId: string, line: Omit<OrderLine, "id" | "status" | "createdAt">) {
  const id = uid()
  const newLine = {
    id,
    order_id: orderId,
    product_id: line.productId,
    name: line.name,
    price: line.price,
    qty: line.qty,
    removed: line.removed,
    note: line.note,
    status: "pendiente" as LineStatus,
    created_at: Date.now(),
  }

  // Actualización optimista local
  localOrderLines = [...localOrderLines, newLine]
  notify()

  // Guardado asíncrono en base de datos
  supabase
    .from("order_lines")
    .insert([newLine])
    .then(({ error }) => {
      if (error) console.error("Error adding line:", error)
    })
}

export function removeLine(orderId: string, lineId: string) {
  // Actualización optimista local
  localOrderLines = localOrderLines.filter((l) => l.id !== lineId)
  notify()

  // Guardado asíncrono en base de datos
  supabase
    .from("order_lines")
    .delete()
    .eq("id", lineId)
    .then(({ error }) => {
      if (error) console.error("Error removing line:", error)
    })
}

export function setLineQty(orderId: string, lineId: string, qty: number) {
  if (qty < 1) return

  // Actualización optimista local
  localOrderLines = localOrderLines.map((l) => (l.id === lineId ? { ...l, qty } : l))
  notify()

  // Guardado asíncrono en base de datos
  supabase
    .from("order_lines")
    .update({ qty })
    .eq("id", lineId)
    .then(({ error }) => {
      if (error) console.error("Error setting line qty:", error)
    })
}

export function setLineStatus(orderId: string, lineId: string, status: LineStatus) {
  // Actualización optimista local
  localOrderLines = localOrderLines.map((l) => (l.id === lineId ? { ...l, status } : l))
  notify()

  // Guardado asíncrono en base de datos
  supabase
    .from("order_lines")
    .update({ status })
    .eq("id", lineId)
    .then(({ error }) => {
      if (error) console.error("Error setting line status:", error)
    })
}

export function assignTable(orderId: string, tableId: number) {
  const label = `Mesa ${tableId}`

  // Actualización optimista local
  localOrders = localOrders.map((o) =>
    o.id === orderId ? { ...o, type: "mesa", table_id: tableId, label } : o
  )
  notify()

  // Guardado asíncrono en base de datos
  supabase
    .from("orders")
    .update({ type: "mesa", table_id: tableId, label })
    .eq("id", orderId)
    .then(({ error }) => {
      if (error) console.error("Error assigning table:", error)
    })
}

export function deleteOrder(orderId: string) {
  // Actualización optimista local
  localOrders = localOrders.filter((o) => o.id !== orderId)
  localOrderLines = localOrderLines.filter((l) => l.order_id !== orderId)
  notify()

  // Guardado asíncrono en base de datos
  supabase
    .from("orders")
    .delete()
    .eq("id", orderId)
    .then(({ error }) => {
      if (error) console.error("Error deleting order:", error)
    })
}

export function payOrder(orderId: string, method: string) {
  const orderRaw = localOrders.find((o) => o.id === orderId)
  if (!orderRaw) return

  const lines = localOrderLines
    .filter((l) => l.order_id === orderId)
    .map((l) => ({
      id: l.id,
      productId: l.product_id,
      name: l.name,
      price: Number(l.price),
      qty: Number(l.qty),
      removed: l.removed || [],
      note: l.note || "",
      status: l.status,
      createdAt: Number(l.created_at),
    }))

  const orderObj: Order = {
    id: orderRaw.id,
    type: orderRaw.type,
    tableId: orderRaw.table_id,
    label: orderRaw.label,
    status: orderRaw.status,
    createdAt: Number(orderRaw.created_at),
    lines,
  }

  const total = orderTotal(orderObj)
  const paidAt = Date.now()

  const dbSale = {
    id: uid(),
    label: orderRaw.label,
    total,
    method,
    paid_at: paidAt,
    lines: lines.map((l) => ({ name: l.name, qty: l.qty, price: l.price })),
  }

  // Actualización optimista local
  localOrders = localOrders.map((o) =>
    o.id === orderId ? { ...o, status: "cobrada", paid_at: paidAt, total, method } : o
  )
  localSales = [...localSales, dbSale]
  notify()

  // Guardado asíncrono en base de datos
  Promise.all([
    supabase
      .from("orders")
      .update({ status: "cobrada", paid_at: paidAt, total, method })
      .eq("id", orderId),
    supabase
      .from("sales")
      .insert([dbSale]),
  ]).then(([orderRes, saleRes]) => {
    if (orderRes.error) console.error("Error updating order status:", orderRes.error)
    if (saleRes.error) console.error("Error saving sale:", saleRes.error)
  })
}

// ---------- Menú (admin) ----------
export function addProduct(p: Omit<Product, "id">) {
  const id = uid()
  const newProduct = {
    id,
    category_id: p.categoryId,
    name: p.name,
    price: p.price,
    ingredients: p.ingredients,
  }

  // Actualización optimista local
  localProducts = [...localProducts, newProduct]
  notify()

  // Guardado asíncrono en base de datos
  supabase
    .from("products")
    .insert([newProduct])
    .then(({ error }) => {
      if (error) console.error("Error adding product:", error)
    })
}

export function updateProduct(id: string, p: Partial<Product>) {
  const dbUpdate: any = {}
  if (p.categoryId !== undefined) dbUpdate.category_id = p.categoryId
  if (p.name !== undefined) dbUpdate.name = p.name
  if (p.price !== undefined) dbUpdate.price = p.price
  if (p.ingredients !== undefined) dbUpdate.ingredients = p.ingredients

  // Actualización optimista local
  localProducts = localProducts.map((x) =>
    x.id === id
      ? {
          ...x,
          category_id: p.categoryId !== undefined ? p.categoryId : x.category_id,
          name: p.name !== undefined ? p.name : x.name,
          price: p.price !== undefined ? p.price : x.price,
          ingredients: p.ingredients !== undefined ? p.ingredients : x.ingredients,
        }
      : x
  )
  notify()

  // Guardado asíncrono en base de datos
  supabase
    .from("products")
    .update(dbUpdate)
    .eq("id", id)
    .then(({ error }) => {
      if (error) console.error("Error updating product:", error)
    })
}

export function deleteProduct(id: string) {
  // Actualización optimista local
  localProducts = localProducts.filter((x) => x.id !== id)
  notify()

  // Guardado asíncrono en base de datos
  supabase
    .from("products")
    .delete()
    .eq("id", id)
    .then(({ error }) => {
      if (error) console.error("Error deleting product:", error)
    })
}

export function resetAll() {
  // Actualización optimista local
  localOrders = []
  localOrderLines = []
  localSales = []
  notify()

  // Guardado asíncrono en base de datos
  Promise.all([
    supabase.from("orders").delete().neq("id", ""),
    supabase.from("sales").delete().neq("id", ""),
  ]).then(([ordersRes, salesRes]) => {
    if (ordersRes.error) console.error("Error resetting orders:", ordersRes.error)
    if (salesRes.error) console.error("Error resetting sales:", salesRes.error)
  })
}

