import { createContext, useContext } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

const DialogContext = createContext(null);

export function Dialog({ open, onOpenChange, children }) {
  return (
    <DialogContext.Provider value={{ open, onOpenChange }}>
      {children}
    </DialogContext.Provider>
  );
}

export function DialogTrigger({ children, onClick }) {
  const context = useContext(DialogContext);

  return (
    <span
      onClick={(event) => {
        onClick?.(event);
        context?.onOpenChange?.(true);
      }}
    >
      {children}
    </span>
  );
}

export function DialogContent({ className, children }) {
  const context = useContext(DialogContext);

  if (!context?.open) {
    return null;
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
      <div className={cn("surface-card w-full max-w-2xl p-6", className)}>
        {children}
      </div>
      <button
        type="button"
        className="absolute inset-0 -z-10"
        onClick={() => context.onOpenChange?.(false)}
      />
    </div>,
    document.body
  );
}

export function DialogHeader({ className, ...props }) {
  return <div className={cn("mb-6 flex flex-col gap-1", className)} {...props} />;
}

export function DialogTitle({ className, ...props }) {
  return <h3 className={cn("text-lg font-semibold", className)} {...props} />;
}

export function DialogDescription({ className, ...props }) {
  return <p className={cn("text-sm text-muted-foreground", className)} {...props} />;
}

export function DialogFooter({ className, ...props }) {
  return <div className={cn("mt-6 flex justify-end gap-2", className)} {...props} />;
}
