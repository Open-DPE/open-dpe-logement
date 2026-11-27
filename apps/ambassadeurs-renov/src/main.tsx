import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { Home } from "./pages/home";
import { NouvelleSimulation } from "./pages/nouvelle-simulation";
import { ImportSimulation } from "./pages/import-simulation";
import { CalculError, Simulation, SimulationError, SimulationFallback } from "./pages/simulation";
import { SituationInitiale } from "./pages/simulation/situation-initiale";
import { NouveauScenario } from "./pages/simulation/nouveau-scenario";
import { ScenarioPage } from "./pages/simulation/scenario";
import { GestesScenario } from "./pages/simulation/gestes-scenario";
import { Ressources } from "./pages/ressources";
import { MentionsLegales } from "./pages/mentions-legales";
import { NotFound } from "./pages/404";
import { SIMULATION_ROUTE_ID, shouldRevalidateSimulation, simulationLoader } from "./loaders/simulation";

import "@open-dpe-logement/web-components";
import "./index.css";

const router = createBrowserRouter([
  {
    path: "/",
    Component: Home,
  },
  {
    path: "/simulations",
    Component: NouvelleSimulation,
  },
  {
    // Route statique : prioritaire sur `/simulations/:numero`
    path: "/simulations/import",
    Component: ImportSimulation,
  },
  {
    id: SIMULATION_ROUTE_ID,
    path: "/simulations/:numero",
    loader: simulationLoader,
    shouldRevalidate: shouldRevalidateSimulation,
    Component: Simulation,
    HydrateFallback: SimulationFallback,
    ErrorBoundary: SimulationError,
    children: [
      {
        // Erreurs de calcul affichées dans la page, sous les onglets
        ErrorBoundary: CalculError,
        children: [
          { index: true, Component: SituationInitiale },
          { path: "scenarios", Component: NouveauScenario },
          { path: "scenarios/:scenario", Component: ScenarioPage },
          { path: "scenarios/:scenario/gestes", Component: GestesScenario },
        ],
      },
    ],
  },
  {
    path: "/ressources",
    Component: Ressources,
  },
  {
    path: "/mentions-legales",
    Component: MentionsLegales,
  },
  {
    path: "*",
    Component: NotFound,
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
