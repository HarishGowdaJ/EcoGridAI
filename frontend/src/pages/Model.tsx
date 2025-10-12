import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Brain, RefreshCw, CheckCircle2, TrendingUp, Activity, Database } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

const metricHistory = [
  { version: "v1.0", mae: 1.8, rmse: 2.4, r2: 0.85 },
  { version: "v1.1", mae: 1.5, rmse: 2.1, r2: 0.88 },
  { version: "v1.2", mae: 1.3, rmse: 1.9, r2: 0.90 },
  { version: "v1.3", mae: 1.1, rmse: 1.7, r2: 0.92 },
];

export default function Model() {
  const { toast } = useToast();
  const [isRetraining, setIsRetraining] = useState(false);

  const handleRetrain = () => {
    setIsRetraining(true);
    setTimeout(() => {
      setIsRetraining(false);
      toast({
        title: "Retraining Complete",
        description: "Model has been successfully retrained with latest data",
      });
    }, 3000);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 gradient-text">Model Management</h1>
          <p className="text-muted-foreground">Monitor and manage ML model performance</p>
        </div>

        {/* Model Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="glass-card border-primary/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Brain className="h-4 w-4" />
                Model Type
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">LightGBM</div>
              <p className="text-xs text-muted-foreground mt-1">Gradient Boosting</p>
            </CardContent>
          </Card>

          <Card className="glass-card border-primary/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Activity className="h-4 w-4" />
                Version
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">v1.3</div>
              <p className="text-xs text-muted-foreground mt-1">Latest stable</p>
            </CardContent>
          </Card>

          <Card className="glass-card border-primary/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Accuracy (R²)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">92%</div>
              <p className="text-xs text-muted-foreground mt-1">+2% from v1.2</p>
            </CardContent>
          </Card>

          <Card className="glass-card border-primary/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Database className="h-4 w-4" />
                Training Data
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">50K</div>
              <p className="text-xs text-muted-foreground mt-1">Records used</p>
            </CardContent>
          </Card>
        </div>

        {/* Metrics and Retraining */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <Card className="glass-card lg:col-span-2">
            <CardHeader>
              <CardTitle>Performance Metrics History</CardTitle>
              <CardDescription>Tracking accuracy improvements across versions</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={metricHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                  <XAxis 
                    dataKey="version" 
                    stroke="hsl(var(--muted-foreground))"
                    style={{ fontSize: '12px' }}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))"
                    style={{ fontSize: '12px' }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="r2" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    name="R² Score"
                    dot={{ fill: 'hsl(var(--primary))', r: 4 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="mae" 
                    stroke="hsl(var(--emission))" 
                    strokeWidth={2}
                    name="MAE"
                    dot={{ fill: 'hsl(var(--emission))', r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Model Actions</CardTitle>
              <CardDescription>Manage your model</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                onClick={handleRetrain} 
                disabled={isRetraining}
                className="w-full"
                size="lg"
              >
                <RefreshCw className={`mr-2 h-5 w-5 ${isRetraining ? 'animate-spin' : ''}`} />
                {isRetraining ? "Retraining..." : "Retrain Model"}
              </Button>

              <div className="space-y-3 pt-4">
                <div className="flex justify-between items-center py-2 border-b border-border/50">
                  <span className="text-sm text-muted-foreground">Last Retrain</span>
                  <span className="text-sm font-medium">3 hours ago</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border/50">
                  <span className="text-sm text-muted-foreground">Training Time</span>
                  <span className="text-sm font-medium">8 minutes</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <span className="text-sm font-medium flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    Healthy
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Current Metrics */}
        <Card className="glass-card mb-8">
          <CardHeader>
            <CardTitle>Current Model Metrics</CardTitle>
            <CardDescription>Detailed performance indicators</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-xl bg-primary/5 border border-primary/20">
                <div className="text-sm text-muted-foreground mb-2">Mean Absolute Error</div>
                <div className="text-3xl font-bold text-primary">1.1</div>
                <p className="text-xs text-muted-foreground mt-2">Lower is better</p>
              </div>
              <div className="p-6 rounded-xl bg-primary/5 border border-primary/20">
                <div className="text-sm text-muted-foreground mb-2">Root Mean Square Error</div>
                <div className="text-3xl font-bold text-primary">1.7</div>
                <p className="text-xs text-muted-foreground mt-2">Prediction accuracy</p>
              </div>
              <div className="p-6 rounded-xl bg-primary/5 border border-primary/20">
                <div className="text-sm text-muted-foreground mb-2">R² Score</div>
                <div className="text-3xl font-bold text-primary">0.92</div>
                <p className="text-xs text-muted-foreground mt-2">Coefficient of determination</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Release Notes */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle>Release Notes</CardTitle>
            <CardDescription>Recent model updates and improvements</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="border-l-2 border-primary pl-4 py-2">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold">v1.3</span>
                  <span className="text-xs text-muted-foreground">2 days ago</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Improved capture efficiency prediction with additional temperature features. 
                  Enhanced anomaly detection with 15% higher accuracy.
                </p>
              </div>
              <div className="border-l-2 border-border pl-4 py-2">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold">v1.2</span>
                  <span className="text-xs text-muted-foreground">1 week ago</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Added fuel type categorical features. Optimized hyperparameters for better convergence.
                </p>
              </div>
              <div className="border-l-2 border-border pl-4 py-2">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold">v1.1</span>
                  <span className="text-xs text-muted-foreground">2 weeks ago</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Initial production release with baseline prediction capabilities.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
