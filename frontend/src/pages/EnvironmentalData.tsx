// src/pages/EnvironmentalData.tsx
import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Cloud, Sun, Wind, Zap, MapPin, Activity } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
} from "recharts";

// Mock environmental data
const generateEnvironmentalData = () => {
  const data = [];
  for (let i = 0; i < 24; i++) {
    data.push({
      time: `${i}:00`,
      temperature: 15 + Math.random() * 20, // 15-35°C
      humidity: 40 + Math.random() * 40, // 40-80%
      windSpeed: Math.random() * 15, // 0-15 m/s
      carbonIntensity: 200 + Math.random() * 300, // 200-500 gCO2/kWh
      predictedEmission: 100 + Math.random() * 200, // 100-300 kg CO2
    });
  }
  return data;
};

// Mock satellite data
const generateSatelliteData = () => {
  return [
    { region: "Urban Center", vegetation: 15, water: 5, built: 80 },
    { region: "Industrial Zone", vegetation: 8, water: 2, built: 90 },
    { region: "Residential Area", vegetation: 35, water: 10, built: 55 },
    { region: "Green Belt", vegetation: 70, water: 15, built: 15 },
    { region: "Commercial District", vegetation: 20, water: 5, built: 75 },
  ];
};

// Data types
interface WeatherData {
  temperature: number;
  humidity: number;
  windSpeed: number;
  pressure: number;
  visibility: number;
  timestamp: string;
}

interface SatelliteData {
  region: string;
  vegetation: number;
  water: number;
  built: number;
}

interface AirQualityZone {
  id: number;
  name: string;
  lat: number;
  lng: number;
  aqi: number;
  category: {
    level: string;
    color: string;
  };
  level: string;
  timestamp: string;
}

interface HistoricalData {
  time: string;
  temperature: number;
  humidity: number;
  windSpeed: number;
  carbonIntensity: number;
  predictedEmission: number;
  timestamp: string;
}

