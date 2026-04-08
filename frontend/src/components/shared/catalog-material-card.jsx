import { NavLink } from "react-router-dom";
import { MapPin, Package2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function CatalogMaterialCard({ material }) {
  const authors = (material.authors || []).map((author) =>
    typeof author === "string" ? author : author?.full_name
  );
  const category = typeof material.category === "string" ? material.category : material.category?.name;

  return (
    <Card className="overflow-hidden">
      {material.cover_image ? (
        <div className="h-56 w-full overflow-hidden bg-slate-100">
          <img src={material.cover_image} alt={material.title} className="h-full w-full object-cover" />
        </div>
      ) : null}
      <CardContent className="flex flex-col gap-4 pt-5">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-lg font-semibold leading-tight">{material.title}</h3>
            <Badge variant={material.available_copies > 0 ? "success" : "secondary"}>
              {material.availability_status}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {authors.filter(Boolean).join(", ") || "No author listed"}
          </p>
          <p className="text-sm text-muted-foreground">{category || "Uncategorized"}</p>
        </div>

        <div className="space-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Package2 className="size-4" />
            {material.available_copies}/{material.total_copies} copies available
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="size-4" />
            {(material.shelf_locations || []).join(", ") || "Shelf location pending"}
          </div>
        </div>

        <Button asChild variant="outline">
          <NavLink to={`/catalog/materials/${material.id}`}>View Details</NavLink>
        </Button>
      </CardContent>
    </Card>
  );
}
