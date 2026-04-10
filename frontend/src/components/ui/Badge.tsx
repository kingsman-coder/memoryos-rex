import { HTMLAttributes, forwardRef } from "react";

type BadgeVariant = "primary" | "secondary" | "success" | "warning";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantClasses: Record<BadgeVariant, string> = {
  primary: "glass-card text-primary",
  secondary: "glass-card text-secondary",
  success: "glass-card text-green-400",
  warning: "glass-card text-tertiary",
};

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ variant = "primary", className = "", children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase font-[family-name:var(--font-headline)] ${variantClasses[variant]} ${className}`}
        {...props}
      >
        {children}
      </span>
    );
  }
);

Badge.displayName = "Badge";

export default Badge;
