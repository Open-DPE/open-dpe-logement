import { NavLink } from "react-router";
import { Layout } from "@/components/layout/layout";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator"

/** Page introuvable, avec l'en-tête et la navigation de l'application. */
export function NotFound() {
  return (
    <Layout>
      <section className="flex flex-col items-center gap-6 py-16">
        <div className="grid grid-flow-col items-center gap-6 justify-center">
          <h1 className="text-xl font-medium">404</h1>
          <Separator orientation="vertical" />
          <p className="text-md">Page non trouvée</p>
        </div>
        <Button variant="outline" asChild>
          <NavLink to="/">Retour à l'accueil</NavLink>
        </Button>
      </section>
    </Layout>
  )
}
