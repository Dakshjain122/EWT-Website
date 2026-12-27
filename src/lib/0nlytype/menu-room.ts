export function marginaliaUnder(rect: Pick<DOMRect, "left" | "right">, width: number, direction: string) {
  return (direction === "rtl" ? rect.left : width - rect.right) < 220
}
