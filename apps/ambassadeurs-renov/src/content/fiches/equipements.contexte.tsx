import { type Context, generateur as gen } from "@open-dpe-logement/client";
import type { ReactNode } from "react";
import { Terme } from "@/components/fiche/terme";
import { principal } from "./calculs";
import { decimal, pourcent } from "./format";

/** Lecture de l'efficacité d'un générateur : COP/SCOP ou rendement. */
function efficacite(cop: number | null, rpn: number | null, libelle: "COP" | "SCOP"): ReactNode {
  if (cop !== null)
    return (
      <>
        Avec un <Terme id="cop">{libelle}</Terme> de <b>{decimal(cop, 1)}</b>, il fournit {decimal(cop, 1)} kWh de chaleur
        pour 1 kWh d'électricité.
      </>
    );
  if (rpn !== null)
    return (
      <>
        Avec un <Terme id="rendement">rendement</Terme> de <b>{decimal(rpn * 100, 1)} %</b> à pleine charge, environ{" "}
        {Math.max(0, Math.round((1 - rpn) * 100))} kWh sur 100 kWh de combustible sont perdus.
      </>
    );
  return null;
}

/** « Dans ce logement » : générateurs principaux de chauffage et d'eau chaude. */
export function ContexteEquipements({ engine }: { engine: Context }) {
  const { situation, applicable, evalue } = engine;
  const diagnostic = evalue("diagnostic . cef");

  const chauffage = principal<gen.GenerateurChauffage>(engine, "chauffage", situation.chauffage.installations);
  const ecs = principal<gen.GenerateurEcs>(engine, "ecs", situation.ecs.installations);

  // Indicateurs du moteur : valeur déclarée, à défaut forfaitaire
  const copChauffage = (g: gen.GenerateurChauffage) =>
    applicable("chauffage . generateur . scop", g) ? evalue("chauffage . generateur . scop", g) : null;
  const copEcs = (g: gen.GenerateurEcs) =>
    applicable("ecs . generateur . cop", g) ? evalue("ecs . generateur . cop", g) : null;
  const rpn = (g: gen.Generateur) =>
    applicable("generateur . rpn", g) ? evalue("generateur . rpn", g) : null;

  return (
    <ul className="list">
      {chauffage && (
        <li>
          Chauffage principal : <b>{chauffage.generateur.description}</b>, soit{" "}
          {pourcent(chauffage.cef, diagnostic.chauffage?.total ?? 0)} % de la consommation de chauffage.{" "}
          {efficacite(copChauffage(chauffage.generateur), rpn(chauffage.generateur), "SCOP")}
        </li>
      )}
      {ecs && (
        <li>
          Eau chaude : <b>{ecs.generateur.description}</b>.{" "}
          {efficacite(copEcs(ecs.generateur), rpn(ecs.generateur), "COP")}
        </li>
      )}
    </ul>
  );
}
