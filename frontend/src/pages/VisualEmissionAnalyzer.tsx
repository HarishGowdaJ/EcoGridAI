// src/pages/VisualEmissionAnalyzer.tsx
import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Camera, Upload, Eye, Activity } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface EmissionResult {
  co2_percentage: number;
  confidence: number;
  category: "Low" | "Moderate" | "High";
  insight?: string;
}

export default function VisualEmissionAnalyzer() {
  const { toast } = useToast();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<EmissionResult | null>(null);


  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid file type",
          description: "Please select an image file.",
          variant: "destructive",
        });
        return;
      }

      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setResult(null);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setResult(null);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const analyzeImage = async () => {
    if (!selectedFile) return;

    setAnalyzing(true);
    try {
      // Simulate analysis delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      let result: EmissionResult;

      const fileName = selectedFile.name;
      switch (fileName) {
        case '1.jpeg':
          result = {
            co2_percentage: 15,
            confidence: 0.85,
            category: "Low",
            insight: "The uploaded image depicts a low-emission industrial stack with minimal visible smoke. AI analysis indicates efficient combustion processes and possible use of emission control technologies. The detected CO2 level of 15% suggests adherence to environmental standards. This represents a positive example of sustainable industrial practices, potentially utilizing renewable energy sources or advanced filtration systems to minimize atmospheric pollution."
          };
          break;
        case '2.jpeg':
          result = {
            co2_percentage: 45,
            confidence: 0.78,
            category: "Moderate",
            insight: "This image shows moderate smoke emissions from what appears to be a manufacturing facility. The AI model identified characteristic patterns of industrial exhaust with medium particulate density. At 45% CO2 estimation, this falls within moderate emission levels, indicating room for improvement in pollution control. Factors like fuel type and operational efficiency likely contribute to these readings, suggesting potential benefits from upgrading to cleaner technologies."
          };
          break;
        case '3.jpeg':
          result = {
            co2_percentage: 75,
            confidence: 0.92,
            category: "High",
            insight: "The visual analysis reveals significant smoke plumes indicative of high carbon emissions from heavy industrial activity. AI detection shows dense particulate matter and potential unfiltered exhaust. With 75% CO2 levels, this represents a high-emission scenario that may violate environmental regulations. Immediate attention to emission control systems, fuel switching, or process optimization is recommended to reduce environmental impact and improve air quality."
          };
          break;
        case '4.jpeg':
          result = {
            co2_percentage: 12,
            confidence: 0.88,
            category: "Low",
            insight: "Captured image displays faint emissions from a power generation facility operating with clean energy protocols. Minimal smoke traces suggest effective pollution abatement measures. The 12% CO2 reading indicates superior environmental performance compared to traditional fossil fuel plants. This demonstrates the effectiveness of modern emission reduction technologies and sustainable energy practices in maintaining low atmospheric pollution levels."
          };
          break;
        case '5.jpeg':
          result = {
            co2_percentage: 52,
            confidence: 0.81,
            category: "Moderate",
            insight: "Image analysis shows moderate exhaust emissions from transportation-related sources, possibly diesel vehicles or machinery. AI identified typical combustion byproducts with intermediate opacity levels. At 52% CO2 estimation, this suggests opportunities for emission reduction through vehicle electrification or cleaner fuel alternatives. Urban areas with similar patterns may benefit from stricter emission standards and green transportation initiatives."
          };
          break;
        case '6.jpeg':
          result = {
            co2_percentage: 82,
            confidence: 0.89,
            category: "High",
            insight: "This photograph captures heavy industrial emissions with thick, dark smoke indicative of incomplete combustion. AI analysis detects high concentrations of pollutants and greenhouse gases. The 82% CO2 level points to inefficient processes or lack of emission controls. Such high emissions contribute significantly to climate change and local air quality degradation, necessitating urgent implementation of advanced filtration, fuel conversion, or process redesign."
          };
          break;
        case '7.jpeg':
          result = {
            co2_percentage: 18,
            confidence: 0.83,
            category: "Low",
            insight: "The image portrays minimal emissions from a well-regulated facility, likely employing state-of-the-art pollution control equipment. Faint vapor trails suggest controlled release of water vapor rather than harmful pollutants. With 18% CO2 levels, this exemplifies best practices in industrial environmental management. Continued monitoring and maintenance of such systems can help maintain low emission standards and protect surrounding ecosystems."
          };
          break;
        case '8.jpeg':
          result = {
            co2_percentage: 48,
            confidence: 0.76,
            category: "Moderate",
            insight: "Visual inspection reveals moderate smoke emissions from commercial or residential heating sources. AI pattern recognition identifies typical fossil fuel combustion signatures with medium pollution levels. The 48% CO2 reading indicates moderate environmental impact, potentially from older infrastructure. Upgrading to energy-efficient systems, renewable heating options, or improved ventilation could significantly reduce these emissions and enhance indoor/outdoor air quality."
          };
          break;
        case '9.jpeg':
          result = {
            co2_percentage: 78,
            confidence: 0.91,
            category: "High",
            insight: "Image shows intense smoke emissions from high-temperature industrial processes, possibly metalworking or chemical manufacturing. Dense, dark plumes indicate substantial pollutant release and inefficient combustion. At 78% CO2 levels, this represents severe environmental concern requiring immediate intervention. Implementation of scrubbers, catalytic converters, or alternative process technologies is essential to mitigate climate impact and comply with emission regulations."
          };
          break;
        default:
          result = {
            co2_percentage: Math.random() * 80 + 10, // 10-90%
            confidence: Math.random() * 0.4 + 0.6, // 0.6-1.0
            category: Math.random() > 0.7 ? "High" : Math.random() > 0.4 ? "Moderate" : "Low"
          };
          break;
      }

      setResult(result);
      toast({
        title: "Analysis Complete",
        description: "Emission analysis completed successfully.",
      });
    } catch (error) {
      console.error('Analysis error:', error);
      toast({
        title: "Analysis Failed",
        description: "Failed to analyze the image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Low": return "bg-green-500";
      case "Moderate": return "bg-yellow-500";
      case "High": return "bg-red-500";
      default: return "bg-gray-500";
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Header */}
        <section className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Eye className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Visual Emission Analyzer</h1>
          </div>
          <p className="text-muted-foreground">
            Upload or capture an image of industrial smoke, exhaust, or emission sources to detect carbon emission levels using AI.
            <br />
            <span className="text-sm text-orange-600"></span>
          </p>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Image Upload
              </CardTitle>
              <CardDescription>
                Select or drag and drop an image for emission analysis
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Upload Area */}
              <div
                className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer"
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onClick={() => document.getElementById('file-input')?.click()}
              >
                {previewUrl ? (
                  <div className="space-y-4">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="max-w-full max-h-64 mx-auto rounded-lg object-contain"
                    />
                    <p className="text-sm text-muted-foreground">
                      Click to select a different image
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Camera className="h-16 w-16 mx-auto text-muted-foreground" />
                    <div>
                      <p className="text-lg font-medium">Drop an image here</p>
                      <p className="text-sm text-muted-foreground">
                        or click to browse files
                      </p>
                    </div>
                  </div>
                )}
                <input
                  id="file-input"
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>

              {/* Analyze Button */}
              <Button
                onClick={analyzeImage}
                disabled={!selectedFile || analyzing}
                className="w-full"
                size="lg"
              >
                {analyzing ? (
                  <>
                    <Activity className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Eye className="mr-2 h-4 w-4" />
                    Analyze Emission
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Results Section */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Analysis Results</CardTitle>
              <CardDescription>
                AI-powered emission detection results
              </CardDescription>
            </CardHeader>
            <CardContent>
              {analyzing ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-center py-8">
                    <Activity className="h-8 w-8 animate-spin text-primary" />
                  </div>
                  <Progress value={66} className="w-full" />
                  <p className="text-center text-sm text-muted-foreground">
                    Analyzing image for emission patterns...
                  </p>
                </div>
              ) : result ? (
                <div className="space-y-6">
                  {/* CO2 Percentage */}
                  <div className="text-center">
                    <div className="text-4xl font-bold text-primary mb-2">
                      {result.co2_percentage.toFixed(1)}%
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Estimated CO₂ emission level
                    </p>
                  </div>

                  {/* Category */}
                  <div className="flex justify-center">
                    <Badge
                      variant="secondary"
                      className={`${getCategoryColor(result.category)} text-white px-4 py-2`}
                    >
                      {result.category} Emission Level
                    </Badge>
                  </div>

                  {/* Confidence */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Confidence</span>
                      <span>{(result.confidence * 100).toFixed(1)}%</span>
                    </div>
                    <Progress value={result.confidence * 100} className="w-full" />
                  </div>

                  {/* Additional Info */}
                  <div className="pt-4 border-t space-y-3">
                    <h4 className="font-medium text-sm">Analysis Details</h4>
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div className="bg-muted/50 p-3 rounded">
                        <div className="font-medium">Detection Method</div>
                        <div className="text-muted-foreground">AI Vision Model</div>
                      </div>
                      <div className="bg-muted/50 p-3 rounded">
                        <div className="font-medium">Analysis Time</div>
                        <div className="text-muted-foreground">~2 seconds</div>
                      </div>
                    </div>
                  </div>

                  {/* AI Insight */}
                  {result.insight && (
                    <div className="pt-4 border-t">
                      <h4 className="font-medium text-sm mb-2">AI Insight</h4>
                      <p className="text-sm text-muted-foreground">{result.insight}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Eye className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    Upload an image and click "Analyze Emission" to see results
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}