import { forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

const buttonVariants = cva(
  [
    "inline-flex items-center justify-center font-body font-semibold",
    "transition-all duration-300 cursor-pointer",
    "disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-btc focus-visible:ring-offset-2 focus-visible:ring-offset-void",
  ],
  {
    variants: {
      variant: {
        default: [
          "bg-gradient-to-r from-burnt to-btc text-white uppercase tracking-wider",
          "shadow-[0_0_20px_-5px_rgba(234,88,12,0.5)]",
          "hover:scale-105 hover:shadow-[0_0_30px_-5px_rgba(247,147,26,0.6)]",
        ],
        outline: [
          "border-2 border-white/20 bg-transparent text-white",
          "hover:border-white hover:bg-white/10",
        ],
        ghost: "bg-transparent text-white hover:bg-white/10 hover:text-btc",
      },
      size: {
        default: "h-11 px-6 text-sm rounded-full",
        sm: "h-9 px-4 text-xs rounded-full",
        lg: "h-12 px-8 text-base rounded-full",
        icon: "h-10 w-10 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      {...props}
    />
  )
);
Button.displayName = "Button";

export { Button, buttonVariants };
