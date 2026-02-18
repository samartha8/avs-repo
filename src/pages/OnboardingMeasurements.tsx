import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const OnboardingMeasurements = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [chest, setChest] = useState("");
  const [waist, setWaist] = useState("");
  const [hip, setHip] = useState("");
  const [shoeSize, setShoeSize] = useState("");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("user");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.height) setHeight(String(parsed.height));
        if (parsed?.weight) setWeight(String(parsed.weight));
        if (parsed?.chest) setChest(String(parsed.chest));
        if (parsed?.waist) setWaist(String(parsed.waist));
        if (parsed?.hip) setHip(String(parsed.hip));
        if (parsed?.shoeSize) setShoeSize(String(parsed.shoeSize));
      }
    } catch (e) {
      /* ignore */
    }
  }, []);

  const [heightError, setHeightError] = useState("");
  const [weightError, setWeightError] = useState("");
  const [chestError, setChestError] = useState("");
  const [waistError, setWaistError] = useState("");
  const [hipError, setHipError] = useState("");
  const [shoeSizeError, setShoeSizeError] = useState("");

  const validateNumber = (value: string, min = 0, max = 1000) => {
    if (!value) return false; // require measurements (no skip)
    const n = Number(value);
    return Number.isFinite(n) && n >= min && n <= max;
  };

  const handleContinue = () => {
    let ok = true;

    if (!validateNumber(height, 10, 300)) { setHeightError("Enter height in cm (10-300)"); ok = false; } else setHeightError("");
    if (!validateNumber(weight, 1, 500)) { setWeightError("Enter weight in kg (1-500)"); ok = false; } else setWeightError("");
    if (!validateNumber(chest, 10, 300)) { setChestError("Enter chest measurement"); ok = false; } else setChestError("");
    if (!validateNumber(waist, 10, 300)) { setWaistError("Enter waist measurement"); ok = false; } else setWaistError("");
    if (!validateNumber(hip, 10, 300)) { setHipError("Enter hip measurement"); ok = false; } else setHipError("");
    if (!validateNumber(shoeSize, 1, 50)) { setShoeSizeError("Enter shoe size"); ok = false; } else setShoeSizeError("");

    if (!ok) return;

    try {
      const stored = localStorage.getItem("user");
      const user = stored ? JSON.parse(stored) : {};
      user.height = Number(height);
      user.weight = Number(weight);
      user.chest = Number(chest);
      user.waist = Number(waist);
      user.hip = Number(hip);
      user.shoeSize = Number(shoeSize);
      localStorage.setItem("user", JSON.stringify(user));
      toast({ title: "Saved", description: "Measurements saved locally." });
    } catch (e) {
      toast({ title: "Error", description: "Unable to save measurements.", variant: "destructive" });
    }

    navigate("/onboarding/preferences");
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-3xl bg-card rounded-lg p-8 space-y-6">
        <div>
          <h2 className="text-2xl font-bold">Body measurements</h2>
          <p className="text-muted-foreground mt-1">These help improve outfit fit and recommendations.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Height (cm)</Label>
            <Input type="number" placeholder="170" value={height} onChange={(e) => { setHeight(e.target.value); if (heightError) setHeightError(""); }} />
            {heightError && <p className="text-sm text-destructive mt-1">{heightError}</p>}
          </div>
          <div className="space-y-2">
            <Label>Weight (kg)</Label>
            <Input type="number" placeholder="65" value={weight} onChange={(e) => { setWeight(e.target.value); if (weightError) setWeightError(""); }} />
            {weightError && <p className="text-sm text-destructive mt-1">{weightError}</p>}
          </div>
          <div className="space-y-2">
            <Label>Chest/Bust (cm)</Label>
            <Input type="number" placeholder="90" value={chest} onChange={(e) => { setChest(e.target.value); if (chestError) setChestError(""); }} />
            {chestError && <p className="text-sm text-destructive mt-1">{chestError}</p>}
          </div>
          <div className="space-y-2">
            <Label>Waist (cm)</Label>
            <Input type="number" placeholder="75" value={waist} onChange={(e) => { setWaist(e.target.value); if (waistError) setWaistError(""); }} />
            {waistError && <p className="text-sm text-destructive mt-1">{waistError}</p>}
          </div>
          <div className="space-y-2">
            <Label>Hip (cm)</Label>
            <Input type="number" placeholder="95" value={hip} onChange={(e) => { setHip(e.target.value); if (hipError) setHipError(""); }} />
            {hipError && <p className="text-sm text-destructive mt-1">{hipError}</p>}
          </div>
          <div className="space-y-2">
            <Label>Shoe Size</Label>
            <Input placeholder="8" value={shoeSize} onChange={(e) => { setShoeSize(e.target.value); if (shoeSizeError) setShoeSizeError(""); }} />
            {shoeSizeError && <p className="text-sm text-destructive mt-1">{shoeSizeError}</p>}
          </div>
        </div>

        <div className="flex items-center justify-between pt-4">
          <Button variant="outline" onClick={() => navigate("/onboarding/profile")}>Back</Button>
          <div className="flex gap-3">
            <Button onClick={handleContinue} disabled={!(validateNumber(height, 10, 300) && validateNumber(weight, 1, 500) && validateNumber(chest, 10, 300) && validateNumber(waist, 10, 300) && validateNumber(hip, 10, 300) && validateNumber(shoeSize, 1, 50))}>Continue</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingMeasurements;
