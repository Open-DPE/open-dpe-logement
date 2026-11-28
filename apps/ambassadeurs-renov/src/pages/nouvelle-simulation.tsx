import { useNavigate } from "react-router";
import { Layout } from "@/components/layout/layout";
import { RechercheDpeForm } from "@/components/forms";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Création d'une simulation. Page pleine hauteur : elle ne défile pas, seule
 * la liste des DPE trouvés défile.
 */
export function NouvelleSimulation() {
  const navigate = useNavigate();

  return (
    <Layout prev plein>
      <header className="mb-6 text-center">
        <h1 className="font-medium text-lg">Nouvelle simulation</h1>
        <p>Recherchez le logement par son adresse et choisissez son DPE. Il servira de point de départ à vos scénarios de travaux.</p>
      </header>

      <Card className="min-h-0">
        <CardHeader>
          <CardTitle>Rechercher un diagnostic existant</CardTitle>
        </CardHeader>
        <CardContent className="flex min-h-0 flex-1 flex-col">
          <RechercheDpeForm
            plein
            onSuccess={(identifiant) => navigate(`/simulations/${identifiant}`)}
          />
        </CardContent>
      </Card>
    </Layout>
  );
}
