import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";

// 홈 외 페이지는 방문할 때만 내려받는다 (초기 JS 축소)
const NotFound = lazy(() => import("@/pages/NotFound"));
const Contest = lazy(() => import("@/pages/Contest"));
const Schedule = lazy(() => import("./pages/Schedule"));
const McMySchedule = lazy(() => import("./pages/McMySchedule"));
const SingerMySchedule = lazy(() => import("./pages/SingerMySchedule"));
const MyWedding = lazy(() => import("./pages/MyWedding"));
const PerformanceSchedule = lazy(() => import("./pages/PerformanceSchedule"));
const WeekendPerformance = lazy(() => import("./pages/WeekendPerformance"));
const AiScript = lazy(() => import("./pages/AiScript"));
const AudioStudio = lazy(() => import("./pages/AudioStudio"));
// 하단 상담 위젯은 스크롤 후에 나타나므로 첫 화면 이후에 불러온다
const AiConsultWidget = lazy(() => import("./components/AiConsultWidget"));

function Router() {
  return (
    <Suspense fallback={null}>
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/contest"} component={Contest} />
      <Route path={"/schedule"} component={Schedule} />
      <Route path={"/mclist"} component={McMySchedule} />
      <Route path={"/songlist"} component={SingerMySchedule} />
      <Route path={"/mywedding"} component={MyWedding} />
      <Route path={"/performance-schedule"} component={PerformanceSchedule} />
      <Route path={"/weekend-performance"} component={WeekendPerformance} />
      <Route path={"/ai-script"} component={AiScript} />
      <Route path={"/audio"} component={AudioStudio} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
    </Suspense>
  );
}

function App() {
  const [location] = useLocation();
  const isAiScript = location === "/ai-script";
  const isAudioStudio = location === "/audio";
  const isMcMySchedule = location === "/mclist";
  const isSingerMySchedule = location === "/songlist";
  const isMyWedding = location === "/mywedding";
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
          {!isAiScript && !isAudioStudio && !isMcMySchedule && !isSingerMySchedule && !isMyWedding && (
            <Suspense fallback={null}>
              <AiConsultWidget bottomOffset={88} showAfterScroll />
            </Suspense>
          )}
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
