import { type ComponentPropsWithoutRef, type ReactNode } from "react"
import { ArrowRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface BentoGridProps extends ComponentPropsWithoutRef<"div"> {
  children: ReactNode
  className?: string
}

interface BentoCardProps extends ComponentPropsWithoutRef<"div"> {
  name: string
  className?: string
  background: ReactNode
  Icon: React.ElementType
  description: string
  href: string
  cta: string
}

const BentoGrid = ({ children, className, ...props }: BentoGridProps) => {
  return (
    <div
      className={cn(
        "grid w-full auto-rows-[19rem] grid-cols-1 gap-4 md:grid-cols-3",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

const BentoCard = ({
  name,
  className,
  background,
  Icon,
  description,
  href,
  cta,
  ...props
}: BentoCardProps) => (
  <div
    className={cn(
      "card-lift group relative col-span-1 flex flex-col justify-between overflow-hidden rounded-xl border border-rule bg-paper",
      className
    )}
    {...props}
  >
    <div className="pointer-events-none">{background}</div>
    <div className="relative z-10 p-6">
      <div className="flex flex-col gap-1.5">
        <Icon
          aria-hidden="true"
          className="h-7 w-7 text-green"
          strokeWidth={1.5}
        />
        <h3 className="mt-2 font-display text-2xl leading-snug text-ink">
          {name}
        </h3>
        <p className="max-w-lg text-sm leading-relaxed text-ink-muted">
          {description}
        </p>
      </div>

      <div className="mt-5 flex w-full flex-row items-center">
        <Button
          variant="link"
          asChild
          size="sm"
          className="h-auto p-0 font-medium text-green hover:text-green-dark"
        >
          <a href={href}>
            {cta}
            <ArrowRight aria-hidden="true" className="ms-1.5 h-4 w-4" strokeWidth={1.6} />
          </a>
        </Button>
      </div>
    </div>
  </div>
)

export { BentoCard, BentoGrid }
