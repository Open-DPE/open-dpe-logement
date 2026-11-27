import { type Context, common, enveloppe, generateur as gen } from "@open-dpe-logement/client";
import { Terme } from "@/components/fiche/terme";
import { Enum } from "@/components/web-components";
import { deperditions, principal, uMoyen } from "@/content/fiches/calculs";
import { arrondi, decimal, pourcent } from "@/content/fiches/format";

/**
 * Blocs « Dans ce logement » des gestes de travaux : ils décrivent l'état
 * initial du logement sur lequel porte le geste.
 */

type Props = { engine: Context };

/** Confort d'été du logement, null s'il n'est pas applicable (DPE immeuble). */
const confortEte = (engine: Context) =>
  engine.applicable("enveloppe . confort ete") ? engine.evalue("enveloppe . confort ete") : null;

/** Part d'un poste dans les déperditions, et U moyen des parois concernées. */
function Poste({
  engine,
  libelle,
  valeur,
  type,
}: Props & { libelle: string; valeur: number; type: Parameters<typeof uMoyen>[1] }) {
  const { total } = deperditions(engine);
  const u = uMoyen(engine, type);

  if (valeur <= 0) return <p>Ce logement n'a pas de {libelle} déperditifs : ce geste n'aura pas d'effet.</p>;

  return (
    <ul className="list">
      <li>
        Les {libelle} représentent <b>{pourcent(valeur, total)} %</b> des déperditions du logement (
        {arrondi(valeur)} sur {arrondi(total)} <Terme id="w-k">W/K</Terme>).
      </li>
      {u !== null && (
        <li>
          <Terme id="u">U</Terme> moyen actuel : <b>{decimal(u)} W/(m².K)</b>. Plus il est élevé, plus le gain
          de ce geste sera important.
        </li>
      )}
    </ul>
  );
}

export function ContexteIsolationMurs({ engine }: Props) {
  return <Poste engine={engine} libelle="murs" valeur={deperditions(engine).murs} type="mur" />;
}

export function ContexteIsolationPlanchersBas({ engine }: Props) {
  return <Poste engine={engine} libelle="planchers bas" valeur={deperditions(engine).planchers} type="plancher_bas" />;
}

export function ContexteIsolationPlanchersHauts({ engine }: Props) {
  return <Poste engine={engine} libelle="planchers hauts" valeur={deperditions(engine).toiture} type="plancher_haut" />;
}

export function ContexteIsolationBaies({ engine }: Props) {
  return <Poste engine={engine} libelle="fenêtres et portes-fenêtres" valeur={deperditions(engine).baies} type="baie" />;
}

export function ContexteIsolationPortes({ engine }: Props) {
  return <Poste engine={engine} libelle="portes" valeur={deperditions(engine).portes} type="porte" />;
}

export function ContexteProtectionSolaire({ engine }: Props) {
  const { baies } = engine.situation.enveloppe;
  const sansFermeture = baies.filter((b) => b.type_fermeture === enveloppe.baie.TypeFermeture.sans_fermeture).length;

  return (
    <ul className="list">
      {confortEte(engine) && (
        <li>
          <Terme id="confort-ete">Confort d'été</Terme> actuel :{" "}
          <b><Enum name="enveloppe:confort-ete" value={confortEte(engine)} /></b>.
        </li>
      )}
      {baies.length > 0 && (
        <li>
          <b>{sansFermeture}</b> baie{sansFermeture > 1 ? "s" : ""} sur {baies.length} n'
          {sansFermeture > 1 ? "ont" : "a"} aucune fermeture (volet, store).
        </li>
      )}
    </ul>
  );
}

/** Efficacité d'un générateur de chauffage : SCOP ou rendement. */
function efficaciteChauffage(engine: Context, g: gen.GenerateurChauffage): string | null {
  if (engine.applicable("chauffage . generateur . scop", g))
    return `SCOP ${decimal(engine.evalue("chauffage . generateur . scop", g), 1)}`;
  if (engine.applicable("generateur . rpn", g))
    return `rendement ${decimal(engine.evalue("generateur . rpn", g) * 100, 1)} %`;
  return null;
}

