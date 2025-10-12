import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import Dashboard from "./pages/Dashboard";
import Auth from "./pages/Auth";
import Trends from "./pages/Trends";
import Suggestions from "./pages/Suggestions";
import Upload from "./pages/Upload";
import Profile from "./pages/Profile";
import EnvironmentalData from "./pages/EnvironmentalData";
import CO2ComplianceTracker from "./pages/CO2CompilanceTracker";
import VisualEmissionAnalyzer from "./pages/VisualEmissionAnalyzer";
import HighImpactAreas from "./pages/HighImpactAreas";
import RealTimeMonitoring from "./pages/RealTimeMonitoring";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/trends" element={<Trends />} />
            <Route path="/suggestions" element={<Suggestions />} />
            <Route path="/upload" element={<Upload />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/environmental-data" element={<EnvironmentalData />} />
            <Route path="/co2-compliance-tracker" element={<CO2ComplianceTracker />} />
            <Route path="/visual-emission-analyzer" element={<VisualEmissionAnalyzer />} />
            <Route path="/high-impact-areas" element={<HighImpactAreas />} />
            <Route path="/real-time-monitoring" element={<RealTimeMonitoring />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
