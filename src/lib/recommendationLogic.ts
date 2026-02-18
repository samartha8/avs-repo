import { ClothingItem } from "@/components/ClothingUploadDialog";

export interface Outfit {
    Top: ClothingItem | null;
    Bottom: ClothingItem | null;
    Shoes: ClothingItem | null;
    Outerwear: ClothingItem | null;
    Accessories: ClothingItem | null;
    [key: string]: ClothingItem | null;
}

// Helper to check if an item is suitable for the weather
const isWeatherAppropriate = (item: ClothingItem, weather: string): boolean => {
    if (!weather || weather === "auto") return true;

    const type = item.garmentType ? item.garmentType.toLowerCase() : "";
    const material = item.material ? item.material.toLowerCase() : "";

    if (weather === "hot") {
        // Avoid heavy materials and long sleeves
        if (material.includes("wool") || material.includes("fleece") || type.includes("coat") || type.includes("hoodie") || type.includes("sweater")) {
            return false;
        }
    } else if (weather === "cold") {
        // Prefer warmer items, avoid very light ones
        if (type.includes("shorts") || type.includes("skirt") || type.includes("tank") || type.includes("sandal")) {
            return false;
        }
    }
    return true;
};

// Helper to check if an item is suitable for the occasion
const isOccasionAppropriate = (item: ClothingItem, occasion: string): boolean => {
    if (!occasion || occasion === "casual") return true;

    const type = item.garmentType ? item.garmentType.toLowerCase() : "";
    const category = item.category ? item.category.toLowerCase() : "";

    // Simple keyword matching for demo purposes
    if (occasion === "formal") {
        const formalTypes = ["shirt", "blazer", "trousers", "slacks", "suit", "dress", "skirt", "heels", "loafers", "boots"];
        const isFormal = formalTypes.some(t => type.includes(t));
        if (!isFormal && (type.includes("t-shirt") || type.includes("hoodie") || type.includes("shorts") || type.includes("sneakers") || type.includes("joggers"))) {
            return false;
        }
    } else if (occasion === "sports") {
        const sportTypes = ["joggers", "leggings", "athletic", "shorts", "tank", "sneakers", "t-shirt"];
        const isSporty = sportTypes.some(t => type.includes(t));
        // Exclude formal stuff
        if (type.includes("blazer") || type.includes("heels") || type.includes("dress") || type.includes("jeans")) {
            return false;
        }
        if (!isSporty) return false;
    } else if (occasion === "party") {
        // Avoid super casual home wear
        if (type.includes("joggers") || type.includes("athletic") || type.includes("sweatpants")) {
            return false;
        }
    }

    return true;
};

export const getRecommendedOutfit = (
    wardrobe: ClothingItem[],
    occasion: string,
    weather: string
): Outfit => {
    const outfit: Outfit = {
        Top: null,
        Bottom: null,
        Shoes: null,
        Outerwear: null,
        Accessories: null,
    };

    // 1. Filter items based on criteria
    // We need to group them first to ensure we pick one from each category
    const suitableItems = wardrobe.filter(item =>
        isWeatherAppropriate(item, weather) && isOccasionAppropriate(item, occasion)
    );

    // Helper to get random item from list
    const pickRandom = (items: ClothingItem[]) => items.length > 0 ? items[Math.floor(Math.random() * items.length)] : null;

    // 2. Select items for each slot

    // TOPS
    const tops = suitableItems.filter(i => i.category === "Tops");
    outfit.Top = pickRandom(tops);

    // BOTTOMS
    const bottoms = suitableItems.filter(i => i.category === "Bottoms");
    outfit.Bottom = pickRandom(bottoms);

    // SHOES
    const shoes = suitableItems.filter(i => i.category === "Shoes");
    outfit.Shoes = pickRandom(shoes);

    // OUTERWEAR (Required if cold, optional otherwise)
    const outerwear = suitableItems.filter(i => i.category === "Outerwear");
    if (weather === "cold") {
        outfit.Outerwear = pickRandom(outerwear);
    } else {
        // 30% chance of outerwear if not hot
        if (weather !== "hot" && Math.random() > 0.7) {
            outfit.Outerwear = pickRandom(outerwear);
        }
    }

    // ACCESSORIES
    const accessories = suitableItems.filter(i => i.category === "Accessories");
    outfit.Accessories = pickRandom(accessories);

    // DRESS LOGIC: If we have a suitable dress, it can replace Top + Bottom
    const dresses = suitableItems.filter(i => i.category === "Dresses");
    if (dresses.length > 0) {
        // If we are missing top OR bottom, OR just random chance (30%), use dress
        if (!outfit.Top || !outfit.Bottom || Math.random() < 0.3) {
            const dress = pickRandom(dresses);
            if (dress) {
                outfit.Top = dress; // We'll put dress in Top slot for now, handled in UI
                outfit.Bottom = null; // Clear bottom
                // Add a flag or property to indicate it's a dress? 
                // The UI will see outfit.Top.category === "Dresses"
            }
        }
    }

    return outfit;
};
