import { Children, cloneElement, isValidElement } from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary px-4 py-2 text-primary-foreground shadow-sm hover:brightness-110",
        secondary: "bg-secondary px-4 py-2 text-secondary-foreground hover:bg-accent",
        outline: "border border-border bg-card px-4 py-2 text-foreground hover:bg-muted",
        ghost: "px-4 py-2 text-muted-foreground hover:bg-muted hover:text-foreground",
        destructive: "bg-destructive px-4 py-2 text-destructive-foreground hover:brightness-110",
      },
      size: {
        default: "h-10",
        sm: "h-9 px-3 text-xs",
        lg: "h-11 px-5",
        icon: "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export function Button({ className, variant, size, asChild = false, ...props }) {
  if (asChild && isValidElement(props.children)) {
    const child = Children.only(props.children);

    return cloneElement(child, {
      ...props,
      className: cn(buttonVariants({ variant, size }), child.props.className, className),
    });
  }

  return (
    <button
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
