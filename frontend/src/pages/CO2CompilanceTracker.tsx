// src/pages/CO2ComplianceTracker.tsx
import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { GaugeChart } from "@/components/charts/GaugeChart";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CheckCircle, AlertTriangle, Download, Shield } from "lucide-react";

export default function CO2ComplianceTracker() {
  // Mock data for compliance tracking
  const [complianceData] = useState({
    currentIntensity: 0.72,
    cpcbLimit: 0.85,
    status: "Safe",
    alerts: [
      {
        id: 1,
        title: "CO₂ emission cap reduction from Jan 2026",
        description: "New CPCB regulations will reduce allowable CO₂ intensity by 15%",
        urgency: "warning",
        date: "2026-01-01"
      },
      {
        id: 2,
        title: "ESG reporting deadline approaching",
        description: "Annual ESG compliance report due in 30 days",
        urgency: "info",
        date: "2025-11-15"
      }
    ],
    benchmarks: [
      { metric: "CO₂ Intensity", yourPlant: "0.72 kg/kWh", indiaAvg: "0.85 kg/kWh", globalAvg: "0.78 kg/kWh" },
      { metric: "Emission Reduction Target", yourPlant: "12%", indiaAvg: "8%", globalAvg: "15%" },
      { metric: "Compliance Score", yourPlant: "95%", indiaAvg: "78%", globalAvg: "82%" }
    ]
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Safe": return "text-green-600";
      case "Warning": return "text-yellow-600";
      case "Critical": return "text-red-600";
      default: return "text-gray-600";
    }
  };

  const getAlertIcon = (urgency: string) => {
    switch (urgency) {
      case "warning": return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case "info": return <CheckCircle className="h-4 w-4 text-blue-600" />;
      default: return <CheckCircle className="h-4 w-4 text-green-600" />;
    }
  };

  const getCompliancePercentage = () => {
    // Calculate how far from the limit we are (as percentage)
    const percentage = (complianceData.currentIntensity / complianceData.cpcbLimit) * 100;
    return Math.min(100, percentage);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Header */}
        <section className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Shield className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">CO₂ Emission Compliance Tracker</h1>
          </div>
          <p className="text-muted-foreground">
            Monitor your plant's CO₂ intensity and ensure compliance with CPCB and ESG standards.
          </p>
        </section>

        {/* CO₂ Compliance Meter */}
        <section className="mb-8">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>CO₂ Compliance Meter</CardTitle>
              <CardDescription>Real-time monitoring of your CO₂ intensity against regulatory limits</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="flex flex-col items-center justify-center">
                  <GaugeChart value={getCompliancePercentage()} title="Compliance Status (%)" />
                  <div className="mt-4 text-center">
                    <p className="text-lg font-semibold">
                      Current CO₂ intensity: {complianceData.currentIntensity} kg/kWh
                    </p>
                    <p className={`text-sm font-medium ${getStatusColor(complianceData.status)}`}>
                      — within CPCB limits ✅
                    </p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Card className="bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800">
                      <CardContent className="p-4">
                        <div className="text-sm text-green-600 dark:text-green-400 font-medium">Safe Zone</div>
                        <div className="text-2xl font-bold text-green-700 dark:text-green-300">≤ 0.75 kg/kWh</div>
                      </CardContent>
                    </Card>
                    <Card className="bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-800">
                      <CardContent className="p-4">
                        <div className="text-sm text-yellow-600 dark:text-yellow-400 font-medium">Warning Zone</div>
                        <div className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">0.75-0.85 kg/kWh</div>
                      </CardContent>
                    </Card>
                  </div>
                  <Card className="bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800">
                    <CardContent className="p-4">
                      <div className="text-sm text-red-600 dark:text-red-400 font-medium">Critical Zone</div>
                      <div className="text-2xl font-bold text-red-700 dark:text-red-300">{'>'} 0.85 kg/kWh</div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Upcoming CO₂ Policy Alerts */}
        <section className="mb-8">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Upcoming CO₂ Policy Alerts</CardTitle>
              <CardDescription>Stay informed about upcoming regulatory changes and compliance deadlines</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {complianceData.alerts.map((alert) => (
                  <Alert key={alert.id} className="border-l-4 border-l-yellow-500">
                    <div className="flex items-start gap-3">
                      {getAlertIcon(alert.urgency)}
                      <div className="flex-1">
                        <AlertTitle className="text-base font-semibold">{alert.title}</AlertTitle>
                        <AlertDescription className="mt-1">
                          {alert.description}
                        </AlertDescription>
                        <div className="mt-2 text-xs text-muted-foreground">
                          Effective: {new Date(alert.date).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </Alert>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        {/* CO₂ Benchmark vs Industry */}
        <section className="mb-8">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>CO₂ Benchmark vs Industry</CardTitle>
              <CardDescription>Compare your plant's performance against industry averages</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-1/3">Metric</TableHead>
                    <TableHead className="text-center">Your Plant</TableHead>
                    <TableHead className="text-center">India Avg</TableHead>
                    <TableHead className="text-center">Global Avg</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {complianceData.benchmarks.map((benchmark, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{benchmark.metric}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant="default" className="bg-primary">
                          {benchmark.yourPlant}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center text-muted-foreground">
                        {benchmark.indiaAvg}
                      </TableCell>
                      <TableCell className="text-center text-muted-foreground">
                        {benchmark.globalAvg}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </section>

        {/* Call-to-Action / Summary Section */}
        <section>
          <Card className="glass-card bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
            <CardContent className="p-8">
              <div className="text-center space-y-6">
                <div>
                  <h3 className="text-2xl font-bold mb-2">Reduce CO₂ emissions, stay compliant, and contribute to a sustainable future.</h3>
                  <p className="text-muted-foreground">
                    Your current compliance status is excellent. Continue monitoring and optimizing to maintain leadership in sustainable manufacturing.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button size="lg" className="gap-2">
                    <Download className="h-4 w-4" />
                    Download CO₂ Compliance Report
                  </Button>
                  <Button variant="outline" size="lg">
                    View Detailed Analytics
                  </Button>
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