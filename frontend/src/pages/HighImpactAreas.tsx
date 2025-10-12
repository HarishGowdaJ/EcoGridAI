// src/pages/HighImpactAreas.tsx
import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Target, Lightbulb } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// Mock data generation for emission sources
const generateMockSourcesData = () => {
  const factories = ["Factory A", "Factory B", "Factory C", "Factory D", "Factory E"];
  const sources = ["Electricity", "Gas", "Fuel", "Production Machines", "Logistics", "Transportation"];

  const data = [];
  for (const factory of factories) {
    for (const source of sources) {
      const emission = Math.random() * 900 + 100; // 100-1000
      data.push({
        factory,
        emissionSource: source,
        emission: Math.round(emission * 100) / 100,
      });
    }
  }

  return data;
};

// Type for pivot table rows
type PivotRow = {
  factory: string;
  [key: string]: string | number;
};

// Suggestions based on high emissions
const getSuggestions = (source: string) => {
  const suggestions: Record<string, string> = {
    Electricity: "Implement energy-efficient lighting and machinery. Consider renewable energy sources.",
    Gas: "Optimize heating systems and switch to low-emission alternatives.",
    Fuel: "Upgrade to cleaner fuel types or improve engine efficiency in vehicles.",
    "Production Machines": "Regular maintenance and upgrade to energy-efficient equipment.",
    Logistics: "Optimize supply chain routes and use electric vehicles.",
    Transportation: "Promote carpooling, public transport, or electric fleet.",
  };
  return suggestions[source] || "Conduct energy audit and implement best practices.";
};

export default function HighImpactAreas() {
  const [mockData] = useState(generateMockSourcesData());
  const [selectedFactory, setSelectedFactory] = useState<string>("all");
  const [selectedSource, setSelectedSource] = useState<string>("all");

  // Filter data
  const filteredData = mockData.filter((item) => {
    const factoryMatch = selectedFactory === "all" || item.factory === selectedFactory;
    const sourceMatch = selectedSource === "all" || item.emissionSource === selectedSource;
    return factoryMatch && sourceMatch;
  });

  // Aggregate for bar chart
  const aggregatedData = filteredData.reduce((acc, item) => {
    const existing = acc.find((a) => a.emissionSource === item.emissionSource);
    if (existing) {
      existing.emission += item.emission;
    } else {
      acc.push({
        emissionSource: item.emissionSource,
        emission: item.emission,
      });
    }
    return acc;
  }, [] as { emissionSource: string; emission: number }[]).sort((a, b) => b.emission - a.emission);

  // Pivot table data
  const pivotData = filteredData.reduce((acc, item) => {
    if (!acc[item.factory]) {
      acc[item.factory] = { factory: item.factory };
    }
    acc[item.factory][item.emissionSource] = item.emission;
    return acc;
  }, {} as Record<string, PivotRow>);

  const pivotTableData = Object.values(pivotData);

  // Top 3 sources for suggestions
  const topSources = aggregatedData.slice(0, 3);

  // Overall metrics
  const totalEmission = filteredData.reduce((sum, item) => sum + item.emission, 0);
  const avgPerFactory = totalEmission / new Set(filteredData.map((item) => item.factory)).size;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
         <main className="flex-1 container mx-auto px-4 py-8">
        {/* Header */}
        <section className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Target className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">High-Impact Areas</h1>
          </div>
          <p className="text-muted-foreground">
            Analyze emissions by source across factories and get improvement suggestions.
          </p>
        </section>

        {/* Filters */}
        <section className="mb-8">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Filters</CardTitle>
              <CardDescription>Filter emissions data by factory and emission source</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Factory</Label>
                  <Select value={selectedFactory} onValueChange={setSelectedFactory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select factory" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Factories</SelectItem>
                      <SelectItem value="Factory A">Factory A</SelectItem>
                      <SelectItem value="Factory B">Factory B</SelectItem>
                      <SelectItem value="Factory C">Factory C</SelectItem>
                      <SelectItem value="Factory D">Factory D</SelectItem>
                      <SelectItem value="Factory E">Factory E</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Emission Source</Label>
                  <Select value={selectedSource} onValueChange={setSelectedSource}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select emission source" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Sources</SelectItem>
                      <SelectItem value="Electricity">Electricity</SelectItem>
                      <SelectItem value="Gas">Gas</SelectItem>
                      <SelectItem value="Fuel">Fuel</SelectItem>
                      <SelectItem value="Production Machines">Production Machines</SelectItem>
                      <SelectItem value="Logistics">Logistics</SelectItem>
                      <SelectItem value="Transportation">Transportation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Bar Chart */}
        <section className="mb-8">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Top Emission Sources</CardTitle>
              <CardDescription>Total emissions by source (filtered data)</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={aggregatedData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                  <XAxis
                    dataKey="emissionSource"
                    stroke="hsl(var(--muted-foreground))"
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Legend />
                  <Bar dataKey="emission" fill="hsl(var(--primary))" name="Emission (kg CO2)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </section>

        {/* Breakdown Table */}
        <section className="mb-8">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Emissions Breakdown by Factory</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Factory</TableHead>
                    <TableHead>Electricity</TableHead>
                    <TableHead>Gas</TableHead>
                    <TableHead>Fuel</TableHead>
                    <TableHead>Production Machines</TableHead>
                    <TableHead>Logistics</TableHead>
                    <TableHead>Transportation</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pivotTableData.map((row: PivotRow) => (
                    <TableRow key={row.factory}>
                      <TableCell className="font-medium">{row.factory}</TableCell>
                      <TableCell>{(row.Electricity as number)?.toFixed(2) || "0.00"}</TableCell>
                      <TableCell>{(row.Gas as number)?.toFixed(2) || "0.00"}</TableCell>
                      <TableCell>{(row.Fuel as number)?.toFixed(2) || "0.00"}</TableCell>
                      <TableCell>{(row["Production Machines"] as number)?.toFixed(2) || "0.00"}</TableCell>
                      <TableCell>{(row.Logistics as number)?.toFixed(2) || "0.00"}</TableCell>
                      <TableCell>{(row.Transportation as number)?.toFixed(2) || "0.00"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </section>

        {/* Suggestions */}
        <section className="mb-8">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5" />
                Improvement Suggestions
              </CardTitle>
              <CardDescription>Based on the highest emitting sources</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topSources.map((source, index) => (
                  <div key={source.emissionSource} className="p-4 border rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline">{index + 1}</Badge>
                      <h4 className="font-semibold">{source.emissionSource}</h4>
                      <span className="text-sm text-muted-foreground">
                        ({source.emission.toFixed(2)} kg CO2 total)
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{getSuggestions(source.emissionSource)}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Key Insights */}
        <section>
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Key Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-primary">{totalEmission.toFixed(2)}</div>
                  <p className="text-sm text-muted-foreground">Total Emissions (kg CO2)</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-primary">{avgPerFactory.toFixed(2)}</div>
                  <p className="text-sm text-muted-foreground">Average per Factory</p>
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