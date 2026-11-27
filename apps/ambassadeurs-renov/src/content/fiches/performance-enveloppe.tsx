import { Terme } from "@/components/fiche/terme";
import { SchemaEnveloppe } from "@/components/fiche/schemas/schema-enveloppe";
import { ContextePerformanceEnveloppe } from "./performance-enveloppe.contexte";
import type { Fiche } from "./types";

export const performanceEnveloppe: Fiche = {
  titre: "Performance de l'enveloppe",
  essentiel: (
    <>
      <p>
        L'enveloppe, c'est tout ce qui sépare l'intérieur de l'extérieur : toiture, murs, planchers et
        menuiseries. Plus elle est isolée, moins le logement perd de chaleur en hiver : l'
        <Terme id="ubat">Ubat</Terme> mesure cette performance.
      </p>
      <p>
        En été, elle doit au contraire empêcher la chaleur d'entrer. Le{" "}
        <Terme id="confort-ete">confort d'été</Terme> dépend des <b>protections solaires</b>, de l'
        <Terme id="inertie">inertie</Terme> des matériaux et de l'isolation de la <b>toiture</b>, la paroi la
        plus exposée au soleil.
      </p>
    </>
  ),
  schema: {
    Composant: SchemaEnveloppe,
    legende: [
      <>
        <b>Isolation continue</b> de la toiture, des murs et du plancher : elle freine les échanges de
        chaleur, en hiver comme en été.
      </>,
      <>
        <b>Protection solaire extérieure</b> (volet, brise-soleil) : elle arrête les rayons avant qu'ils ne
        traversent la vitre.
      </>,
      <>
        <b>Inertie</b> : un mur lourd stocke la chaleur de la journée et la restitue la nuit, quand on peut
        aérer.
      </>,
    ],
  },
  contexte: ContextePerformanceEnveloppe,
  aRetenir: {
    titre: "La règle d'or",
    contenu: (
      <p>
        <b>L'enveloppe d'abord</b> : quand on a le choix, on isole avant de changer les équipements. Un
        logement bien isolé a besoin d'un chauffage moins puissant, donc moins cher à l'achat comme à
        l'usage.
      </p>
    ),
  },
  chantier: (
    <p>
      Avant de proposer une climatisation, pensez aux solutions passives : <b>occultations</b> (volets,
      brise-soleil), <b>ventilation nocturne</b> et inertie. Une VMC double flux avec <b>by-pass</b> fait
      entrer l'air frais de la nuit.
    </p>
  ),
  sources: [
    "M0.1.3 — Associer la performance énergétique aux principes passifs et actifs",
    "M1.3.1 — Le comportement bioclimatique d'un bâtiment",
    "M1.3.4 — Le rafraîchissement naturel",
  ],
};
