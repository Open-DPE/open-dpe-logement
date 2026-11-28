import { CircleQuestionMarkIcon, LightbulbIcon } from "lucide-react";
import { Contenu, Encadre, Section } from "@/components/fiche/blocs";
import { Panneau } from "@/components/fiche/panneau";

const ETAPES = [
  {
    titre: "Retrouvez le DPE du logement",
    texte: "Recherchez le logement par son adresse et choisissez son diagnostic dans la base de l'ADEME.",
  },
  {
    titre: "Composez des scénarios de travaux",
    texte: "Isolation, fenêtres, chauffage, ventilation… Chaque scénario combine les gestes de votre choix.",
  },
  {
    titre: "Comparez avant et après travaux",
    texte: "Étiquettes, consommations, émissions et déperditions sont recalculées pour chaque scénario.",
  },
  {
    titre: "Partagez la simulation",
    texte: "Un lien suffit pour la transmettre à un formateur, un collègue ou un client.",
  },
];

/** « Comment ça marche ? » : présentation de l'application, au design des fiches. */
export function Aide() {
  return (
    <Panneau
      sousTitre="Aide"
      titre="Comment ça marche ?"
      trigger={
        <button type="button" aria-label="Comment ça marche ?" className="rounded-md p-1 outline-none focus-visible:ring-3 focus-visible:ring-white/60">
          <CircleQuestionMarkIcon size={20} />
        </button>
      }
    >
      <Contenu>
        <Section titre="L'essentiel">
          <p>
            Ambassadeur Rénov' permet d'évaluer l'effet d'un projet de rénovation sur la <b>performance
            énergétique</b> et les <b>émissions de CO₂</b> d'un logement, à partir de son DPE existant.
          </p>
        </Section>

        <Section titre="En quatre étapes">
          <ol className="list flex flex-col gap-3">
            {ETAPES.map((etape, index) => (
              <li key={etape.titre} className="flex gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  {index + 1}
                </span>
                <span>
                  <b>{etape.titre}</b>
                  <br />
                  {etape.texte}
                </span>
              </li>
            ))}
          </ol>
        </Section>

        <Encadre
          titre="À retenir"
          icone={<LightbulbIcon className="size-4 text-amber-600" />}
          className="border-amber-300 bg-amber-50"
        >
          <p>
            Les calculs suivent la méthode officielle du DPE (3CL-DPE 2021), avec un climat et une occupation
            conventionnels. Ce sont des <b>estimations</b> : elles ne remplacent pas un DPE établi par un
            diagnostiqueur certifié.
          </p>
        </Encadre>
      </Contenu>
    </Panneau>
  );
}
