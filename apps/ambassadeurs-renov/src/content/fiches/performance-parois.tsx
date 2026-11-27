import { Terme } from "@/components/fiche/terme";
import { SchemaParoi } from "@/components/fiche/schemas/schema-paroi";
import { ContextePerformanceParois } from "./performance-parois.contexte";
import type { Fiche } from "./types";

export const performanceParois: Fiche = {
  titre: "Performance des parois",
  essentiel: (
    <>
      <p>
        Une paroi est faite d'une <b>structure</b> (béton, brique, pierre, bois…) et, le plus souvent, d'un{" "}
        <b>isolant</b> posé à l'intérieur, à l'extérieur ou dans l'épaisseur du mur.
      </p>
      <p>
        Chaque matériau freine plus ou moins la chaleur : c'est sa <Terme id="r">résistance thermique R</Terme>,
        qui augmente avec l'épaisseur et diminue avec la <Terme id="lambda">conductivité λ</Terme>. Le DPE
        affiche le <Terme id="u">coefficient U</Terme> de chaque paroi : plus il est <b>faible</b>, mieux la
        paroi isole.
      </p>
    </>
  ),
  schema: {
    Composant: SchemaParoi,
    legende: [
      <>
        <b>Structure</b> : elle porte le bâtiment mais isole peu (béton, parpaing, brique creuse).
      </>,
      <>
        <b>Isolant</b> d'épaisseur <i>e</i> : il apporte l'essentiel de la résistance thermique de la paroi.
      </>,
      <>
        <b>Flux de chaleur</b> : fort côté intérieur, il est fortement réduit après l'isolant.
      </>,
    ],
  },
  contexte: ContextePerformanceParois,
  aRetenir: {
    titre: "Les formules à retenir",
    contenu: (
      <>
        <p>
          <b>R = e / λ</b>, puis <b>R totale = R₁ + R₂ + …</b> et <b>U ≈ 1 / R totale</b>.
        </p>
        <p>
          Exemple : 10 cm de laine minérale (λ = 0,040 W/(m.K)) donnent R = 0,10 / 0,040 = <b>2,5 m².K/W</b>.
          Il en faut 20 cm pour atteindre R = 5.
        </p>
      </>
    ),
  },
  chantier: (
    <>
      <p>
        Vérifiez les performances d'un isolant sur sa certification <b>ACERMI</b> : R et λ y sont garantis.
      </p>
      <p>
        En <b>bâti ancien</b> (avant 1948 : pierre, terre, bois), choisissez des isolants perméables à la
        vapeur d'eau, comme les isolants biosourcés ou les enduits isolants.
      </p>
    </>
  ),
  sources: [
    "M1.1.1 — Les composants d'une paroi (bâtiment contemporain)",
    "M1.1.2 — Les composants d'une paroi (bâtiment ancien)",
    "M1.1.5 — Les caractéristiques thermiques d'un isolant",
  ],
};
