import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wand2, CloudSun, Calendar, MapPin, RefreshCw, Star, Send, Lock } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { ClothingItem } from "@/components/ClothingUploadDialog";
import { DEFAULT_WARDROBE_ITEMS } from "@/data/wardrobeItems";
import OutfitRecommendation from "@/components/OutfitRecommendation";
import { getRecommendedOutfit, Outfit } from "@/lib/recommendationLogic";

const BASIC_OUTFIT_LIMIT = 20;

const GetStyled = () => {
  const [rating, setRating] = useState<number[]>([5]);
  const [comment, setComment] = useState("");
  const [outfitCount, setOutfitCount] = useState(0);
  const [userPlan, setUserPlan] = useState<string>("basic");
  const [occasion, setOccasion] = useState<string>("");
  const [weather, setWeather] = useState<string>("auto");
  const [items, setItems] = useState<ClothingItem[]>([]);
  const [generatedOutfit, setGeneratedOutfit] = useState<Outfit | null>(null);
  const [generatedConfig, setGeneratedConfig] = useState<{ occasion: string; weather: string } | null>(null);
  const [generatedStyleId, setGeneratedStyleId] = useState<string | null>(null);
  const [weatherData, setWeatherData] = useState<{
    temp: number;
    humidity: number;
    windSpeed: number;
    description: string;
    icon: string;
    timestamp?: number;
  } | null>(() => {
    try {
      const cached = localStorage.getItem("lastWeatherDataDetailed");
      if (cached && cached !== "undefined") {
        const parsed = JSON.parse(cached);
        // Show cached if less than 30 mins old
        if (parsed && parsed.timestamp && Date.now() - parsed.timestamp < 1800000) {
          return parsed;
        }
      }
    } catch (e) { }
    return null;
  });

  const [tempUnit, setTempUnit] = useState("celsius");

  const formatTemp = (celsius: number) => {
    if (tempUnit === "fahrenheit") {
      return `${Math.round((celsius * 9 / 5) + 32)}°F`;
    }
    return `${Math.round(celsius)}°C`;
  };

  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchWeather = async (lat?: number, lon?: number, city?: string) => {
      try {
        const token = localStorage.getItem("token");
        const query = city ? `city=${encodeURIComponent(city)}` : `lat=${lat}&lon=${lon}`;
        const response = await fetch(`http://localhost:3000/api/weather/current?${query}`, {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          const weatherWithTimestamp = { ...data, timestamp: Date.now() };
          setWeatherData(weatherWithTimestamp);
          localStorage.setItem("lastWeatherDataDetailed", JSON.stringify(weatherWithTimestamp));
        }
      } catch (error) {
        console.error("Error fetching weather:", error);
      }
    };

    // Check for saved location first
    const stored = localStorage.getItem("user");
    let userLocation = "";
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        userLocation = parsed?.location || "";
      } catch (e) { }
    }

    if (userLocation) {
      fetchWeather(undefined, undefined, userLocation);
    } else if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          fetchWeather(position.coords.latitude, position.coords.longitude);
        },
        (error) => {
          console.error("Geolocation error:", error);
          // Fallback to a default location (e.g., Kathmandu)
          fetchWeather(27.7172, 85.3240);
        },
        { timeout: 5000 }
      );
    } else {
      // Fallback
      fetchWeather(27.7172, 85.3240);
    }

    // Load temp unit
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed?.tempUnit) setTempUnit(parsed.tempUnit);
      } catch (e) { }
    }
  }, []);

  useEffect(() => {
    const plan = localStorage.getItem("userPlan") || "basic";
    setUserPlan(plan);
    const savedCount = parseInt(localStorage.getItem("outfitCount") || "0", 10);
    setOutfitCount(savedCount);

    // Fetch actual wardrobe items
    const fetchItems = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch("http://localhost:3000/api/clothing", {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          const mappedItems = data.map((item: any) => ({
            ...item,
            id: item._id,
            imageUrl: item.imageUrl.startsWith('/') ? `http://localhost:3000${item.imageUrl}` : item.imageUrl
          }));
          setItems(mappedItems);
        }
      } catch (error) {
        console.error("Error fetching wardrobe:", error);
      }
    };

    fetchItems();
  }, []);

  const isBasicPlan = userPlan === "basic";
  const hasReachedLimit = isBasicPlan && outfitCount >= BASIC_OUTFIT_LIMIT;

  const handleGenerateOutfit = () => {
    if (hasReachedLimit) return;

    if (items.length === 0) {
      toast({
        title: "Wardrobe empty",
        description: "Please add some clothes to your wardrobe first.",
        variant: "destructive"
      });
      return;
    }

    const outfit = getRecommendedOutfit(items, occasion, weather);
    setGeneratedOutfit(outfit);
    setGeneratedConfig({ occasion, weather });

    // Prepare payload for saving
    const outfitPayload = {
      items: {
        Top: outfit.Top?.id,
        Bottom: outfit.Bottom?.id,
        Shoes: outfit.Shoes?.id,
        Outerwear: outfit.Outerwear?.id,
        Accessories: outfit.Accessories?.id,
      },
      occasion,
      weather,
      temperature: weatherData?.temp,
      humidity: weatherData?.humidity,
      windSpeed: weatherData?.windSpeed,
      weatherDescription: weatherData?.description
    };

    // Save to database
    try {
      const token = localStorage.getItem("token");
      fetch("http://localhost:3000/api/get-style", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(outfitPayload)
      }).then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          setGeneratedStyleId(data._id);
        } else {
          console.error("Failed to save outfit");
          toast({
            title: "Warning",
            description: "Outfit generated but failed to save to history.",
            variant: "destructive"
          });
        }
      });
    } catch (error) {
      console.error("Error saving outfit:", error);
    }

    const newCount = outfitCount + 1;
    setOutfitCount(newCount);
    localStorage.setItem("outfitCount", newCount.toString());
    toast({
      title: "Outfit Generated!",
      description: `You have ${isBasicPlan ? `${BASIC_OUTFIT_LIMIT - newCount} recommendations remaining` : "unlimited recommendations"}.`,
    });
  };

  const handleRefreshOutfit = () => {
    if (hasReachedLimit) return;
    handleGenerateOutfit();
  };

  const handleSubmitFeedback = async () => {
    if (comment.trim() === "") {
      toast({
        title: "Please add a comment",
        description: "Share your thoughts about the outfit recommendation.",
        variant: "destructive",
      });
      return;
    }

    if (!generatedStyleId) {
      toast({
        title: "Error",
        description: "Could not identify the outfit to rate. Please try generating a new one.",
        variant: "destructive",
      });
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:3000/api/get-style/${generatedStyleId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          rating: rating[0],
          feedback: comment
        })
      });

      if (response.ok) {
        toast({
          title: "Feedback submitted!",
          description: `You rated this outfit ${rating[0]}/10. Thank you for your feedback!`,
        });
        setRating([5]);
        setComment("");
        setGeneratedStyleId(null);
      } else {
        throw new Error("Failed to save feedback");
      }
    } catch (error) {
      console.error("Error submitting feedback:", error);
      toast({
        title: "Error",
        description: "Failed to submit feedback. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getOccasionLabel = (val: string) =>
    val ? val.charAt(0).toUpperCase() + val.slice(1) : "";

  const getWeatherLabel = (val: string) =>
    val === "auto"
      ? "Auto (Based on location)"
      : val.charAt(0).toUpperCase() + val.slice(1) + " Weather";

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="animate-fade-in-up">
        <h1 className="text-4xl font-bold text-foreground">Get Styled</h1>
        <p className="text-muted-foreground text-lg">
          AI-powered outfit recommendations just for you
          {isBasicPlan && ` (${outfitCount}/${BASIC_OUTFIT_LIMIT} used)`}
        </p>
      </div>

      {/* Subscription Limit Banner */}
      {hasReachedLimit && (
        <Card className="border-primary/50 bg-primary/5 animate-fade-in-up">
          <CardContent className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <Lock className="w-5 h-5 text-primary" />
              <div>
                <p className="font-medium text-foreground">Outfit recommendation limit reached</p>
                <p className="text-sm text-muted-foreground">
                  You've used all 4 outfit recommendations on the Basic plan. Subscribe to Premium for unlimited recommendations.
                </p>
              </div>
            </div>
            <Button onClick={() => navigate("/subscription")} className="bg-gradient-to-r from-primary to-primary-glow">
              Upgrade
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Preferences */}
      <Card className="animate-fade-in-up" style={{ animationDelay: "100ms" }}>
        <CardHeader>
          <CardTitle>Customize Your Recommendations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-primary" />
                <span>Occasion</span>
              </label>
              <Select disabled={hasReachedLimit} value={occasion} onValueChange={setOccasion}>
                <SelectTrigger>
                  <SelectValue placeholder="Select occasion" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="casual">Casual</SelectItem>
                  <SelectItem value="work">Work</SelectItem>
                  <SelectItem value="formal">Formal</SelectItem>
                  <SelectItem value="party">Party</SelectItem>
                  <SelectItem value="sports">Sports/Gym</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground flex items-center space-x-2">
                <CloudSun className="w-4 h-4 text-accent" />
                <span>Weather Consideration</span>
              </label>
              <Select value={weather} onValueChange={setWeather} disabled={hasReachedLimit}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">Auto (Based on location)</SelectItem>
                  <SelectItem value="hot">Hot Weather</SelectItem>
                  <SelectItem value="warm">Warm Weather</SelectItem>
                  <SelectItem value="cool">Cool Weather</SelectItem>
                  <SelectItem value="cold">Cold Weather</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            className="w-full bg-gradient-to-r from-primary to-primary-glow"
            onClick={handleGenerateOutfit}
            disabled={hasReachedLimit}
          >
            <Wand2 className="w-4 h-4 mr-2" />
            Generate Outfit
          </Button>
        </CardContent>
      </Card>

      {/* Current Conditions */}
      <Card className="animate-fade-in-up" style={{ animationDelay: "200ms" }}>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MapPin className="w-5 h-5 text-accent" />
            <span>Current Conditions</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {weatherData ? (
                <>
                  <img src={`https://openweathermap.org/img/wn/${weatherData.icon}@2x.png`} alt="Weather icon" className="w-16 h-16" />
                  <div>
                    <div className="text-3xl font-bold text-foreground">{formatTemp(weatherData.temp)}</div>
                    <p className="text-muted-foreground capitalize">{weatherData.description}</p>
                  </div>
                </>
              ) : (
                <div className="flex items-center space-x-4 animate-pulse">
                  <CloudSun className="w-12 h-12 text-accent opacity-50" />
                  <div>
                    <div className="text-3xl font-bold text-muted-foreground">--°C</div>
                    <p className="text-muted-foreground">Loading conditions...</p>
                  </div>
                </div>
              )}
            </div>
            <div className="text-right text-sm text-muted-foreground">
              <p>Humidity: {weatherData ? `${weatherData.humidity}%` : "--%"}</p>
              <p>Wind: {weatherData ? `${Math.round(weatherData.windSpeed)} km/h` : "-- km/h"}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card className="animate-fade-in-up" style={{ animationDelay: "300ms" }}>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Today's Recommendations</CardTitle>
          {generatedOutfit && (
            <Button variant="ghost" size="icon" onClick={handleRefreshOutfit} disabled={hasReachedLimit}>
              <RefreshCw className="w-4 h-4" />
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {generatedOutfit && generatedConfig ? (
            <OutfitRecommendation
              outfit={generatedOutfit}
              occasion={getOccasionLabel(generatedConfig.occasion)}
              weather={getWeatherLabel(generatedConfig.weather)}
            />
          ) : (
            <div className="text-center py-12 space-y-4">
              <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto">
                <Wand2 className="w-10 h-10 text-muted-foreground" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-foreground">No recommendations yet</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Add items to your wardrobe first, then click "Generate Outfit" to get AI-powered styling suggestions.
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Feedback Module - only after outfit generated */}
      {generatedOutfit && (
        <Card className="animate-fade-in-up" style={{ animationDelay: "400ms" }}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Star className="w-5 h-5 text-primary" />
              <span>Rate This Outfit</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-foreground">Your Rating</label>
                <span className="text-2xl font-bold text-primary">{rating[0]}/10</span>
              </div>
              <div className="flex items-center space-x-4">
                <span className="text-sm text-muted-foreground">1</span>
                <Slider
                  value={rating}
                  onValueChange={setRating}
                  min={1}
                  max={10}
                  step={1}
                  className="flex-1"
                />
                <span className="text-sm text-muted-foreground">10</span>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground px-2">
                <span>Not for me</span>
                <span>Love it!</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Share your thoughts</label>
              <Textarea
                placeholder="What did you like or dislike about this outfit? Any suggestions for improvement?"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="min-h-[100px] resize-none"
              />
            </div>

            <Button
              onClick={handleSubmitFeedback}
              className="w-full bg-gradient-to-r from-primary to-primary-glow"
            >
              <Send className="w-4 h-4 mr-2" />
              Submit Feedback
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default GetStyled;
