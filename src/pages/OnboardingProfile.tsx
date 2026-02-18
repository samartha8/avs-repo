import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const OnboardingProfile = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [age, setAge] = useState("");
  const [ageError, setAgeError] = useState("");
  const [gender, setGender] = useState("");
  const [genderError, setGenderError] = useState("");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("user");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.age) setAge(String(parsed.age));
        if (parsed?.gender) setGender(parsed.gender);
      }
    } catch (e) {
      /* ignore */
    }
  }, []);

  const validateFields = () => {
    let ok = true;

    const ageNum = Number(age);
    if (!age || !Number.isFinite(ageNum) || ageNum <= 0 || ageNum > 120) {
      setAgeError("Enter an age between 1 and 120");
      ok = false;
    } else {
      setAgeError("");
    }

    if (!gender || !["male", "female", "other"].includes(gender)) {
      setGenderError("Please select a gender");
      ok = false;
    } else {
      setGenderError("");
    }

    return ok;
  };

  const handleContinue = () => {
    if (!validateFields()) return;

    try {
      const stored = localStorage.getItem("user");
      const user = stored ? JSON.parse(stored) : {};
      user.age = Number(age);
      user.gender = gender;
      localStorage.setItem("user", JSON.stringify(user));
      toast({ title: "Saved", description: "Profile info saved locally." });
    } catch (e) {
      toast({ title: "Error", description: "Unable to save profile info locally.", variant: "destructive" });
    }

    navigate("/onboarding/measurements");
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-card rounded-lg p-8 space-y-6">
        <div>
          <h2 className="text-2xl font-bold">Tell us a bit about you</h2>
          <p className="text-muted-foreground mt-1">Just a few quick details to improve recommendations.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Age</Label>
              <Input
                type="number"
                placeholder="e.g. 25"
                value={age}
                onChange={(e) => { setAge(e.target.value); if (ageError) setAgeError(""); }}
                min={1}
                max={120}
              />
              {ageError && <p className="text-sm text-destructive mt-1">{ageError}</p>}
            </div>

            <div className="space-y-2">
              <Label>Gender</Label>
              <Select value={gender} onValueChange={(v) => { setGender(v); if (genderError) setGenderError(""); }}>
                <SelectTrigger>
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              {genderError && <p className="text-sm text-destructive mt-1">{genderError}</p>}
            </div>
          </div>
        <div className="flex items-center justify-between pt-4">
            <Button variant="outline" onClick={() => navigate("/signup")}>Back</Button>
            <div className="flex gap-3">
              <Button onClick={handleContinue} disabled={!(age && Number(age) > 0 && Number(age) <= 120 && ["male","female","other"].includes(gender))}>Continue</Button>
            </div>
          </div>
      </div>
    </div>
  );
};

export default OnboardingProfile;
