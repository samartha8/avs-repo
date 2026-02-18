import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const OnboardingPreferences = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [style, setStyle] = useState("");
  const [comfort, setComfort] = useState("");
  const [colors, setColors] = useState("");
  const [location, setLocation] = useState("");

  const [styleError, setStyleError] = useState("");
  const [comfortError, setComfortError] = useState("");
  const [locationError, setLocationError] = useState("");
  const [colorsError, setColorsError] = useState("");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("user");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.preferredStyle) setStyle(parsed.preferredStyle);
        if (parsed?.comfortLevel) setComfort(parsed.comfortLevel);
        if (parsed?.favoriteColors) setColors(parsed.favoriteColors);
        if (parsed?.location) setLocation(parsed.location);
      }
    } catch (e) {
      /* ignore */
    }
  }, []);

  const validateFields = () => {
    let ok = true;
    if (!style) { setStyleError("Please select a style"); ok = false; } else setStyleError("");
    if (!comfort) { setComfortError("Please select comfort level"); ok = false; } else setComfortError("");
    if (!location || location.trim().length < 2) { setLocationError("Please enter your city"); ok = false; } else setLocationError("");
    if (colors && colors.trim().length === 0) { setColorsError("Enter favorite colors or leave blank"); ok = false; } else setColorsError("");
    return ok;
  };

  const handleFinish = () => {
    if (!validateFields()) return;

    try {
      const stored = localStorage.getItem("user");
      const user = stored ? JSON.parse(stored) : {};
      if (style) user.preferredStyle = style;
      if (comfort) user.comfortLevel = comfort;
      if (colors) user.favoriteColors = colors;
      user.location = location;
      localStorage.setItem("user", JSON.stringify(user));
      toast({ title: "Saved", description: "Preferences saved locally." });
    } catch (e) {
      toast({ title: "Error", description: "Unable to save preferences.", variant: "destructive" });
    }

    navigate("/subscription");
  };

  const isValid = Boolean(style && comfort && location && location.trim().length >= 2);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-card rounded-lg p-8 space-y-6">
        <div>
          <h2 className="text-2xl font-bold">Your style preferences</h2>
          <p className="text-muted-foreground mt-1">Tell us what you like so we can personalize recommendations.</p>
        </div>

        <div className="space-y-4">
          <div>
            <Label>Preferred style</Label>
            <Select value={style} onValueChange={(v) => { setStyle(v); if (styleError) setStyleError(""); }}>
              <SelectTrigger>
                <SelectValue placeholder="Select your style" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="casual">Casual</SelectItem>
                <SelectItem value="formal">Formal</SelectItem>
                <SelectItem value="streetwear">Streetwear</SelectItem>
                <SelectItem value="minimalist">Minimalist</SelectItem>
                <SelectItem value="bohemian">Bohemian</SelectItem>
                <SelectItem value="classic">Classic</SelectItem>
              </SelectContent>
            </Select>
            {styleError && <p className="text-sm text-destructive mt-1">{styleError}</p>}
          </div>

          <div>
            <Label>Comfort level</Label>
            <Select value={comfort} onValueChange={(v) => { setComfort(v); if (comfortError) setComfortError(""); }}>
              <SelectTrigger>
                <SelectValue placeholder="How important is comfort?" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="very">Very Important</SelectItem>
                <SelectItem value="moderate">Moderately Important</SelectItem>
                <SelectItem value="style">Style Over Comfort</SelectItem>
              </SelectContent>
            </Select>
            {comfortError && <p className="text-sm text-destructive mt-1">{comfortError}</p>}
          </div>

          <div>
            <Label>Favorite colors (comma separated)</Label>
            <Input placeholder="Blue, Black, White" value={colors} onChange={(e) => { setColors(e.target.value); if (colorsError) setColorsError(""); }} />
            {colorsError && <p className="text-sm text-destructive mt-1">{colorsError}</p>}
          </div>

          <div>
            <Label>Location (city)</Label>
            <Input placeholder="e.g. New York" value={location} onChange={(e) => { setLocation(e.target.value); if (locationError) setLocationError(""); }} />
            {locationError && <p className="text-sm text-destructive mt-1">{locationError}</p>}
          </div>
        </div>

        <div className="flex items-center justify-between pt-4">
          <Button variant="outline" onClick={() => navigate("/onboarding/measurements")}>Back</Button>
          <div className="flex gap-3">
            <Button onClick={handleFinish} disabled={!isValid}>Finish</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingPreferences;
