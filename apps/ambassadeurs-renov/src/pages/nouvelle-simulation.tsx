import { useNavigate } from "react-router";
import { Layout } from "@/components/layout/layout";
import { RechercheDpeForm } from "@/components/forms";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function NouvelleSimulation() {
  const navigate = useNavigate();

  return (
    <Layout prev>
      <header className="mb-8 text-center">
        <h1 className="font-medium text-lg">Nouvelle simulation</h1>
        <p>Recherchez le logement par son adresse et choisissez son DPE. Il servira de point de départ à vos scénarios de travaux.</p>
      </header>

      {/* overflow-visible : le pied du formulaire de recherche est collant */}
          <Card className="overflow-visible">
        <CardHeader>
          <CardTitle>Rechercher un Diagnostic de Performance Énergétique (DPE) existant</CardTitle>
        </CardHeader>
        <CardContent>
          <RechercheDpeForm
            onSuccess={(identifiant) => navigate(`/simulations/${identifiant}`, { viewTransition: true })}
          />
        </CardContent>
      </Card>
    </Layout>
  );
}
