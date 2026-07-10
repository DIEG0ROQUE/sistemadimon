"use client"

import { cn } from "@/lib/utils"

interface TableDrawingProps {
  number: number
  occupied: boolean
  itemsCount?: number
  total?: string
  onClick?: () => void
}

export function TableDrawing({ number, occupied, itemsCount = 0, total, onClick }: TableDrawingProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Mesa ${number}${occupied ? " (ocupada)" : " (libre)"}`}
      className={cn(
        "group relative flex aspect-square w-full flex-col items-center justify-center rounded-2xl border-2 p-3 transition-all active:translate-y-px",
        occupied
          ? "border-primary/40 bg-primary/10 hover:bg-primary/15"
          : "border-border bg-card hover:border-primary/40 hover:bg-muted",
      )}
    >
      <span
        className={cn(
          "absolute right-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
          occupied ? "bg-primary text-primary-foreground" : "bg-success/15 text-success",
        )}
      >
        {occupied ? "Ocupada" : "Libre"}
      </span>

      <svg viewBox="0 0 100 100" className="h-full w-full max-h-28" role="img" aria-hidden="true">
        {/* Sillas */}
        {[
          { x: 38, y: 6, w: 24, h: 14, r: 5 }, // arriba
          { x: 38, y: 80, w: 24, h: 14, r: 5 }, // abajo
          { x: 6, y: 38, w: 14, h: 24, r: 5 }, // izquierda
          { x: 80, y: 38, w: 14, h: 24, r: 5 }, // derecha
        ].map((c, i) => (
          <rect
            key={i}
            x={c.x}
            y={c.y}
            width={c.w}
            height={c.h}
            rx={c.r}
            className={occupied ? "fill-primary/35" : "fill-muted-foreground/25"}
          />
        ))}
        {/* Mesa */}
        <rect
          x={22}
          y={22}
          width={56}
          height={56}
          rx={12}
          className={occupied ? "fill-primary" : "fill-secondary"}
          stroke="currentColor"
          strokeWidth={occupied ? 0 : 1.5}
          strokeOpacity={0.15}
        />
        <text
          x={50}
          y={50}
          textAnchor="middle"
          dominantBaseline="central"
          className={cn(
            "font-display",
            occupied ? "fill-primary-foreground" : "fill-foreground",
          )}
          style={{ fontSize: 30, fontWeight: 800 }}
        >
          {number}
        </text>
      </svg>

      <div className="mt-1 h-4 text-xs font-semibold text-muted-foreground">
        {occupied && (itemsCount > 0 ? `${itemsCount} art. · ${total}` : "Cuenta abierta")}
      </div>
    </button>
  )
}
