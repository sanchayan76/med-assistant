import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-none font-display italic uppercase tracking-[0.14em] text-xs font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#1A1A14] disabled:pointer-events-none disabled:opacity-40",
  {
    variants: {
      variant: {
        default:
          "border border-[#1A1A14]/60 bg-transparent text-[#1A1A14] hover:bg-[#1A1A14] hover:border-[#1A1A14] hover:text-[#E4E0C8]",
        destructive:
          "border border-[#1A1A14]/60 bg-[#1A1A14] text-[#E4E0C8] hover:bg-transparent hover:text-[#1A1A14]",
        outline:
          "border border-[#1A1A14]/60 bg-transparent text-[#1A1A14] hover:bg-[#1A1A14] hover:border-[#1A1A14] hover:text-[#E4E0C8]",
        secondary:
          "border border-[#1A1A14]/60 bg-[#D4D0B8] text-[#1A1A14] hover:bg-[#1A1A14] hover:text-[#E4E0C8]",
        ghost:
          "bg-transparent text-[#1A1A14] hover:text-[#938B66] hover:underline underline-offset-4",
        link: "text-[#1A1A14] underline underline-offset-4 hover:text-[#938B66]",
      },
      size: {
        default: "h-10 px-6 py-2.5",
        sm: "h-9 px-4 py-2",
        lg: "h-12 px-8 py-3",
        icon: "h-10 w-10 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
