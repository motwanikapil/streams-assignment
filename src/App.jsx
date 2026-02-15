import React, { useState, useEffect } from "react";
import { SanctionsProvider } from "./context/SanctionsContext";
import Navigation from "./components/Navigation";
import ScreeningForm from "./components/ScreeningForm";
import SanctionsList from "./components/SanctionsList";
import ScreeningHistory from "./components/ScreeningHistory";
import BatchScreen from "./components/BatchScreen";
import StatisticsDashboard from "./components/StatisticsDashboard";
import "./App.css";

const AppContent = () => {
  const [activeTab, setActiveTab] = useState("screen");

  const renderActiveComponent = () => {
    switch (activeTab) {
      case "screen":
        return <ScreeningForm />;
      case "list":
        return <SanctionsList />;
      case "history":
        return <ScreeningHistory />;
      case "batch":
        return <BatchScreen />;
      case "dashboard":
        return <StatisticsDashboard />;
      default:
        return <ScreeningForm />;
    }
  };

  return (
    <div className="app">
      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="main-content">{renderActiveComponent()}</main>
    </div>
  );
};

function App() {
  return (
    <SanctionsProvider>
      <AppContent />
    </SanctionsProvider>
  );
}

export default App;
