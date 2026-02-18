import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shirt, Wand2, TrendingUp, CloudSun } from "lucide-react";
import { Link } from "react-router-dom";

const Dashboard = () => {
  const [username, setUsername] = useState<string | null>(null);
  const [totalItems, setTotalItems] = useState(0);
  const [outfitsCreated, setOutfitsCreated] = useState(0);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [tempUnit, setTempUnit] = useState("celsius");
  const [weatherData, setWeatherData] = useState<{
    temp: number;
    description: string;
    icon: string;
    timestamp?: number;
  } | null>(() => {
    try {
      const cached = localStorage.getItem("lastWeatherData");
      if (cached && cached !== "undefined") {
        const parsed = JSON.parse(cached);
        // Show cached if less than 1 hour old
        if (parsed && parsed.timestamp && Date.now() - parsed.timestamp < 3600000) {
          return parsed;
        }
      }
    } catch (e) { }
    return null;
  });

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
          localStorage.setItem("lastWeatherData", JSON.stringify(weatherWithTimestamp));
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
          fetchWeather(27.7172, 85.3240); // Fallback to Kathmandu
        },
        { timeout: 5000 }
      );
    } else {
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

  const formatTemp = (celsius: number) => {
    if (tempUnit === "fahrenheit") {
      return `${Math.round((celsius * 9 / 5) + 32)}°F`;
    }
    return `${Math.round(celsius)}°C`;
  };

  useEffect(() => {
    try {
      const stored = localStorage.getItem("user");
      if (stored) {
        const parsed = JSON.parse(stored);
        setUsername(parsed?.username || parsed?.name || null);
      }

      const savedOutfitCount = parseInt(localStorage.getItem("outfitCount") || "0", 10);
      setOutfitsCreated(savedOutfitCount);

      const savedFavorites = JSON.parse(localStorage.getItem("favoriteOutfits") || "[]");
      setFavoritesCount(savedFavorites.length);

      // Fetch actual wardrobe items for count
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
            setTotalItems(data.length);
          }
        } catch (error) {
          console.error("Error fetching wardrobe count:", error);
        }
      };

      fetchItems();
    } catch (e) {
      setUsername(null);
    }
  }, []);

  const displayName = username ? username.split(" ")[0] : null;

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="space-y-2 animate-fade-in-up">
        <h1 className="text-4xl font-bold text-foreground">{`Welcome back${displayName ? `, ${displayName}` : ""}!`}</h1>
        <p className="text-muted-foreground text-lg">{displayName ? `${displayName}, your personal AI stylist is ready to help` : "Your personal AI stylist is ready to help"}</p>
      </div>

      {/* Quick Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card className="animate-fade-in-up" style={{ animationDelay: "0ms" }}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{totalItems}</div>
            <p className="text-xs text-muted-foreground mt-1">in your wardrobe</p>
          </CardContent>
        </Card>

        <Card className="animate-fade-in-up" style={{ animationDelay: "100ms" }}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Outfits Created</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{outfitsCreated}</div>
            <p className="text-xs text-muted-foreground mt-1">AI recommendations</p>
          </CardContent>
        </Card>

        <Card className="animate-fade-in-up" style={{ animationDelay: "200ms" }}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Favorites</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{favoritesCount}</div>
            <p className="text-xs text-muted-foreground mt-1">saved outfits</p>
          </CardContent>
        </Card>

        <Card className="animate-fade-in-up" style={{ animationDelay: "300ms" }}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Today's Weather</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              {weatherData ? (
                <>
                  <img src={`https://openweathermap.org/img/wn/${weatherData.icon}@2x.png`} alt="Weather icon" className="w-10 h-10" />
                  <div className="text-3xl font-bold text-foreground">{formatTemp(weatherData.temp)}</div>
                </>
              ) : (
                <div className="flex items-center space-x-2 animate-pulse">
                  <CloudSun className="w-8 h-8 text-accent opacity-50" />
                  <div className="text-3xl font-bold text-muted-foreground">--°C</div>
                </div>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1 capitalize">
              {weatherData ? weatherData.description : "Updating..."}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="animate-fade-in-up" style={{ animationDelay: "400ms" }}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shirt className="w-5 h-5 text-primary" />
              <span>Build Your Wardrobe</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Start by uploading photos of your clothes. Our AI will automatically categorize them for you.
            </p>
            <Link to="/wardrobe">
              <Button className="w-full bg-gradient-to-r from-primary to-primary-glow">
                <Shirt className="w-4 h-4 mr-2" />
                Add Clothes
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="animate-fade-in-up" style={{ animationDelay: "500ms" }}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Wand2 className="w-5 h-5 text-secondary" />
              <span>Get Styled Today</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Let AI create perfect outfit combinations based on the weather and your preferences.
            </p>
            <Link to="/styled">
              <Button className="w-full bg-gradient-to-r from-secondary to-accent">
                <Wand2 className="w-4 h-4 mr-2" />
                Get Recommendations
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="animate-fade-in-up" style={{ animationDelay: "600ms" }}>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-accent" />
            <span>Recent Activity</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-muted-foreground">
            <p>No activity yet. Start by adding items to your wardrobe!</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