export default function EnvironmentalData() {
  const { toast } = useToast();
  const [environmentalData, setEnvironmentalData] = useState<HistoricalData[]>([]);
  const [satelliteData, setSatelliteData] = useState<SatelliteData[]>([]);
  const [airQualityData, setAirQualityData] = useState<AirQualityZone[]>([]);
  const [selectedZone, setSelectedZone] = useState<AirQualityZone | null>(null);
  const [currentWeather, setCurrentWeather] = useState({
    temperature: 22,
    humidity: 65,
    windSpeed: 8.5,
    carbonIntensity: 320,
  });
  const [loading, setLoading] = useState(true);

  const API_BASE = (import.meta.env.VITE_API_URL as string) || "http://localhost:4000";

  // Fetch data on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch historical environmental data
        const historicalResponse = await fetch(`${API_BASE}/api/environmental/historical`);
        if (historicalResponse.ok) {
          const historicalResult = await historicalResponse.json();
          setEnvironmentalData(historicalResult.data || []);
        }

        // Fetch satellite data
        const satelliteResponse = await fetch(`${API_BASE}/api/environmental/satellite`);
        if (satelliteResponse.ok) {
          const satelliteResult = await satelliteResponse.json();
          setSatelliteData(satelliteResult.data || []);
        }

        // Fetch air quality data
        const airQualityResponse = await fetch(`${API_BASE}/api/environmental/air-quality`);
        if (airQualityResponse.ok) {
          const airQualityResult = await airQualityResponse.json();
          setAirQualityData(airQualityResult.data || []);
          if (airQualityResult.data && airQualityResult.data.length > 0) {
            setSelectedZone(airQualityResult.data[0]);
          }
        }

        // Fetch current weather
        const weatherResponse = await fetch(`${API_BASE}/api/environmental/weather`);
        if (weatherResponse.ok) {
          const weatherResult = await weatherResponse.json();
          if (weatherResult.data) {
            setCurrentWeather({
              temperature: weatherResult.data.temperature,
              humidity: weatherResult.data.humidity,
              windSpeed: weatherResult.data.windSpeed,
              carbonIntensity: 320, // Will be updated with carbon intensity API
            });
          }
        }

        // Fetch carbon intensity
        const carbonResponse = await fetch(`${API_BASE}/api/environmental/carbon-intensity`);
        if (carbonResponse.ok) {
          const carbonResult = await carbonResponse.json();
          if (carbonResult.data) {
            setCurrentWeather(prev => ({
              ...prev,
              carbonIntensity: carbonResult.data.intensity,
            }));
          }
        }

      } catch (error) {
        console.error("Error fetching environmental data:", error);
        toast({
          title: "Data Fetch Error",
          description: "Failed to load environmental data. Using fallback data.",
          variant: "destructive",
        });

        // Fallback to mock data if APIs fail
        setEnvironmentalData(generateEnvironmentalData());
        setSatelliteData(generateSatelliteData());
        setAirQualityData([
          { id: 1, name: "Delhi Center", lat: 28.6139, lng: 77.2090, aqi: 185, category: { level: "Unhealthy", color: "#ef4444" }, level: "High", timestamp: new Date().toISOString() },
          { id: 2, name: "Industrial Area", lat: 28.7041, lng: 77.1025, aqi: 245, category: { level: "Very Unhealthy", color: "#dc2626" }, level: "Very High", timestamp: new Date().toISOString() },
          { id: 3, name: "Residential Zone", lat: 28.5355, lng: 77.3910, aqi: 95, category: { level: "Moderate", color: "#f59e0b" }, level: "Moderate", timestamp: new Date().toISOString() },
          { id: 4, name: "Green Area", lat: 28.4595, lng: 77.0266, aqi: 45, category: { level: "Good", color: "#10b981" }, level: "Low", timestamp: new Date().toISOString() },
          { id: 5, name: "Commercial Hub", lat: 28.4089, lng: 77.3178, aqi: 165, category: { level: "Unhealthy", color: "#ef4444" }, level: "High", timestamp: new Date().toISOString() },
        ]);
        setSelectedZone({ id: 1, name: "Delhi Center", lat: 28.6139, lng: 77.2090, aqi: 185, category: { level: "Unhealthy", color: "#ef4444" }, level: "High", timestamp: new Date().toISOString() });
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Set up interval for real-time updates
    const interval = setInterval(fetchData, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, [API_BASE, toast]);

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentWeather({
        temperature: 20 + Math.random() * 10,
        humidity: 50 + Math.random() * 30,
        windSpeed: Math.random() * 12,
        carbonIntensity: 250 + Math.random() * 200,
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getAQICategory = (aqi: number) => {
    if (aqi <= 50) return { level: "Good", color: "#10b981", description: "Air quality is satisfactory" };
    if (aqi <= 100) return { level: "Moderate", color: "#f59e0b", description: "Air quality is acceptable" };
    if (aqi <= 150) return { level: "Unhealthy for Sensitive Groups", color: "#f97316", description: "Sensitive individuals may experience issues" };
    if (aqi <= 200) return { level: "Unhealthy", color: "#ef4444", description: "Everyone may experience health effects" };
    if (aqi <= 300) return { level: "Very Unhealthy", color: "#dc2626", description: "Health alert for everyone" };
    return { level: "Hazardous", color: "#7f1d1d", description: "Emergency conditions" };
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-8 flex items-center justify-center">
          <div className="text-center space-y-4">
            <Activity className="h-16 w-16 mx-auto text-primary animate-spin" />
            <h2 className="text-2xl font-bold">Loading Environmental Data</h2>
            <p className="text-muted-foreground">Fetching real-time weather, air quality, and emission data...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Header */}
        <section className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Environmental Data</h1>
          </div>
          <p className="text-muted-foreground">
            Advanced emission predictions using satellite imagery, weather data, and grid carbon intensity.
          </p>
        </section>

        {/* Current Environmental Conditions */}
        <section className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="glass-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Sun className="h-4 w-4" />
                  Temperature
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{currentWeather.temperature.toFixed(1)}°C</div>
                <p className="text-xs text-muted-foreground mt-1">Current ambient temperature</p>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Cloud className="h-4 w-4" />
                  Humidity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{currentWeather.humidity.toFixed(0)}%</div>
                <p className="text-xs text-muted-foreground mt-1">Relative humidity</p>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Wind className="h-4 w-4" />
                  Wind Speed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{currentWeather.windSpeed.toFixed(1)} m/s</div>
                <p className="text-xs text-muted-foreground mt-1">Wind velocity</p>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  Carbon Intensity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{currentWeather.carbonIntensity.toFixed(0)} gCO₂/kWh</div>
                <p className="text-xs text-muted-foreground mt-1">Grid carbon intensity</p>
              </CardContent>
            </Card>
          </div>
        </section>

        <Tabs defaultValue="predictions" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="predictions">Emission Predictions</TabsTrigger>
            <TabsTrigger value="map">Interactive Map</TabsTrigger>
          </TabsList>

          {/* Predictions Tab */}
          <TabsContent value="predictions" className="space-y-6">
            {/* Satellite Data Analysis */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Satellite Imagery Analysis</CardTitle>
                <CardDescription>Land use classification from satellite data</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={satelliteData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                    <XAxis dataKey="region" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Legend />
                    <Bar dataKey="vegetation" stackId="a" fill="#10b981" name="Vegetation %" />
                    <Bar dataKey="water" stackId="a" fill="#3b82f6" name="Water %" />
                    <Bar dataKey="built" stackId="a" fill="#ef4444" name="Built %" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Environmental Factors Chart */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Environmental Factors Impact</CardTitle>
                <CardDescription>24-hour environmental data correlation with emissions</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={environmentalData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                    <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" />
                    <YAxis yAxisId="left" stroke="hsl(var(--muted-foreground))" />
                    <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Legend />
                    <Line yAxisId="left" type="monotone" dataKey="temperature" stroke="#ef4444" name="Temperature (°C)" />
                    <Line yAxisId="left" type="monotone" dataKey="humidity" stroke="#3b82f6" name="Humidity (%)" />
                    <Line yAxisId="right" type="monotone" dataKey="carbonIntensity" stroke="#f59e0b" name="Carbon Intensity" />
                    <Line yAxisId="right" type="monotone" dataKey="predictedEmission" stroke="#10b981" strokeWidth={3} name="Predicted Emission" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Prediction Results */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle>Current Prediction</CardTitle>
                  <CardDescription>AI-powered emission forecast</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-primary mb-2">
                    {environmentalData[environmentalData.length - 1]?.predictedEmission.toFixed(0)} kg CO₂
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Based on current environmental conditions
                  </p>
                  <div className="mt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Temperature Impact:</span>
                      <Badge variant="secondary">+{((currentWeather.temperature - 20) * 2).toFixed(1)}%</Badge>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Grid Intensity Impact:</span>
                      <Badge variant="destructive">+{((currentWeather.carbonIntensity - 300) / 10).toFixed(1)}%</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card">
                <CardHeader>
                  <CardTitle>24-Hour Forecast</CardTitle>
                  <CardDescription>Emission prediction trends</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={environmentalData.slice(-8)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                      <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" />
                      <YAxis stroke="hsl(var(--muted-foreground))" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="predictedEmission"
                        stroke="#10b981"
                        fill="#10b981"
                        fillOpacity={0.3}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Map Tab */}
          <TabsContent value="map" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Map Placeholder */}
              <Card className="glass-card lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Emission Forecast Zones
                  </CardTitle>
                  <CardDescription>Interactive map showing emission hotspots and air quality</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="bg-muted/50 rounded-lg h-96 flex items-center justify-center border-2 border-dashed border-muted-foreground/25">
                    <div className="text-center space-y-4">
                      <MapPin className="h-16 w-16 mx-auto text-muted-foreground" />
                      <div>
                        <h3 className="font-semibold text-lg">Interactive Map</h3>
                        <p className="text-sm text-muted-foreground">
                          Map integration requires API keys for mapping services.<br />
                          Click zones below to view air quality data.
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-2 max-w-xs mx-auto">
                        {airQualityData.map((zone) => (
                          <Button
                            key={zone.id}
                            variant={selectedZone?.id === zone.id ? "default" : "outline"}
                            size="sm"
                            onClick={() => setSelectedZone(zone)}
                            className="text-xs"
                          >
                            {zone.name}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Zone Details */}
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle>{selectedZone?.name || "Select a Zone"}</CardTitle>
                  <CardDescription>Emission and air quality data</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {selectedZone ? (
                    <>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Air Quality Index</span>
                          <Badge
                            variant="outline"
                            style={{ backgroundColor: getAQICategory(selectedZone.aqi).color + '20', borderColor: getAQICategory(selectedZone.aqi).color }}
                          >
                            {selectedZone.aqi}
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Category</span>
                          <Badge variant="secondary">{getAQICategory(selectedZone.aqi).level}</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Emission Level</span>
                          <Badge variant={selectedZone.level === "Low" ? "default" : selectedZone.level === "Moderate" ? "secondary" : "destructive"}>
                            {selectedZone.level}
                          </Badge>
                        </div>
                      </div>

                      <div className="pt-4 border-t">
                        <p className="text-xs text-muted-foreground">
                          {getAQICategory(selectedZone.aqi).description}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <h4 className="font-medium text-sm">Community Statistics</h4>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="bg-muted/50 p-2 rounded">
                            <div className="font-medium">Population</div>
                            <div className="text-muted-foreground">2.1M</div>
                          </div>
                          <div className="bg-muted/50 p-2 rounded">
                            <div className="font-medium">Avg. AQI</div>
                            <div className="text-muted-foreground">{selectedZone.aqi}</div>
                          </div>
                          <div className="bg-muted/50 p-2 rounded">
                            <div className="font-medium">Factories</div>
                            <div className="text-muted-foreground">47</div>
                          </div>
                          <div className="bg-muted/50 p-2 rounded">
                            <div className="font-medium">Vehicles</div>
                            <div className="text-muted-foreground">1.2M</div>
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-8">
                      <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">Select a zone from the map to view details</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Zone Comparison */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Emission Zones Comparison</CardTitle>
                <CardDescription>Air quality across different regions</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={airQualityData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" angle={-45} textAnchor="end" height={80} />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Bar dataKey="aqi" fill="#ef4444" name="Air Quality Index" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <Footer />
    </div>
  );
}