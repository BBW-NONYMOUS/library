import { cn } from "@/lib/utils";

export function FormField({ className, ...props }) {
  return <div className={cn("flex flex-col gap-2", className)} {...props} />;
}

export function FormLabel({ className, ...props }) {
  return <label className={cn("text-sm font-medium text-foreground", className)} {...props} />;
}

export function FormMessage({ className, children }) {
  if (!children) {
    return null;
  }

  return <p className={cn("text-xs text-destructive", className)}>{children}</p>;
}
