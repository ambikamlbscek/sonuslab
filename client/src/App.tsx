import { Route, Switch } from "wouter";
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
      <SettingsProvider>
        <AnnouncerProvider>
          <AppShell>
            <Router />
          </AppShell>
        </AnnouncerProvider>
      </SettingsProvider>
    </ErrorBoundary>
  );
}

export default App;
