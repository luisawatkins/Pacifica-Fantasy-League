import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-mono font-medium tracking-wider border transition-colors",
  {
    variants: {
      variant: {
        default: "border-white/10 bg-white/5 text-stardust",
        live: "border-good/40 bg-good/10 text-good",
        error: "border-bad/40 bg-bad/10 text-bad",
        warning: "border-amber-500/40 bg-amber-500/10 text-amber-400",
        accent: "border-btc/40 bg-btc/10 text-btc",
        long: "border-good/30 bg-good/10 text-good",
        short: "border-bad/30 bg-bad/10 text-bad",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

type BadgeProps = React.HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof badgeVariants>;

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, className }))} {...props} />
  );
}

export { Badge, badgeVariants };
