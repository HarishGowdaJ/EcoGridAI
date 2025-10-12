import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Download, TrendingDown, TrendingUp } from "lucide-react";

export default function Trends() {
  const [timeRange, setTimeRange] = useState("7d");

  const mockData = [
    { date: "Jan 1", emissions: 12.5, captured: 8.2, reduction: 34 },
    { date: "Jan 2", emissions: 11.8, captured: 8.5, reduction: 39 },
    { date: "Jan 3", emissions: 13.2, captured: 7.9, reduction: 40 },
    { date: "Jan 4", emissions: 12.1, captured: 8.7, reduction: 38 },
    { date: "Jan 5", emissions: 11.5, captured: 9.1, reduction: 44 },
    { date: "Jan 6", emissions: 12.8, captured: 8.3, reduction: 35 },
    { date: "Jan 7", emissions: 11.9, captured: 8.9, reduction: 42 },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 gradient-text">Emission Trends</h1>
          <p className="text-muted-foreground">Historical analysis and performance metrics</p>
        </div>

        {/* Filters */}
        <Card className="glass-card mb-8">
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-4 items-center justify-between">
              <div className="flex gap-2">
                {["24h", "7d", "30d", "Custom"].map((range) => (
                  <Button
                    key={range}
                    variant={timeRange === range ? "default" : "outline"}
                    onClick={() => setTimeRange(range)}
                  >
                    {range}
                  </Button>
                ))}
              </div>
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Export CSV
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="glass-card border-emission/50">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Emissions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-emission">85.8%</div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                +2.3% from last period
              </p>
            </CardContent>
          </Card>

          <Card className="glass-card border-primary/50">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Captured
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">58.6%</div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                +5.1% from last period
              </p>
            </CardContent>
          </Card>

          <Card className="glass-card border-primary/50">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Average Reduction
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">38.9%</div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                <TrendingDown className="h-3 w-3" />
                Best performance: 44%
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 gap-8 mb-8">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Emission Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={mockData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                  <XAxis 
                    dataKey="date" 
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
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="emissions" 
                    stroke="hsl(var(--emission))" 
                    strokeWidth={3}
                    name="Total Emissions %"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="captured" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={3}
                    name="Captured %"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Daily Reduction %</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={mockData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                  <XAxis 
                    dataKey="date" 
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
                  <Bar dataKey="reduction" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Anomalies Table */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle>Detected Anomalies</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-3 text-sm font-medium text-muted-foreground">Date</th>
                    <th className="text-left p-3 text-sm font-medium text-muted-foreground">Type</th>
                    <th className="text-left p-3 text-sm font-medium text-muted-foreground">Severity</th>
                    <th className="text-left p-3 text-sm font-medium text-muted-foreground">Details</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border/50">
                    <td className="p-3 text-sm">Jan 3, 14:30</td>
                    <td className="p-3 text-sm">High Emission</td>
                    <td className="p-3">
                      <span className="px-2 py-1 rounded-full text-xs bg-emission/20 text-emission">High</span>
                    </td>
                    <td className="p-3 text-sm text-muted-foreground">Fuel flow spike detected</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="p-3 text-sm">Jan 5, 09:15</td>
                    <td className="p-3 text-sm">Low Capture</td>
                    <td className="p-3">
                      <span className="px-2 py-1 rounded-full text-xs bg-yellow-500/20 text-yellow-500">Medium</span>
                    </td>
                    <td className="p-3 text-sm text-muted-foreground">Capture efficiency below threshold</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
