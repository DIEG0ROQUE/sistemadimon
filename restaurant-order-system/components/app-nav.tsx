"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutGrid, ChefHat, Wallet, Settings, UtensilsCrossed } from "lucide-react"
import { cn } from "@/lib/utils"
import { useDB } from "@/lib/store"

const links = [
  { href: "/", label: "Salón", icon: LayoutGrid },
  { href: "/cocina", label: "Cocina", icon: ChefHat },
  { href: "/caja", label: "Caja", icon: Wallet },
  { href: "/admin", label: "Menú", icon: Settings },
]

export function AppNav() {
  const pathname = usePathname()
  const db = useDB()

  const pendingCount = db.orders
    .filter((o) => o.status === "abierta")
    .reduce((s, o) => s + o.lines.filter((l) => l.status !== "listo").length, 0)

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3 sm:gap-4">
        <Link href="/" className="mr-1 flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <UtensilsCrossed className="size-5" />
          </span>
          <span className="hidden font-display text-lg font-extrabold tracking-tight text-foreground sm:block">
            La Comanda
          </span>
        </Link>

        <nav className="flex flex-1 items-center gap-1 overflow-x-auto">
          {links.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "relative flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="size-4" />
                <span>{label}</span>
                {href === "/cocina" && pendingCount > 0 && (
                  <span
                    className={cn(
                      "flex min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-bold",
                      active ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground",
                    )}
                  >
                    {pendingCount}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
