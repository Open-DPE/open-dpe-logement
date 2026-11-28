import type { Context } from "@open-dpe-logement/client";
import { HardHatIcon, HouseIcon, LightbulbIcon } from "lucide-react";
import type { Fiche } from "@/content/fiches";
import { Contenu, Encadre, Section } from "./blocs";

interface Props {
  fiche: Fiche;
  /** Contexte de calcul du logement affiché, pour « Dans ce logement ». */
  engine?: Context;
}

/**
 * Contenu d'une fiche mémo : l'essentiel, le schéma et sa légende, les
 * chiffres du logement, la notion à retenir, le conseil de chantier, les sources.
 */
export function FicheView({ fiche, engine }: Props) {
  const { essentiel, schema, contexte: Contexte, aRetenir, chantier, sources } = fiche;

  return (
    <Contenu>
      <Section titre="L'essentiel">
        <div className="flex flex-col gap-2">{essentiel}</div>
      </Section>

      {schema && (
        <Section titre="Le schéma">
          <figure className="flex flex-col gap-3">
            <schema.Composant />
            <ol className="list flex flex-col gap-2">
              {schema.legende.map((item, index) => (
                <li key={index} className="flex gap-2">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {index + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
          </figure>
        </Section>
      )}

      {Contexte && engine && (
        <Encadre
          titre="Dans ce logement"
          icone={<HouseIcon className="size-4 text-primary" />}
          className="border-primary/30 bg-primary/5"
        >
          <Contexte engine={engine} />
        </Encadre>
      )}

      <Encadre
        titre={aRetenir.titre}
        icone={<LightbulbIcon className="size-4 text-amber-600" />}
        className="border-amber-300 bg-amber-50"
      >
        {aRetenir.contenu}
      </Encadre>

      {chantier && (
        <Encadre
          titre="Sur le chantier"
          icone={<HardHatIcon className="size-4 text-orange-600" />}
          className="border-orange-200 bg-orange-50/60"
        >
          {chantier}
        </Encadre>
      )}

      <footer className="text-xs text-muted-foreground">
        <p>D'après les fiches mémo FEEBAT (contenu reformulé, schéma redessiné) :</p>
        <ul className="list mt-1">
          {sources.map((source) => (
            <li key={source}>{source}</li>
          ))}
        </ul>
      </footer>
    </Contenu>
  );
}
