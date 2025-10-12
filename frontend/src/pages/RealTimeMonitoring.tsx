// src/pages/RealTimeMonitoring.tsx
import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { GaugeChart } from "@/components/charts/GaugeChart";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Activity, TrendingUp, TrendingDown } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

// Mock data generation
const generateMockData = () => {
  const factories = ["Factory A", "Factory B", "Factory C", "Factory D", "Factory E"];
  const regions = ["North", "South", "East", "West"];
  const productionLines = ["Line 1", "Line 2", "Line 3"];

  const data = [];
  for (const factory of factories) {
    const region = regions[Math.floor(Math.random() * regions.length)];
    const line = productionLines[Math.floor(Math.random() * productionLines.length)];
    const current = Math.random() * 1500 + 500; // 500-2000
    const avgDaily = Math.random() * 1400 + 400; // 400-1800
    const trend = (Math.random() - 0.5) * 40; // -20 to 20

    // Historical data for last 30 days
    const historical = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      historical.push({
        date: date.toISOString().split('T')[0],
        emission: avgDaily + (Math.random() - 0.5) * 400,
      });
    }

    data.push({
      factoryName: factory,
      region,
      productionLine: line,
      currentEmission: Math.round(current * 100) / 100,
      averageDaily: Math.round(avgDaily * 100) / 100,
      emissionTrend: Math.round(trend * 100) / 100,
      historicalEmissions: historical,
    });
  }

  return data;
};

// Color coding function
const getStatusColor = (current: number, avg: number) => {
  if (current > avg * 1.1) return "destructive";
  if (current > avg * 1.05) return "secondary";
  return "default";
};

const getStatusText = (current: number, avg: number) => {
  if (current > avg * 1.1) return "High";
  if (current > avg * 1.05) return "Medium";
  return "Low";
};

export default function RealTimeMonitoring() {
  const [mockData] = useState(generateMockData());
  const [selectedRegion, setSelectedRegion] = useState<string>("all");
  const [selectedLine, setSelectedLine] = useState<string>("all");

  // Filter data
  const filteredData = mockData.filter((item) => {
    const regionMatch = selectedRegion === "all" || item.region === selectedRegion;
    const lineMatch = selectedLine === "all" || item.productionLine === selectedLine;
    return regionMatch && lineMatch;
  });

  // Prepare chart data
  const barChartData = filteredData.map((item) => ({
    factory: item.factoryName,
    current: item.currentEmission,
    average: item.averageDaily,
  }));

  const lineChartData = filteredData.length > 0 ? filteredData[0].historicalEmissions : [];

  // Calculate overall metrics
  const totalCurrent = filteredData.reduce((sum, item) => sum + item.currentEmission, 0);
  const totalAvg = filteredData.reduce((sum, item) => sum + item.averageDaily, 0);
  const gaugeValue = totalAvg > 0 ? (totalCurrent / totalAvg) * 100 : 0;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Header */}
        <section className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Real-Time Carbon Monitoring</h1>
          </div>
          <p className="text-muted-foreground">
            Monitor real-time CO2 emissions across factories with interactive charts and filters.
          </p>
        </section>

        {/* Filters */}
        <section className="mb-8">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Filters</CardTitle>
              <CardDescription>Filter emissions data by region and production line</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Region</Label>
                  <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select region" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Regions</SelectItem>
                      <SelectItem value="North">North</SelectItem>
                      <SelectItem value="South">South</SelectItem>
                      <SelectItem value="East">East</SelectItem>
                      <SelectItem value="West">West</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Production Line</Label>
                  <Select value={selectedLine} onValueChange={setSelectedLine}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select production line" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Lines</SelectItem>
                      <SelectItem value="Line 1">Line 1</SelectItem>
                      <SelectItem value="Line 2">Line 2</SelectItem>
                      <SelectItem value="Line 3">Line 3</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Overview Table */}
        <section className="mb-8">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Factory Emissions Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Factory Name</TableHead>
                    <TableHead>Current Emission (kg CO2)</TableHead>
                    <TableHead>Average Daily</TableHead>
                    <TableHead>Emission Trend (%)</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredData.map((item) => (
                    <TableRow key={item.factoryName}>
                      <TableCell className="font-medium">{item.factoryName}</TableCell>
                      <TableCell>{item.currentEmission}</TableCell>
                      <TableCell>{item.averageDaily}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          {item.emissionTrend >= 0 ? (
                            <TrendingUp className="h-4 w-4 text-red-500" />
                          ) : (
                            <TrendingDown className="h-4 w-4 text-green-500" />
                          )}
                          {item.emissionTrend}%
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(item.currentEmission, item.averageDaily) as "default" | "secondary" | "destructive"}>
                          {getStatusText(item.currentEmission, item.averageDaily)}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </section>

        {/* Charts */}
        <section className="mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Historical Trends */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Historical Emissions Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={lineChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="emission"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      name="Emissions (kg CO2)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Current vs Average */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Current vs Average Emissions</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={barChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                    <XAxis dataKey="factory" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Legend />
                    <Bar dataKey="current" fill="hsl(var(--primary))" name="Current" />
                    <Bar dataKey="average" fill="hsl(var(--muted))" name="Average" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Overall Status Gauge */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Overall Emission Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-center">
                <GaugeChart value={gaugeValue} title="Current vs Average (%)" />
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Legend */}
        <section>
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Status Legend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-2">
                  <Badge variant="default">Low</Badge>
                  <span className="text-sm text-muted-foreground">Emissions within 5% of average</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">Medium</Badge>
                  <span className="text-sm text-muted-foreground">Emissions 5-10% above average</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="destructive">High</Badge>
                  <span className="text-sm text-muted-foreground">Emissions more than 10% above average</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>

      <Footer />
    </div>
  );
}