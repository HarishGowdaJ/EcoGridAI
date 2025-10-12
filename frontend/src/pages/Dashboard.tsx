// src/pages/Dashboard.tsx
import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PowerPlantModel } from "@/components/3d/PowerPlantModel";
import { GaugeChart } from "@/components/charts/GaugeChart";
import { PredictionChart } from "@/components/charts/PredictionChart";
import { DonutChart } from "@/components/charts/DonutChart";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Gauge, TrendingDown, Zap, CheckCircle2, Activity } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type PredictPayload = {
  fuelflow: number;
  boilerload: number;
  ambient_temp: number;
  capture_on: number;
  plant_type: string;
};

type PredictResponse = {
  predictions: number[] | null;
  baseline: number[] | null;
  avoided: number[] | null;
  unit?: string;
  input?: Record<string, any>;
};

export default function Dashboard() {
  const { toast } = useToast();

  // Slider state (using array format for Radix UI)
  const [fuelFlow, setFuelFlow] = useState<number[]>([100]);
  const [boilerLoad, setBoilerLoad] = useState<number[]>([250]);
  const [temperature, setTemperature] = useState<number[]>([25]);
  const [captureMode, setCaptureMode] = useState(false);
  const [plantType, setPlantType] = useState<string>("Coal");

  const [prediction, setPrediction] = useState<number | null>(null);
  const [baseline, setBaseline] = useState<number | null>(null);
  const [avoidedCO2, setAvoidedCO2] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  // API endpoint
  const API_BASE = (import.meta.env.VITE_API_URL as string) || "http://localhost:5000";

  // Value ranges
  const FUEL_MIN = 0, FUEL_MAX = 200, FUEL_STEP = 1;
  const BOILER_MIN = 0, BOILER_MAX = 500, BOILER_STEP = 1;
  const TEMP_MIN = -20, TEMP_MAX = 80, TEMP_STEP = 1;

  const mockHistoricalData = [
    { time: "00:00", baseline: 12.5, captured: 4.2 },
    { time: "04:00", baseline: 11.8, captured: 3.9 },
    { time: "08:00", baseline: 13.2, captured: 4.5 },
    { time: "12:00", baseline: 14.1, captured: 4.8 },
    { time: "16:00", baseline: 13.5, captured: 4.6 },
    { time: "20:00", baseline: 12.9, captured: 4.3 },
  ];

  const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

  const handlePredict = async () => {
    setLoading(true);
    
    // Extract scalar values from arrays
    const fuelFlowValue = Number(fuelFlow[0]);
    const boilerLoadValue = Number(boilerLoad[0]);
    const tempValue = Number(temperature[0]);
    
    try {
      // Build payload with RAW values (not normalized)
      const payload: PredictPayload = {
        fuelflow: fuelFlowValue,
        boilerload: boilerLoadValue,
        ambient_temp: tempValue,
        capture_on: captureMode ? 1 : 0,
        plant_type: plantType,
      };

      console.log("Sending prediction request:", payload);

      const res = await fetch(`${API_BASE}/api/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        const msg = errBody.error || errBody.detail || `HTTP ${res.status}`;
        throw new Error(msg);
      }

      const data: PredictResponse = await res.json();
      console.log("Prediction response:", data);

      // Extract values
      const predRaw = Array.isArray(data.predictions) && data.predictions.length > 0 
        ? data.predictions[0] : null;
      const baseRaw = Array.isArray(data.baseline) && data.baseline.length > 0 
        ? data.baseline[0] : null;
      const avoidRaw = Array.isArray(data.avoided) && data.avoided.length > 0 
        ? data.avoided[0] : null;

      // Validate numeric values
      const predPercent = predRaw !== null && Number.isFinite(predRaw) ? predRaw : null;
      const basePercent = baseRaw !== null && Number.isFinite(baseRaw) ? baseRaw : null;
      const avoidPercent = avoidRaw !== null && Number.isFinite(avoidRaw) ? avoidRaw : null;

      setPrediction(predPercent);
      setBaseline(basePercent);
      setAvoidedCO2(avoidPercent);

      toast({
        title: "Prediction Complete",
        description: predPercent !== null 
          ? `CO₂ emission: ${predPercent.toFixed(2)}%` 
          : "No prediction returned",
      });
      
    } catch (err: any) {
      console.error("Prediction error:", err);
      toast({
        title: "Prediction failed",
        description: err?.message ?? "See console for details",
        variant: "destructive",
      });
      setPrediction(null);
      setBaseline(null);
      setAvoidedCO2(null);
    } finally {
      setLoading(false);
    }
  };

  // Input handlers
  const onFuelInputChange = (v: string) => {
    const n = Number(v);
    if (!Number.isNaN(n)) {
      setFuelFlow([clamp(Math.round(n / FUEL_STEP) * FUEL_STEP, FUEL_MIN, FUEL_MAX)]);
    }
  };
  
  const onBoilerInputChange = (v: string) => {
    const n = Number(v);
    if (!Number.isNaN(n)) {
      setBoilerLoad([clamp(Math.round(n / BOILER_STEP) * BOILER_STEP, BOILER_MIN, BOILER_MAX)]);
    }
  };
  
  const onTempInputChange = (v: string) => {
    const n = Number(v);
    if (!Number.isNaN(n)) {
      setTemperature([clamp(Math.round(n / TEMP_STEP) * TEMP_STEP, TEMP_MIN, TEMP_MAX)]);
    }
  };

  const onFuelBlur = () => setFuelFlow([clamp(fuelFlow[0], FUEL_MIN, FUEL_MAX)]);
  const onBoilerBlur = () => setBoilerLoad([clamp(boilerLoad[0], BOILER_MIN, BOILER_MAX)]);
  const onTempBlur = () => setTemperature([clamp(temperature[0], TEMP_MIN, TEMP_MAX)]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Hero Section */}
        <section className="mb-12 animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-6">
              <h1 className="text-4xl md:text-5xl font-bold leading-tight">
                Real-Time Carbon &{" "}
                <span className="gradient-text">Emission Monitoring</span>
              </h1>
              <p className="text-lg text-muted-foreground">
                Advanced AI-powered monitoring system for thermal power plants.
                Track, predict, and optimize CO₂ emissions in real-time.
              </p>
              <Button size="lg" className="animate-pulse-glow" onClick={() => window.scrollTo({ top: 600, behavior: "smooth" })}>
                Start Monitoring
                <Activity className="ml-2 h-5 w-5" />
              </Button>
            </div>
            <div className="animate-slide-up">
              <PowerPlantModel captureMode={captureMode} />
            </div>
          </div>
        </section>

        {/* Control Panel */}
        <section className="mb-12 animate-slide-up">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gauge className="h-5 w-5 text-primary" />
                Control Panel
              </CardTitle>
              <CardDescription>Adjust operational parameters</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Fuel Flow */}
                <div className="space-y-2">
                  <Label>Fuel Flow (tons/hr)</Label>
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <Slider 
                        value={fuelFlow} 
                        onValueChange={setFuelFlow} 
                        max={FUEL_MAX} 
                        min={FUEL_MIN}
                        step={FUEL_STEP} 
                        className="w-full" 
                      />
                    </div>
                    <input
                      type="number"
                      className="w-24 px-3 py-2 rounded-md border border-border bg-input text-sm"
                      value={fuelFlow[0]}
                      onChange={(e) => onFuelInputChange(e.target.value)}
                      onBlur={onFuelBlur}
                      min={FUEL_MIN}
                      max={FUEL_MAX}
                      step={FUEL_STEP}
                    />
                  </div>
                </div>

                {/* Boiler Load */}
                <div className="space-y-2">
                  <Label>Boiler Load (MW)</Label>
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <Slider 
                        value={boilerLoad} 
                        onValueChange={setBoilerLoad} 
                        max={BOILER_MAX}
                        min={BOILER_MIN}
                        step={BOILER_STEP} 
                        className="w-full" 
                      />
                    </div>
                    <input
                      type="number"
                      className="w-24 px-3 py-2 rounded-md border border-border bg-input text-sm"
                      value={boilerLoad[0]}
                      onChange={(e) => onBoilerInputChange(e.target.value)}
                      onBlur={onBoilerBlur}
                      min={BOILER_MIN}
                      max={BOILER_MAX}
                      step={BOILER_STEP}
                    />
                  </div>
                </div>

                {/* Temperature */}
                <div className="space-y-2">
                  <Label>Ambient Temperature (°C)</Label>
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <Slider 
                        value={temperature} 
                        onValueChange={setTemperature} 
                        max={TEMP_MAX}
                        min={TEMP_MIN}
                        step={TEMP_STEP} 
                        className="w-full" 
                      />
                    </div>
                    <input
                      type="number"
                      className="w-24 px-3 py-2 rounded-md border border-border bg-input text-sm"
                      value={temperature[0]}
                      onChange={(e) => onTempInputChange(e.target.value)}
                      onBlur={onTempBlur}
                      min={TEMP_MIN}
                      max={TEMP_MAX}
                      step={TEMP_STEP}
                    />
                  </div>
                </div>

                {/* Capture Mode & Plant Type */}
                <div className="space-y-3">
                  <Label>Carbon Capture</Label>
                  <div className="flex items-center space-x-2 pt-2">
                    <Switch checked={captureMode} onCheckedChange={setCaptureMode} id="capture" />
                    <Label htmlFor="capture" className="cursor-pointer">
                      {captureMode ? "ON" : "OFF"}
                    </Label>
                  </div>

                  <div className="pt-3">
                    <Label>Plant Type</Label>
                    <select
                      value={plantType}
                      onChange={(e) => setPlantType(e.target.value)}
                      className="w-full mt-2 px-3 py-2 rounded-md border border-border bg-input text-sm"
                    >
                      <option value="Coal">Coal</option>
                      <option value="Gas">Gas</option>
                      <option value="Biomass">Biomass</option>
                      <option value="Oil">Oil</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Button 
                  onClick={handlePredict} 
                  size="lg" 
                  className="w-full md:w-auto" 
                  disabled={loading}
                >
                  {loading ? "Predicting..." : "Predict Now"}
                  <Zap className="ml-2 h-5 w-5" />
                </Button>
                <Button 
                  variant="ghost" 
                  onClick={() => {
                    setPrediction(null);
                    setBaseline(null);
                    setAvoidedCO2(null);
                  }}
                >
                  Clear
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Prediction Results */}
        {prediction !== null && (
          <section className="mb-12 animate-scale-in">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card className="glass-card border-primary/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Predicted CO₂
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-primary">
                    {prediction.toFixed(2)}%
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Current emissions
                  </p>
                </CardContent>
              </Card>

              <Card className="glass-card border-emission/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Baseline CO₂
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-emission">
                    {baseline !== null ? baseline.toFixed(2) : "N/A"}%
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Without capture
                  </p>
                </CardContent>
              </Card>

              <Card className="glass-card border-primary/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    CO₂ Avoided
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-primary">
                    {avoidedCO2 !== null ? avoidedCO2.toFixed(2) : "0.00"}%
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                    <TrendingDown className="h-3 w-3" />
                    Saved emissions
                  </p>
                </CardContent>
              </Card>

              <Card className="glass-card border-primary/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    System Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-6 w-6 text-primary" />
                    <div>
                      <div className="text-lg font-bold">Operational</div>
                      <p className="text-xs text-muted-foreground">All systems normal</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              <div className="lg:col-span-1">
                <GaugeChart 
                  value={prediction} 
                  title="CO₂ Emission Level" 
                  isEmission={!captureMode} 
                />
              </div>
              <div className="lg:col-span-2">
                <PredictionChart data={mockHistoricalData} />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <DonutChart 
                captured={captureMode ? 65 : 0} 
                emitted={captureMode ? 35 : 100} 
              />
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle>Live Updates</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center py-2 border-b border-border/50">
                    <span className="text-sm text-muted-foreground">Last Retrain</span>
                    <span className="text-sm font-medium">3 hours ago</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-border/50">
                    <span className="text-sm text-muted-foreground">Model Accuracy</span>
                    <span className="text-sm font-medium text-primary">92%</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm text-muted-foreground">Status</span>
                    <span className="text-sm font-medium flex items-center gap-1">
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                      Active
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>
        )}

        {/* About Section */}
        <section className="mb-12">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>About CarbonTrackAI</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                CarbonTrackAI leverages advanced machine learning algorithms to provide real-time
                carbon emission monitoring and prediction for thermal power plants. Our system helps
                operators make data-driven decisions to optimize operations and reduce environmental impact.
              </p>
              <Button variant="outline" className="mt-4">Learn More</Button>
            </CardContent>
          </Card>
        </section>
      </main>

      <Footer />
    </div>
  );
}