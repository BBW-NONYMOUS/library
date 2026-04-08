import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

export function Drawer({ open, onOpenChange, children }) {
  if (!open) {
    return null;
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40">
      <button
        type="button"
        className="h-full flex-1"
        onClick={() => onOpenChange(false)}
      />
      <div className="h-full w-full max-w-xl overflow-y-auto bg-white shadow-2xl">
        {children}
      </div>
    </div>,
    document.body
  );
}

export function DrawerContent({ className, ...props }) {
  return <div className={cn("min-h-full p-6", className)} {...props} />;
}

export function DrawerHeader({ className, ...props }) {
  return <div className={cn("mb-6 flex flex-col gap-1", className)} {...props} />;
}

export function DrawerTitle({ className, ...props }) {
  return <h3 className={cn("text-lg font-semibold", className)} {...props} />;
}

export function DrawerDescription({ className, ...props }) {
  return <p className={cn("text-sm text-muted-foreground", className)} {...props} />;
}

export function DrawerFooter({ className, ...props }) {
  return <div className={cn("mt-6 flex justify-end gap-2", className)} {...props} />;
}
