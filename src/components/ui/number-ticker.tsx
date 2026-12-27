import { useEffect, useRef, type ComponentPropsWithoutRef } from "react"
import { useInView, useMotionValue, useReducedMotion, useSpring } from "motion/react"

import { cn } from "@/lib/utils"

interface NumberTickerProps extends ComponentPropsWithoutRef<"span"> {
  value: number
  startValue?: number
  direction?: "up" | "down"
  delay?: number
  decimalPlaces?: number
  locale?: string
  prefix?: string
}

function formatNumber(value: number, decimalPlaces: number, locale: string, prefix: string) {
  const formatted = Intl.NumberFormat(locale, {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  }).format(Number(value.toFixed(decimalPlaces)))
  return `${prefix}${formatted}`
}

export function NumberTicker({
  value,
  startValue = 0,
  direction = "up",
  delay = 0,
  className,
  decimalPlaces = 0,
  locale = "en-IN",
  prefix = "",
  ...props
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const prefersReduced = useReducedMotion()
  const initialValue = prefersReduced || direction === "down" ? value : startValue
  const motionValue = useMotionValue(initialValue)
  const springValue = useSpring(motionValue, {
    damping: 50,
    stiffness: 120,
  })
  const isInView = useInView(ref, { once: true, margin: "0px" })

  useEffect(() => {
    if (prefersReduced) {
      motionValue.set(value)
      return
    }
    let timer: ReturnType<typeof setTimeout> | null = null
    if (isInView) {
      timer = setTimeout(() => {
        motionValue.set(direction === "down" ? startValue : value)
      }, delay * 1000)
    }
    return () => {
      if (timer !== null) clearTimeout(timer)
    }
  }, [motionValue, isInView, delay, value, direction, startValue, prefersReduced])

  useEffect(
    () =>
      springValue.on("change", (latest) => {
        if (ref.current) {
          ref.current.textContent = formatNumber(latest, decimalPlaces, locale, prefix)
        }
      }),
    [springValue, decimalPlaces, locale, prefix]
  )

  return (
    <span
      ref={ref}
      className={cn("inline-block tabular-nums text-ink", className)}
      {...props}
    >
      {formatNumber(prefersReduced ? value : initialValue, decimalPlaces, locale, prefix)}
    </span>
  )
}
