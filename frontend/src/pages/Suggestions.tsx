import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, TrendingDown, Zap, Settings, CheckCircle2 } from "lucide-react";

const suggestions = [
  {
    id: 1,
    title: "Optimize Fuel Flow Rate",
    description: "Reduce fuel flow by 15% during low-demand hours to achieve 8% emissions reduction",
    impact: "High",
    savings: "1,250 kg CO₂/day",
    confidence: 92,
    icon: Zap,
  },
  {
    id: 2,
    title: "Enable Capture at Peak Load",
    description: "Activate carbon capture when boiler load exceeds 350 MW for optimal efficiency",
    impact: "High",
    savings: "1,800 kg CO₂/day",
    confidence: 88,
    icon: TrendingDown,
  },
  {
    id: 3,
    title: "Temperature Adjustment",
    description: "Maintain ambient temperature between 20-25°C for improved capture performance",
    impact: "Medium",
    savings: "650 kg CO₂/day",
    confidence: 85,
    icon: Settings,
  },
  {
    id: 4,
    title: "Load Distribution",
    description: "Distribute load evenly across operating hours to reduce emission peaks",
    impact: "Medium",
    savings: "900 kg CO₂/day",
    confidence: 79,
    icon: Settings,
  },
  {
    id: 5,
    title: "Preventive Maintenance",
    description: "Schedule capture system maintenance to prevent efficiency degradation",
    impact: "Low",
    savings: "400 kg CO₂/day",
    confidence: 95,
    icon: CheckCircle2,
  },
];

export default function Suggestions() {
  const getImpactColor = (impact: string) => {
    switch (impact) {
      case "High":
        return "bg-primary/20 text-primary border-primary/50";
      case "Medium":
        return "bg-yellow-500/20 text-yellow-500 border-yellow-500/50";
      case "Low":
        return "bg-blue-500/20 text-blue-500 border-blue-500/50";
      default:
        return "";
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 gradient-text">AI Suggestions</h1>
          <p className="text-muted-foreground">Actionable recommendations to optimize emissions</p>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="glass-card border-primary/50">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Suggestions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{suggestions.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Active recommendations</p>
            </CardContent>
          </Card>

          <Card className="glass-card border-primary/50">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Potential Savings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">5,000 kg</div>
              <p className="text-xs text-muted-foreground mt-1">CO₂ per day</p>
            </CardContent>
          </Card>

          <Card className="glass-card border-primary/50">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Avg Confidence
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">87.8%</div>
              <p className="text-xs text-muted-foreground mt-1">Prediction accuracy</p>
            </CardContent>
          </Card>
        </div>

        {/* Suggestions List */}
        <div className="space-y-6">
          {suggestions.map((suggestion, index) => {
            const Icon = suggestion.icon;
            return (
              <Card
                key={suggestion.id}
                className="glass-card hover:border-primary/50 transition-all duration-300 animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="p-3 rounded-xl bg-primary/10">
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="mb-2">{suggestion.title}</CardTitle>
                        <CardDescription className="text-base">
                          {suggestion.description}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge variant="outline" className={getImpactColor(suggestion.impact)}>
                      {suggestion.impact} Impact
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                      <div className="text-sm text-muted-foreground mb-1">Estimated Savings</div>
                      <div className="text-lg font-semibold text-primary">{suggestion.savings}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-card/50 border border-border/50">
                      <div className="text-sm text-muted-foreground mb-1">Confidence Level</div>
                      <div className="text-lg font-semibold">{suggestion.confidence}%</div>
                    </div>
                    <div className="p-3 rounded-lg bg-card/50 border border-border/50">
                      <div className="text-sm text-muted-foreground mb-1">Implementation</div>
                      <div className="text-lg font-semibold">Easy</div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Button size="sm">
                      <Lightbulb className="mr-2 h-4 w-4" />
                      Apply Simulation
                    </Button>
                    <Button size="sm" variant="outline">
                      Mark as Implemented
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
}
