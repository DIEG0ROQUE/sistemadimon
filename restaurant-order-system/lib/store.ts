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
    { id: "papas", name: "Papas" },
    { id: "tortas", name: "Tortas" },
    { id: "frappes", name: "Frappés" },
    { id: "crepas", name: "Crepas" },
    { id: "bebidas", name: "Bebidas" },
    { id: "promociones", name: "Promociones" },
  ]

  const burgerIng = ["Carne", "Jamón", "Queso amarillo", "Quesillo", "Lechuga", "Jitomate", "Cebolla"]
  const tortaIng = ["Frijoles", "Aguacate", "Jitomate", "Cebolla", "Chile", "Mayonesa", "Queso", "Crema"]
  const frappeIng = ["Crema batida", "Jarabe", "Chispas"]

  const products: Product[] = [
    // Hamburguesas
    { id: "burg-clasica", categoryId: "hamburguesas", name: "Burger Clásica", price: 89, ingredients: burgerIng },
    { id: "burg-tocino", categoryId: "hamburguesas", name: "Burger Tocino", price: 105, ingredients: [...burgerIng, "Salchicha", "Tocino"] },
    { id: "burg-hawaiana", categoryId: "hamburguesas", name: "Burger Hawaiana", price: 105, ingredients: [...burgerIng, "Salchicha", "Tocino", "Piña"] },
    { id: "burg-4quesos", categoryId: "hamburguesas", name: "Burger Cuatro Quesos", price: 105, ingredients: ["Carne", "Tocino", "Queso manchego", "Queso amarillo", "Quesillo", "Queso mozzarella", "Lechuga", "Jitomate", "Cebolla"] },
    { id: "burg-especial", categoryId: "hamburguesas", name: "Burger Especial", price: 120, ingredients: ["Carne", "Huevo", "Jamón", "Salchicha", "Tocino", "Queso manchego", "Queso amarillo", "Quesillo", "Queso mozzarella", "Lechuga", "Jitomate", "Cebolla"] },
    { id: "burg-suprema", categoryId: "hamburguesas", name: "Burger Suprema", price: 159, ingredients: ["Doble carne", "Huevo", "Doble jamón", "Doble salchicha", "Doble tocino", "Doble queso manchego", "Doble queso amarillo", "Doble quesillo", "Doble queso mozzarella", "Lechuga", "Jitomate", "Cebolla"] },
    { id: "burg-sencilla", categoryId: "hamburguesas", name: "Burger Sencilla Queso", price: 59, ingredients: ["Carne", "Queso amarillo", "Queso manchego"] },

    // Papas
    { id: "papa-francesa", categoryId: "papas", name: "Orden de Papas a la Francesa", price: 49, ingredients: ["Sal", "Catsup"] },
    { id: "papa-salchipapa", categoryId: "papas", name: "Orden de Salchipapas", price: 65, ingredients: ["Sal", "Catsup", "Salchicha"] },

    // Tortas (originales)
    { id: "torta-milanesa", categoryId: "tortas", name: "Torta de Milanesa", price: 70, ingredients: tortaIng },
    { id: "torta-jamon", categoryId: "tortas", name: "Torta de Jamón", price: 55, ingredients: tortaIng },
    { id: "torta-cubana", categoryId: "tortas", name: "Torta Cubana", price: 85, ingredients: [...tortaIng, "Salchicha", "Milanesa", "Huevo"] },
    { id: "torta-pierna", categoryId: "tortas", name: "Torta de Pierna", price: 75, ingredients: tortaIng },
    { id: "torta-chorizo", categoryId: "tortas", name: "Torta de Chorizo con huevo", price: 68, ingredients: tortaIng },

    // Frappés
    { id: "frap-capuchino", categoryId: "frappes", name: "Frappé Capuchino", price: 45, ingredients: frappeIng },
    { id: "frap-moka", categoryId: "frappes", name: "Frappé Moka", price: 49, ingredients: frappeIng },
    { id: "frap-caramel", categoryId: "frappes", name: "Frappé Caramel", price: 59, ingredients: frappeIng },
    { id: "frap-oreo", categoryId: "frappes", name: "Frappé de Oreo", price: 59, ingredients: frappeIng },
    { id: "frap-mazapan", categoryId: "frappes", name: "Frappé de Mazapán", price: 59, ingredients: frappeIng },
    { id: "frap-cajeta", categoryId: "frappes", name: "Frappé de Cajeta", price: 59, ingredients: frappeIng },
    { id: "frap-fresa", categoryId: "frappes", name: "Frappé de Fresa", price: 69, ingredients: frappeIng },
    { id: "frap-quesocrema", categoryId: "frappes", name: "Frappé Queso Crema con Zarzamora", price: 69, ingredients: frappeIng },

    // Crepas
    { id: "crep-sencilla", categoryId: "crepas", name: "Tricrepitas Sencilla", price: 49, ingredients: ["Nutella", "Zarzamora", "Cajeta", "Lechera"] },
    { id: "crep-nutella-fruta", categoryId: "crepas", name: "Tricrepitas Nutella con fruta", price: 79, ingredients: ["Fresa", "Plátano", "Duraznos"] },
    { id: "crep-cajeta", categoryId: "crepas", name: "Tricrepitas Cajeta", price: 79, ingredients: ["Nuez", "Nieve"] },
    { id: "crep-queso-zarza", categoryId: "crepas", name: "Tricrepitas Queso Crema y Zarzamora", price: 79, ingredients: ["Queso crema", "Zarzamora"] },
    { id: "crep-oreo", categoryId: "crepas", name: "Tricrepitas Oreo", price: 69, ingredients: ["Nutella", "Oreo"] },
    { id: "crep-lechera", categoryId: "crepas", name: "Tricrepitas Lechera", price: 69, ingredients: ["Fresa", "Plátano", "Duraznos"] },
    { id: "crep-pizzas", categoryId: "crepas", name: "Tricrepizzas", price: 79, ingredients: ["Queso mozzarella", "Salsa de tomate", "Peperoni"] },
    { id: "crep-jamon", categoryId: "crepas", name: "Tricrepitas Jamón", price: 79, ingredients: ["Queso crema", "Queso mozzarella", "Jamón"] },
    { id: "crep-hawaiana", categoryId: "crepas", name: "Tricrepizzas Hawaiana", price: 79, ingredients: ["Queso mozzarella", "Salsa de tomate", "Piña"] },
    { id: "crep-triple", categoryId: "crepas", name: "Tricrepitas Triple Antojo", price: 79, ingredients: ["Tres sabores"] },
    { id: "crep-zuzu", categoryId: "crepas", name: "Tricrepitas Zuzu", price: 85, ingredients: ["Nutella", "Philadelphia", "Durazno", "Fresa"] },
    { id: "crep-choco-oreo", categoryId: "crepas", name: "Tricrepitas Choco Oreo", price: 79, ingredients: ["Nutella", "Philadelphia", "Plátano", "Oreo"] },
    { id: "crep-suprema", categoryId: "crepas", name: "Tricrepitas Supremas", price: 119, ingredients: ["Nutella", "Philadelphia", "Lechera", "Fresa", "Duraznos", "Plátano", "Oreo", "Nieve"] },

    // Bebidas
    { id: "beb-limonada-nat", categoryId: "bebidas", name: "Limonada Natural", price: 32, ingredients: ["Hielo", "Azúcar"] },
    { id: "beb-limonada-min", categoryId: "bebidas", name: "Limonada Mineral", price: 35, ingredients: ["Hielo", "Azúcar"] },
    { id: "beb-cafe", categoryId: "bebidas", name: "Café", price: 20, ingredients: ["Azúcar"] },
    { id: "beb-capuchino-cal", categoryId: "bebidas", name: "Capuchino Caliente", price: 35, ingredients: ["Azúcar"] },
    { id: "beb-agua", categoryId: "bebidas", name: "Agua del Día", price: 25, ingredients: ["Hielo"] },
    { id: "beb-refresco", categoryId: "bebidas", name: "Refrescos", price: 30, ingredients: ["Hielo"] },

    // Promociones
    { id: "prom-combo-sencilla", categoryId: "promociones", name: "Combo Sencilla (Burger + Papas + Limonada)", price: 99, ingredients: [] },
    { id: "prom-2frappes", categoryId: "promociones", name: "Combo 2 Frappés", price: 99, ingredients: [] },
    { id: "prom-torta-pastor", categoryId: "promociones", name: "Torta de Pastor (Promo)", price: 60, ingredients: ["Pastor", "Cebolla", "Cilantro", "Piña"] },
    { id: "prom-capu-mini", categoryId: "promociones", name: "Capuchino Caliente + Minicrepa", price: 40, ingredients: [] },
    { id: "prom-hazlo-combo", categoryId: "promociones", name: "Hazlo Combo Extra (+Papas y Agua del día)", price: 39, ingredients: [] },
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

