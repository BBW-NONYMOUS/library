import { createContext, useContext, useMemo } from "react";
import { cn } from "@/lib/utils";

const TabsContext = createContext(null);

export function Tabs({ value, onValueChange, children, className }) {
  const context = useMemo(() => ({ value, onValueChange }), [value, onValueChange]);

  return (
    <TabsContext.Provider value={context}>
      <div className={cn("flex flex-col gap-4", className)}>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({ className, ...props }) {
  return <div className={cn("inline-flex rounded-[var(--radius-md)] bg-muted p-1", className)} {...props} />;
}

export function TabsTrigger({ value, className, children }) {
  const context = useContext(TabsContext);
  const active = context?.value === value;

  return (
    <button
      type="button"
      className={cn(
        "rounded-[calc(var(--radius-md)-0.2rem)] px-3 py-2 text-sm font-medium transition",
        active ? "bg-white text-foreground shadow-sm" : "text-muted-foreground",
        className
      )}
      onClick={() => context?.onValueChange?.(value)}
    >
      {children}
    </button>
  );
}

export function TabsContent({ value, className, children }) {
  const context = useContext(TabsContext);

  if (context?.value !== value) {
    return null;
  }

  return <div className={cn("", className)}>{children}</div>;
}
