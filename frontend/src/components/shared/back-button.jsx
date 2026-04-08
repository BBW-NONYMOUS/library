import { useNavigate } from "react-router-dom";
import { ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Reusable BackButton component
 * @param {Object} props
 * @param {string} [props.to] - Specific route to navigate to (defaults to "/" root)
 * @param {string} [props.label] - Button label (defaults to "Back to Home")
 * @param {"default" | "ghost" | "outline" | "link"} [props.variant] - Button variant
 * @param {"default" | "sm" | "lg" | "icon"} [props.size] - Button size
 * @param {boolean} [props.showHomeIcon] - Show home icon instead of arrow
 * @param {string} [props.className] - Additional CSS classes
 */
export function BackButton({
  to = "/",
  label = "Back to Home",
  variant = "ghost",
  size = "sm",
  showHomeIcon = false,
  className = "",
}) {
  const navigate = useNavigate();

  const handleClick = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(to);
    }
  };

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      onClick={handleClick}
      className={`group gap-2 text-muted-foreground hover:text-foreground transition-all duration-200 ${className}`}
    >
      {showHomeIcon ? (
        <Home className="size-4 transition-transform group-hover:scale-110" />
      ) : (
        <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
      )}
      <span>{label}</span>
    </Button>
  );
}

/**
 * Compact back button for tight spaces
 */
export function BackButtonIcon({
  to = "/",
  tooltip = "Back to Home",
  className = "",
}) {
  const navigate = useNavigate();

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={() => navigate(to)}
      title={tooltip}
      className={`group rounded-full hover:bg-primary/10 ${className}`}
    >
      <ArrowLeft className="size-5 transition-transform group-hover:-translate-x-0.5" />
    </Button>
  );
}