/** Efficacité d'un générateur d'eau chaude : COP ou rendement. */
function efficaciteEcs(engine: Context, g: gen.GenerateurEcs): string | null {
  if (engine.applicable("ecs . generateur . cop", g))
    return `COP ${decimal(engine.evalue("ecs . generateur . cop", g), 1)}`;
  if (engine.applicable("generateur . rpn", g))
    return `rendement ${decimal(engine.evalue("generateur . rpn", g) * 100, 1)} %`;
  return null;
}

export function ContexteChauffage({ engine }: Props) {
  const cef = engine.evalue("diagnostic . cef");
  const actuel = principal<gen.GenerateurChauffage>(engine, "chauffage", engine.situation.chauffage.installations);
  if (!actuel) return null;
  const efficacite = efficaciteChauffage(engine, actuel.generateur);

  return (
    <ul className="list">
      <li>
        Chauffage actuel : <b>{actuel.generateur.description}</b>
        {efficacite && <> ({efficacite})</>}, énergie{" "}
        <b><Enum name="energie" value={actuel.generateur.energie} /></b>.
      </li>
      <li>
        Le chauffage représente <b>{pourcent(cef.chauffage?.total ?? 0, cef.total)} %</b> de l'énergie finale
        consommée par le logement.
      </li>
    </ul>
  );
}

export function ContexteEcs({ engine }: Props) {
  const cef = engine.evalue("diagnostic . cef");
  const actuel = principal<gen.GenerateurEcs>(engine, "ecs", engine.situation.ecs.installations);
  if (!actuel) return null;
  const efficacite = efficaciteEcs(engine, actuel.generateur);

  return (
    <ul className="list">
      <li>
        Production actuelle : <b>{actuel.generateur.description}</b>
        {efficacite && <> ({efficacite})</>}, énergie{" "}
        <b><Enum name="energie" value={actuel.generateur.energie} /></b>.
      </li>
      <li>
        L'eau chaude représente <b>{pourcent(cef.ecs?.total ?? 0, cef.total)} %</b> de l'énergie finale
        consommée par le logement.
      </li>
    </ul>
  );
}

export function ContexteRefroidissement({ engine }: Props) {
  const actuel = principal<gen.GenerateurRefroidissement>(
    engine,
    "refroidissement",
    engine.situation.refroidissement.installations,
  );
  const valeur = confortEte(engine);
  const confort = valeur ? <Enum name="enveloppe:confort-ete" value={valeur} /> : "non évalué";

  if (!actuel)
    return (
      <p>
        Le logement n'est pas climatisé : ce geste <b>ajoute</b> une consommation d'électricité. Confort d'été
        actuel : <b>{confort}</b>. S'il est bon ou moyen, les solutions passives suffisent souvent.
      </p>
    );

  return (
    <p>
      Climatisation actuelle : <b>{actuel.generateur.description}</b>,{" "}
      <Terme id="eer">EER</Terme> {decimal(engine.evalue("refroidissement . generateur . eer", actuel.generateur), 1)}.
      Confort d'été : <b>{confort}</b>.
    </p>
  );
}

export function ContexteVentilation({ engine }: Props) {
  const { renouvellementAir, total } = deperditions(engine);
  const { installations } = engine.situation.ventilation;

  return (
    <ul className="list">
      {installations.length > 0 && (
        <li>
          {/* Type plutôt que description : la description d'origine est souvent « Non renseigné » */}
          Ventilation actuelle :{" "}
          {installations.map((i, index) => (
            <span key={i.reference}>
              {index > 0 && ", "}
              <b><Enum name="ventilation:installation:type" value={i.type} /></b>
            </span>
          ))}
          .
        </li>
      )}
      <li>
        Le <Terme id="renouvellement-air">renouvellement d'air</Terme> représente{" "}
        <b>{pourcent(renouvellementAir, total)} %</b> des déperditions ({arrondi(renouvellementAir)} W/K).
      </li>
    </ul>
  );
}

export function ContexteProduction({ engine }: Props) {
  const cef = engine.evalue("diagnostic . cef");
  // Électricité consommée, tous usages confondus
  const electricite = Object.values(common.Usage).reduce(
    (acc, usage) => acc + (cef[usage]?.[common.Energie.electricite] ?? 0),
    0,
  );

  return (
    <p>
      Le logement consomme <b>{arrondi(electricite)} kWh</b> d'électricité par an : c'est la part que des
      panneaux photovoltaïques peuvent couvrir, quand ils produisent au moment où le logement consomme.
    </p>
  );
}
