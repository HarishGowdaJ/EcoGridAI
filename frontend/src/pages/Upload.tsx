import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Upload as UploadIcon, FileText, Download, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Upload() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState<any>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setResults(null);
    }
  };

  const handleUpload = () => {
    if (!file) return;
    
    setAnalyzing(true);
    
    // Simulate analysis
    setTimeout(() => {
      setResults({
        totalRows: 1000,
        avgEmissions: 12.3,
        maxEmissions: 18.5,
        anomalyCount: 23,
        avgCaptured: 8.7,
      });
      setAnalyzing(false);
      toast({
        title: "Analysis Complete",
        description: "Your data has been successfully analyzed",
      });
    }, 2000);
  };

  const sampleData = [
    { timestamp: "2025-01-01 00:00", fuelFlow: 120, boilerLoad: 300, temp: 25, capture: true, predicted: 8.5, avoided: 150 },
    { timestamp: "2025-01-01 01:00", fuelFlow: 115, boilerLoad: 285, temp: 24, capture: true, predicted: 8.2, avoided: 145 },
    { timestamp: "2025-01-01 02:00", fuelFlow: 118, boilerLoad: 295, temp: 26, capture: true, predicted: 8.4, avoided: 148 },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 gradient-text">Upload & Analyze</h1>
          <p className="text-muted-foreground">Batch process operational logs for comprehensive analysis</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Upload Section */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Upload CSV File</CardTitle>
              <CardDescription>Upload your operational logs for analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div
                  className="border-2 border-dashed border-border rounded-xl p-12 text-center hover:border-primary/50 transition-colors cursor-pointer"
                  onClick={() => document.getElementById("file-upload")?.click()}
                >
                  <UploadIcon className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground mb-2">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-muted-foreground">
                    CSV files only (Max 10MB)
                  </p>
                  <input
                    id="file-upload"
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>

                {file && (
                  <div className="flex items-center gap-3 p-4 rounded-lg bg-primary/10 border border-primary/50">
                    <FileText className="h-5 w-5 text-primary" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {(file.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  </div>
                )}

                <Button
                  onClick={handleUpload}
                  disabled={!file || analyzing}
                  className="w-full"
                >
                  {analyzing ? "Analyzing..." : "Analyze Data"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Sample Format */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Required CSV Format</CardTitle>
              <CardDescription>Your CSV should include these columns</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-card/50 border border-border/50">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">• timestamp</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">• fuel_flow</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">• boiler_load</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">• temperature</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">• capture_flag</span>
                    </div>
                  </div>
                </div>

                <Button variant="outline" className="w-full">
                  <Download className="mr-2 h-4 w-4" />
                  Download Sample CSV
                </Button>

                <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-500/10 border border-blue-500/50">
                  <AlertCircle className="h-5 w-5 text-blue-500 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-blue-500 mb-1">Pro Tip</p>
                    <p className="text-muted-foreground">
                      Ensure all numeric values are properly formatted and timestamps follow ISO 8601 standard
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Results */}
        {results && (
          <div className="space-y-6 animate-scale-in">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Analysis Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div className="p-4 rounded-lg bg-card/50 border border-border/50">
                    <div className="text-sm text-muted-foreground mb-1">Total Records</div>
                    <div className="text-2xl font-bold">{results.totalRows}</div>
                  </div>
                  <div className="p-4 rounded-lg bg-card/50 border border-border/50">
                    <div className="text-sm text-muted-foreground mb-1">Avg Emissions</div>
                    <div className="text-2xl font-bold text-emission">{results.avgEmissions}%</div>
                  </div>
                  <div className="p-4 rounded-lg bg-card/50 border border-border/50">
                    <div className="text-sm text-muted-foreground mb-1">Peak Emission</div>
                    <div className="text-2xl font-bold text-emission">{results.maxEmissions}%</div>
                  </div>
                  <div className="p-4 rounded-lg bg-card/50 border border-border/50">
                    <div className="text-sm text-muted-foreground mb-1">Anomalies</div>
                    <div className="text-2xl font-bold text-yellow-500">{results.anomalyCount}</div>
                  </div>
                  <div className="p-4 rounded-lg bg-card/50 border border-border/50">
                    <div className="text-sm text-muted-foreground mb-1">Avg Captured</div>
                    <div className="text-2xl font-bold text-primary">{results.avgCaptured}%</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Analyzed Data Preview</CardTitle>
                  <Button variant="outline" size="sm">
                    <Download className="mr-2 h-4 w-4" />
                    Download Results
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left p-3 font-medium text-muted-foreground">Timestamp</th>
                        <th className="text-left p-3 font-medium text-muted-foreground">Fuel Flow</th>
                        <th className="text-left p-3 font-medium text-muted-foreground">Load (MW)</th>
                        <th className="text-left p-3 font-medium text-muted-foreground">Temp</th>
                        <th className="text-left p-3 font-medium text-muted-foreground">Capture</th>
                        <th className="text-left p-3 font-medium text-muted-foreground">Predicted CO₂</th>
                        <th className="text-left p-3 font-medium text-muted-foreground">Avoided (kg)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sampleData.map((row, i) => (
                        <tr key={i} className="border-b border-border/50">
                          <td className="p-3">{row.timestamp}</td>
                          <td className="p-3">{row.fuelFlow}</td>
                          <td className="p-3">{row.boilerLoad}</td>
                          <td className="p-3">{row.temp}°C</td>
                          <td className="p-3">
                            <span className={`px-2 py-1 rounded-full text-xs ${row.capture ? 'bg-primary/20 text-primary' : 'bg-muted'}`}>
                              {row.capture ? 'ON' : 'OFF'}
                            </span>
                          </td>
                          <td className="p-3 font-medium text-primary">{row.predicted}%</td>
                          <td className="p-3 font-medium">{row.avoided}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
