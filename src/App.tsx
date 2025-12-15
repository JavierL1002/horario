import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { AuthGate } from "@/components/auth/AuthGate";
import Dashboard from "./pages/Dashboard";
import ResearchLab from "./pages/ResearchLab";
import Library from "./pages/Library";
import University from "./pages/University";
import EnglishHub from "./pages/EnglishHub";
import Tasks from "./pages/Tasks";
import Statistics from "./pages/Statistics";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/research" element={<ResearchLab />} />
      <Route path="/library" element={<Library />} />
      <Route path="/university" element={<University />} />
      <Route path="/english" element={<EnglishHub />} />
      <Route path="/tasks" element={<Tasks />} />
      <Route path="/stats" element={<Statistics />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <div className="dark">
            <AuthGate>
              <MainLayout>
                <AppRoutes />
              </MainLayout>
            </AuthGate>
          </div>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
