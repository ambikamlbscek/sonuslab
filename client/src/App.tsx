import { Route, Router as WouterRouter, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import AppShell from "./components/AppShell";
import { AnnouncerProvider } from "./components/announcer";
import { SettingsProvider } from "./lib/settings";
import HomePage from "./pages/Home";
import TutorPage from "./pages/Tutor";
import LabPage from "./pages/Lab";
import ProgressPage from "./pages/Progress";
import SettingsPage from "./pages/Settings";
import HelpPage from "./pages/Help";
import NotFound from "./pages/NotFound";

// Hosting may serve the app from a subpath (GitHub Pages project sites use
// /<repo>/). Vite's BASE_URL carries that prefix, and wouter needs it stripped
// of its trailing slash so links and route matching line up.
const routerBase = import.meta.env.BASE_URL.replace(/\/$/, "") || undefined;

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/tutor" component={TutorPage} />
      <Route path="/lab" component={LabPage} />
      <Route path="/progress" component={ProgressPage} />
      <Route path="/help" component={HelpPage} />
      <Route path="/settings" component={SettingsPage} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <WouterRouter base={routerBase}>
        <SettingsProvider>
          <AnnouncerProvider>
            <AppShell>
              <Router />
            </AppShell>
          </AnnouncerProvider>
        </SettingsProvider>
      </WouterRouter>
    </ErrorBoundary>
  );
}

export default App;
