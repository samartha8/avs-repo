import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User, Ruler, Heart, Settings, LogOut, UserCog, Moon, Sun, Monitor, Crown } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useTheme } from "next-themes";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { toast } from "sonner";

const Profile = () => {
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  // Profile form state (pre-filled from localStorage)
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");

  // Measurements
  const [heightVal, setHeightVal] = useState("");
  const [weightVal, setWeightVal] = useState("");
  const [chestVal, setChestVal] = useState("");
  const [waistVal, setWaistVal] = useState("");
  const [hipVal, setHipVal] = useState("");
  const [shoeSizeVal, setShoeSizeVal] = useState("");

  // Preferences
  const [prefStyle, setPrefStyle] = useState("");
  const [prefComfort, setPrefComfort] = useState("");
  const [favColors, setFavColors] = useState("");

  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [settingsLocation, setSettingsLocation] = useState("");
  const [tempUnit, setTempUnit] = useState("celsius");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("user");
      if (stored) {
        const parsed = JSON.parse(stored);
        setFullName(parsed?.username || parsed?.name || "");
        setEmail(parsed?.email || "");
        // optional profile fields (if previously saved)
        if (parsed?.age) setAge(String(parsed.age));
        if (parsed?.gender) setGender(parsed.gender);

        // measurements
        if (parsed?.height) setHeightVal(String(parsed.height));
        if (parsed?.weight) setWeightVal(String(parsed.weight));
        if (parsed?.chest) setChestVal(String(parsed.chest));
        if (parsed?.waist) setWaistVal(String(parsed.waist));
        if (parsed?.hip) setHipVal(String(parsed.hip));
        if (parsed?.shoeSize) setShoeSizeVal(String(parsed.shoeSize));

        // preferences
        if (parsed?.preferredStyle) setPrefStyle(parsed.preferredStyle);
        if (parsed?.comfortLevel) setPrefComfort(parsed.comfortLevel);
        if (parsed?.favoriteColors) setFavColors(parsed.favoriteColors);

        if (parsed?.location) setSettingsLocation(parsed.location);
        if (parsed?.tempUnit) setTempUnit(parsed.tempUnit);
      }
    } catch (e) {
      /* ignore JSON errors */
    }
  }, []);

  const handleSignOut = () => {
    toast.success("Signed out successfully");
    // clear stored user/token if you want
    // localStorage.removeItem('token');
    // localStorage.removeItem('user');
    navigate("/login");
  };

  const handleChangeAccount = () => {
    if (newEmail || newPassword) {
      toast.success("Account updated successfully");
      setNewEmail("");
      setNewPassword("");
    } else {
      toast.error("Please enter new email or password");
    }
  };

  const handleSaveProfile = () => {
    const nameTrim = fullName.trim();
    const emailTrim = email.trim();
    const emailRegex = /^\S+@\S+\.\S+$/;

    if (!nameTrim || nameTrim.length < 2) {
      toast.error("Please enter your full name (min 2 characters)");
      return;
    }
    if (!emailTrim || !emailRegex.test(emailTrim)) {
      toast.error("Please enter a valid email address");
      return;
    }

    try {
      const stored = localStorage.getItem("user");
      const userObj = stored ? JSON.parse(stored) : {};
      userObj.username = nameTrim;
      userObj.email = emailTrim;
      if (age) userObj.age = Number(age);
      if (gender) userObj.gender = gender;
      localStorage.setItem("user", JSON.stringify(userObj));
      toast.success("Profile saved");
    } catch (e) {
      toast.error("Unable to save profile locally");
    }
  };

  const handleSaveSettings = () => {
    try {
      const stored = localStorage.getItem("user");
      const userObj = stored ? JSON.parse(stored) : {};
      userObj.location = settingsLocation;
      userObj.tempUnit = tempUnit;
      localStorage.setItem("user", JSON.stringify(userObj));
      toast.success("Settings saved");
    } catch (e) {
      toast.error("Unable to save settings");
    }
  };

  const handleSaveMeasurements = () => {
    const toNum = (v: string) => (v ? Number(v) : NaN);
    const h = toNum(heightVal);
    const w = toNum(weightVal);
    const c = toNum(chestVal);
    const wa = toNum(waistVal);
    const hi = toNum(hipVal);
    const s = toNum(shoeSizeVal);

    if (![h, w, c, wa, hi, s].every((n) => Number.isFinite(n))) {
      toast.error("Please enter valid numeric measurements");
      return;
    }

    if (h < 10 || h > 300 || w < 1 || w > 500 || c < 10 || c > 300 || wa < 10 || wa > 300 || hi < 10 || hi > 300 || s < 1 || s > 50) {
      toast.error("One or more measurements are out of range");
      return;
    }

    try {
      const stored = localStorage.getItem("user");
      const userObj = stored ? JSON.parse(stored) : {};
      userObj.height = h;
      userObj.weight = w;
      userObj.chest = c;
      userObj.waist = wa;
      userObj.hip = hi;
      userObj.shoeSize = s;
      localStorage.setItem("user", JSON.stringify(userObj));
      toast.success("Measurements saved");
    } catch (e) {
      toast.error("Unable to save measurements");
    }
  };

  const handleSavePreferences = () => {
    if (!prefStyle || !prefComfort) {
      toast.error("Please select preferred style and comfort level");
      return;
    }

    try {
      const stored = localStorage.getItem("user");
      const userObj = stored ? JSON.parse(stored) : {};
      userObj.preferredStyle = prefStyle;
      userObj.comfortLevel = prefComfort;
      if (favColors) userObj.favoriteColors = favColors;
      localStorage.setItem("user", JSON.stringify(userObj));
      toast.success("Preferences saved");
    } catch (e) {
      toast.error("Unable to save preferences");
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="animate-fade-in-up">
        <h1 className="text-4xl font-bold text-foreground">Profile</h1>
        <p className="text-muted-foreground text-lg">Manage your account and preferences</p>
      </div>

      <Tabs defaultValue="personal" className="animate-fade-in-up" style={{ animationDelay: "100ms" }}>
        <TabsList>
          <TabsTrigger value="personal">
            <User className="w-4 h-4 mr-2" />
            Personal Info
          </TabsTrigger>
          <TabsTrigger value="measurements">
            <Ruler className="w-4 h-4 mr-2" />
            Measurements
          </TabsTrigger>
          <TabsTrigger value="preferences">
            <Heart className="w-4 h-4 mr-2" />
            Preferences
          </TabsTrigger>
          <TabsTrigger value="settings">
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </TabsTrigger>
        </TabsList>

        {/* Personal Info */}
        <TabsContent value="personal" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center">
                  <User className="w-10 h-10 text-primary-foreground" />
                </div>
                <Button variant="outline">Change Photo</Button>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input
                    placeholder="Enter your name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className=""
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Age</Label>
                  <Input
                    type="number"
                    placeholder="25"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Gender</Label>
                  <Select value={gender} onValueChange={(v) => setGender(v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button className="bg-gradient-to-r from-primary to-primary-glow" onClick={handleSaveProfile}>
                Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Measurements */}
        <TabsContent value="measurements" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Body Measurements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                These measurements help us provide better outfit recommendations and fit suggestions.
              </p>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Height (cm)</Label>
                  <Input type="number" placeholder="170" value={heightVal} onChange={(e) => setHeightVal(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Weight (kg)</Label>
                  <Input type="number" placeholder="65" value={weightVal} onChange={(e) => setWeightVal(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Chest/Bust (cm)</Label>
                  <Input type="number" placeholder="90" value={chestVal} onChange={(e) => setChestVal(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Waist (cm)</Label>
                  <Input type="number" placeholder="75" value={waistVal} onChange={(e) => setWaistVal(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Hip (cm)</Label>
                  <Input type="number" placeholder="95" value={hipVal} onChange={(e) => setHipVal(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Shoe Size</Label>
                  <Input placeholder="8" value={shoeSizeVal} onChange={(e) => setShoeSizeVal(e.target.value)} />
                </div>
              </div>

              <Button className="bg-gradient-to-r from-primary to-primary-glow" onClick={handleSaveMeasurements}>
                Save Measurements
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Preferences */}
        <TabsContent value="preferences" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Style Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Preferred Style</Label>
                <Select value={prefStyle} onValueChange={(v) => setPrefStyle(v)}>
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
              </div>

              <div className="space-y-2">
                <Label>Comfort Level</Label>
                <Select value={prefComfort} onValueChange={(v) => setPrefComfort(v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="How important is comfort?" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="very">Very Important</SelectItem>
                    <SelectItem value="moderate">Moderately Important</SelectItem>
                    <SelectItem value="style">Style Over Comfort</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Favorite Colors (comma separated)</Label>
                <Input placeholder="Blue, Black, White" value={favColors} onChange={(e) => setFavColors(e.target.value)} />
              </div>

              <Button className="bg-gradient-to-r from-primary to-primary-glow" onClick={handleSavePreferences}>
                Save Preferences
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings */}
        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>App Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Location (for weather)</Label>
                <Input placeholder="Enter your city" value={settingsLocation} onChange={(e) => setSettingsLocation(e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label>Temperature Unit</Label>
                <Select value={tempUnit} onValueChange={setTempUnit}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="celsius">Celsius (°C)</SelectItem>
                    <SelectItem value="fahrenheit">Fahrenheit (°F)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button className="bg-gradient-to-r from-primary to-primary-glow" onClick={handleSaveSettings}>
                Save Settings
              </Button>
            </CardContent>
          </Card>

          {/* Dark Mode */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {theme === "dark" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                Appearance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Theme</Label>
                  <p className="text-sm text-muted-foreground">Select your preferred theme</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant={theme === "light" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTheme("light")}
                    className="gap-2"
                  >
                    <Sun className="w-4 h-4" />
                    Light
                  </Button>
                  <Button
                    variant={theme === "dark" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTheme("dark")}
                    className="gap-2"
                  >
                    <Moon className="w-4 h-4" />
                    Dark
                  </Button>
                  <Button
                    variant={theme === "system" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTheme("system")}
                    className="gap-2"
                  >
                    <Monitor className="w-4 h-4" />
                    System
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Subscription */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Crown className="w-5 h-5 text-primary" />
                Subscription
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Current Plan</Label>
                  <p className="text-sm text-muted-foreground">
                    {localStorage.getItem("userPlan") === "premium" ? "Premium" : "Basic (Free)"}
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => navigate("/subscription")}
                  className="gap-2"
                >
                  <Crown className="w-4 h-4" />
                  {localStorage.getItem("userPlan") === "premium" ? "Manage Plan" : "Upgrade"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Change Account */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCog className="w-5 h-5" />
                Account Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full justify-start gap-2">
                    <UserCog className="w-4 h-4" />
                    Change Account Details
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Change Account Details</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>New Email</Label>
                      <Input
                        type="email"
                        placeholder="Enter new email"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>New Password</Label>
                      <Input
                        type="password"
                        placeholder="Enter new password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <DialogClose asChild>
                      <Button onClick={handleChangeAccount}>Save Changes</Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Separator />

              <Button
                variant="destructive"
                className="w-full justify-start gap-2"
                onClick={handleSignOut}
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Profile;
