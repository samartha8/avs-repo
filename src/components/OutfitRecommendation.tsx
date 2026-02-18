import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClothingItem } from "@/components/ClothingUploadDialog";
import ClothingItemDialog from "@/components/ClothingItemDialog";
import { Calendar, CloudSun, MapPin, AlertCircle } from "lucide-react";
import { Outfit } from "@/lib/recommendationLogic";

interface OutfitRecommendationProps {
  outfit: Outfit;
  occasion: string;
  weather: string;
}

const CATEGORY_ORDER = ["Top", "Bottom", "Shoes", "Outerwear", "Accessories"];

const OutfitRecommendation = ({ outfit, occasion, weather }: OutfitRecommendationProps) => {
  const [selectedItem, setSelectedItem] = useState<ClothingItem | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleItemClick = (item: ClothingItem) => {
    setSelectedItem(item);
    setDialogOpen(true);
  };

  return (
    <>
      {/* Context Info */}
      <div className="flex flex-wrap gap-3 mb-6">
        {occasion && (
          <Badge variant="secondary" className="flex items-center gap-1.5 px-3 py-1.5 text-sm">
            <Calendar className="w-3.5 h-3.5" />
            {occasion}
          </Badge>
        )}
        <Badge variant="secondary" className="flex items-center gap-1.5 px-3 py-1.5 text-sm">
          <CloudSun className="w-3.5 h-3.5" />
          {weather || "Auto"}
        </Badge>
        <Badge variant="outline" className="flex items-center gap-1.5 px-3 py-1.5 text-sm">
          <MapPin className="w-3.5 h-3.5" />
          22°C · Partly Cloudy
        </Badge>
      </div>

      {/* Outfit Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {CATEGORY_ORDER.map((slot) => {
          const item = outfit[slot];

          return (
            <div
              key={slot}
              onClick={() => item && handleItemClick(item)}
              className={`group relative rounded-lg border overflow-hidden transition-all ${item
                  ? "bg-card hover:shadow-lg cursor-pointer border-border"
                  : "bg-muted/30 border-dashed border-muted-foreground/25"
                }`}
            >
              <div className="aspect-square bg-muted relative flex items-center justify-center">
                {item ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-muted-foreground p-4 text-center">
                    <AlertCircle className="w-8 h-8 mb-2 opacity-50" />
                    <span className="text-xs font-medium">Item not uploaded</span>
                  </div>
                )}
              </div>

              <div className="p-2.5 space-y-1 bg-card/50 backdrop-blur-sm absolute bottom-0 w-full border-t">
                <p className="font-medium text-sm text-foreground truncate">
                  {item ? item.name : slot}
                </p>
                <Badge variant={item ? "outline" : "secondary"} className="text-[10px] h-5 px-1.5">
                  {item ? item.category : "Missing"}
                </Badge>
              </div>
            </div>
          );
        })}
      </div>

      <ClothingItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        item={selectedItem}
      />
    </>
  );
};

export default OutfitRecommendation;
