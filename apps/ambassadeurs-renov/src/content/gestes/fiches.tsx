import { Terme } from "@/components/fiche/terme";
import type { Fiche } from "@/content/fiches";
import {
  ContexteChauffage,
  ContexteEcs,
  ContexteIsolationBaies,
  ContexteIsolationMurs,
  ContexteIsolationPlanchersBas,
  ContexteIsolationPlanchersHauts,
  ContexteIsolationPortes,
  ContexteProduction,
  ContexteProtectionSolaire,
  ContexteRefroidissement,
  ContexteVentilation,
} from "./contextes";

/**
 * Fiches des gestes de travaux (`data/gestes.yaml`), par identifiant.
 *
 * « Dans la simulation » rappelle les hypothèses appliquées par
 * `handlers/applique-gestes.ts` : à mettre à jour avec elles.
 */
export const FICHES_GESTES: Partial<Record<string, Fiche>> = {
  "isolation-murs": {
    titre: "Isolation des murs",
    essentiel: (
      <>
        <p>
          Les murs ont souvent la plus grande surface en contact avec l'extérieur. Les isoler réduit les{" "}
          <Terme id="deperditions">déperditions</Terme> et supprime l'effet de paroi froide.
        </p>
        <p>
          Par l'<b>extérieur</b> (ITE), l'isolant enveloppe le bâtiment : il traite la plupart des{" "}
          <Terme id="pont-thermique">ponts thermiques</Terme> et conserve l'<Terme id="inertie">inertie</Terme>{" "}
          des murs. Par l'<b>intérieur</b> (ITI), il coûte moins cher mais réduit la surface habitable.
        </p>
        <p>
          <b>Dans la simulation</b> : isolation par l'extérieur, R = 5,5 m².K/W (environ 25 cm).
        </p>
      </>
    ),
    contexte: ContexteIsolationMurs,
    aRetenir: {
      titre: "La règle à retenir",
      contenu: (
        <p>
          <b>La règle des 5 pour 1</b> : chaque couche doit être au moins 5 fois plus ouverte à la vapeur d'eau
          que la précédente, de l'intérieur vers l'extérieur, pour que l'humidité ne reste pas piégée dans le
          mur.
        </p>
      ),
    },
    chantier: (
      <p>
        En <b>bâti ancien</b> (pierre, terre, avant 1948), utilisez des isolants et des enduits perméables à la
        vapeur d'eau, et prévoyez une VMC : un mur ancien doit pouvoir sécher.
      </p>
    ),
    sources: [
      "M1.1.1 — Les composants d'une paroi (bâtiment contemporain)",
      "M1.2.3 — Le comportement hygrothermique d'une paroi (bâti contemporain)",
      "M1.2.4 — Le comportement hygrothermique d'une paroi (bâti ancien)",
    ],
  },

  "isolation-planchers-bas": {
    titre: "Isolation des planchers bas",
    essentiel: (
      <>
        <p>
          Un plancher sur cave, vide sanitaire ou garage perd moins de chaleur qu'un mur, mais il rend le sol
          froid : c'est d'abord un gain de <b>confort</b>.
        </p>
        <p>
          L'isolant se pose le plus souvent en <b>sous-face</b>, par panneaux fixés ou projetés, depuis le local
          situé en dessous.
        </p>
        <p>
          <b>Dans la simulation</b> : R = 4,5 m².K/W (environ 20 cm).
        </p>
      </>
    ),
    contexte: ContexteIsolationPlanchersBas,
    aRetenir: {
      titre: "La règle à retenir",
      contenu: (
        <p>
          Isoler en sous-face <b>sans interruption</b> jusqu'aux murs : la jonction mur / plancher est un pont
          thermique fréquent.
        </p>
      ),
    },
    chantier: (
      <p>
        Vérifiez d'abord la hauteur disponible sous le plancher et l'absence d'humidité (remontées, fuites) :
        un isolant humide perd ses performances.
      </p>
    ),
    sources: [
      "M1.1.1 — Les composants d'une paroi (bâtiment contemporain)",
      "M1.2.3 — Le comportement hygrothermique d'une paroi (bâti contemporain)",
      "M1.2.5 — Les origines de l'eau dans une paroi",
    ],
  },

  "isolation-planchers-hauts": {
    titre: "Isolation de la toiture",
    essentiel: (
      <>
        <p>
          La toiture est souvent le premier poste de déperdition d'une maison, et la paroi la plus exposée au
          soleil en été. L'isoler améliore le confort en hiver <b>et</b> en été.
        </p>
        <p>
          En <b>combles perdus</b>, l'isolant est déroulé ou soufflé sur le plancher : c'est l'un des travaux
          les plus simples et les plus rentables. En <b>combles aménagés</b>, il se pose sous les rampants.
        </p>
        <p>
          <b>Dans la simulation</b> : R = 7,5 m².K/W (environ 30 cm).
        </p>
      </>
    ),
    contexte: ContexteIsolationPlanchersHauts,
    aRetenir: {
      titre: "La règle à retenir",
      contenu: (
        <p>
          Côté chauffé, une <b>membrane d'étanchéité à l'air</b> (ou un pare-vapeur) continue : sans elle, l'air
          chaud et humide traverse l'isolant et le dégrade.
        </p>
      ),
    },
    chantier: (
      <p>
        Repérez avant la pose les gaines, spots encastrés et trappes : ce sont des fuites d'air et des risques
        d'échauffement à traiter avant de recouvrir.
      </p>
    ),
    sources: [
      "M1.2.3 — Les solutions techniques par zone du bâti",
      "M1.3.1 — Le comportement bioclimatique d'un bâtiment",
    ],
  },

  "isolation-baies": {
    titre: "Remplacement des fenêtres",
    essentiel: (
      <>
        <p>
          Une fenêtre perd beaucoup de chaleur pour sa petite surface, surtout en simple vitrage. La remplacer
          réduit les déperditions, supprime la sensation de froid près de la vitre et les courants d'air.
        </p>
        <p>
          On compare les fenêtres avec leur <b>Uw</b> (fenêtre complète, en W/(m².K)) : plus il est faible, mieux
          elle isole.
        </p>
        <p>
          <b>Dans la simulation</b> : double vitrage à faible émissivité, lame d'argon, menuiserie PVC, Uw = 1,2.
        </p>
      </>
    ),
    contexte: ContexteIsolationBaies,
    aRetenir: {
      titre: "La règle à retenir",
      contenu: (
        <p>
          Des fenêtres neuves rendent le logement plus étanche à l'air : il faut <b>garder ou installer des
          entrées d'air</b> pour que la ventilation fonctionne.
        </p>
      ),
    },
    chantier: (
      <p>
        Les <b>jonctions entre menuiseries et murs</b> concentrent 41 % des fuites d'air : soignez la pose
        (compribande, mousse, retour d'isolant en tableau).
      </p>
    ),
    sources: [
      "M1.2 — Les éléments d'isolation et d'étanchéité",
      "M1.1.5 — Les caractéristiques thermiques d'un isolant (classement AEV)",
    ],
  },

  "isolation-portes": {
    titre: "Remplacement des portes",
    essentiel: (
      <>
        <p>
          Une porte ancienne, en bois plein ou vitrée, laisse passer la chaleur et l'air. Une porte isolante
          réduit ces pertes et les courants d'air dans l'entrée.
        </p>
        <p>
          <b>Dans la simulation</b> : porte isolée, U = 1,2 W/(m².K), avec joints et retour d'isolant.
        </p>
      </>
    ),
    contexte: ContexteIsolationPortes,
    aRetenir: {
      titre: "La règle à retenir",
      contenu: (
        <p>
          Le gain d'une porte est modeste sur les déperditions totales : elle se remplace souvent{" "}
          <b>en même temps que les fenêtres</b>.
        </p>
      ),
    },
    chantier: (
      <p>
        Contrôlez les <b>joints</b> et le <b>seuil</b> : une porte performante mal ajustée laisse passer l'air.
      </p>
    ),
    sources: ["M1.2 — Les éléments d'isolation et d'étanchéité"],
  },

  "protection-solaire": {
    titre: "Protections solaires",
    essentiel: (
      <>
        <p>
          En été, le soleil qui traverse les vitrages chauffe le logement. Une protection <b>extérieure</b>{" "}
          (volet, store, brise-soleil) arrête les rayons avant la vitre : elle est bien plus efficace qu'un
          rideau intérieur.
        </p>
        <p>
          C'est la première solution pour le <Terme id="confort-ete">confort d'été</Terme>, avant toute
          climatisation.
        </p>
        <p>
          <b>Dans la simulation</b> : fermeture isolée sans ajours sur toutes les baies.
        </p>
      </>
    ),
    contexte: ContexteProtectionSolaire,
    aRetenir: {
      titre: "La règle à retenir",
      contenu: (
        <p>
          <b>Fermer le jour, aérer la nuit</b> : les occultations gardent la fraîcheur stockée dans les murs
          lourds, la ventilation nocturne l'évacue.
        </p>
      ),
    },
    chantier: (
      <p>
        Adaptez la protection à l'orientation : volets ou stores pour l'est et l'ouest (soleil bas), avancée de
        toit ou brise-soleil pour le sud.
      </p>
    ),
    sources: [
      "M1.3.1 — Le comportement bioclimatique d'un bâtiment",
      "M1.3.4 — Le rafraîchissement naturel",
    ],
  },

  chauffage: {
    titre: "Pompe à chaleur",
    essentiel: (
      <>
        <p>
          Une pompe à chaleur puise des calories dans l'air extérieur pour chauffer le logement. Avec un{" "}
          <Terme id="cop">SCOP</Terme> de 3,5, elle fournit 3,5 kWh de chaleur pour 1 kWh d'électricité.
        </p>
        <p>
          Remplacer une chaudière fioul ou gaz par une PAC réduit fortement les émissions de{" "}
          <Terme id="ges">gaz à effet de serre</Terme>.
        </p>
        <p>
          <b>Dans la simulation</b> : PAC air/eau sur un réseau de radiateurs ou de plancher chauffant, PAC
          air/air sinon, SCOP 3,5. Le réseau de distribution existant est considéré comme isolé.
        </p>
      </>
    ),
    contexte: ContexteChauffage,
    aRetenir: {
      titre: "La règle d'or",
      contenu: (
        <p>
          <b>Isoler avant de changer le chauffage</b> : une PAC dimensionnée pour un logement isolé est moins
          chère et fonctionne mieux.
        </p>
      ),
    },
    chantier: (
      <p>
        Une PAC air/eau est plus efficace avec des émetteurs <b>basse température</b> (plancher chauffant,
        radiateurs surdimensionnés) : vérifiez ceux du logement.
      </p>
    ),
    sources: [
      "M0.1.3 — Associer la performance énergétique aux principes passifs et actifs",
      "M0.2.2 — Les conséquences de l'utilisation des énergies",
    ],
  },

  ecs: {
    titre: "Chauffe-eau thermodynamique",
    essentiel: (
      <>
        <p>
          Un chauffe-eau thermodynamique est une petite pompe à chaleur associée à un ballon : il chauffe l'eau
          en puisant des calories dans l'air. Il consomme environ <b>3 fois moins</b> qu'un chauffe-eau
          électrique classique.
        </p>
        <p>
          <b>Dans la simulation</b> : COP 3, ballon de 200 litres. Le réseau de distribution d'eau chaude est
          considéré comme isolé.
        </p>
      </>
    ),
    contexte: ContexteEcs,
    aRetenir: {
      titre: "La formule à retenir",
      contenu: (
        <p>
          <b>Consommation = besoins d'eau chaude / efficacité du chauffe-eau</b> : à besoins égaux, un COP de 3
          divise la consommation par 3.
        </p>
      ),
    },
    chantier: (
      <p>
        Installez-le dans un local non chauffé assez grand (souvent 20 m³ au moins, selon le fabricant :
        garage, cellier) ou sur gaine d'air extérieur : pris dans une pièce chauffée, il la refroidit.
      </p>
    ),
    sources: ["M1.4.17 — Comparer des solutions de production d'eau chaude sanitaire"],
  },

  refroidissement: {
    titre: "Climatisation",
    essentiel: (
      <>
        <p>
          Une pompe à chaleur air/air peut rafraîchir le logement. Son efficacité se mesure par son{" "}
          <Terme id="eer">EER</Terme> : le froid produit pour 1 kWh d'électricité.
        </p>
        <p>
          Elle <b>ajoute</b> une consommation d'électricité : on l'envisage après les solutions passives
          (protections solaires, inertie, ventilation nocturne).
        </p>
        <p>
          <b>Dans la simulation</b> : PAC air/air réversible, SEER 7,5.
        </p>
      </>
    ),
    contexte: ContexteRefroidissement,
    aRetenir: {
      titre: "La règle à retenir",
      contenu: (
        <p>
          <b>Protéger avant de climatiser</b> : chaque degré gagné par les solutions passives est une
          consommation évitée.
        </p>
      ),
    },
    chantier: (
      <p>
        Une climatisation installée par un professionnel doit être entretenue et contrôlée : le fluide
        frigorigène est un puissant gaz à effet de serre en cas de fuite.
      </p>
    ),
    sources: [
      "M1.3.4 — Le rafraîchissement naturel",
      "M1.3.1 — Le comportement bioclimatique d'un bâtiment",
    ],
  },

  ventilation: {
    titre: "VMC double flux",
    essentiel: (
      <>
        <p>
          La ventilation renouvelle l'air en permanence pour évacuer l'humidité et les polluants. Une VMC
          double flux souffle l'air neuf et extrait l'air vicié : un <b>échangeur</b> transfère la chaleur de
          l'air sortant à l'air entrant.
        </p>
        <p>
          Elle réduit ainsi les déperditions par{" "}
          <Terme id="renouvellement-air">renouvellement d'air</Terme>.
        </p>
        <p>
          <b>Dans la simulation</b> : VMC double flux individuelle avec échangeur.
        </p>
      </>
    ),
    contexte: ContexteVentilation,
    aRetenir: {
      titre: "La règle à retenir",
      contenu: (
        <p>
          Une double flux n'est efficace que dans un logement <b>étanche à l'air</b> : sinon, l'air froid entre
          par les fuites sans passer par l'échangeur.
        </p>
      ),
    },
    chantier: (
      <p>
        Un logement produit beaucoup de vapeur d'eau : une douche environ 200 g par heure, la cuisine 2 kg par
        jour. Expliquez au client qu'il ne faut jamais boucher les bouches, et qu'il faut changer les filtres.
      </p>
    ),
    sources: [
      "M1.4.10 — Repérer les systèmes de ventilation",
      "M1.2.5 — Les origines de l'eau dans une paroi",
      "M1.3.4 — Le rafraîchissement naturel (by-pass)",
    ],
  },

  production: {
    titre: "Panneaux photovoltaïques",
    essentiel: (
      <>
        <p>
          Des panneaux photovoltaïques produisent de l'électricité à partir du soleil. Dans le DPE, seule
          l'électricité <b>consommée sur place</b> réduit les consommations du logement.
        </p>
        <p>
          <b>Dans la simulation</b> : 9 modules (14,4 m²), orientés sud-est, inclinés à 30°.
        </p>
      </>
    ),
    contexte: ContexteProduction,
    aRetenir: {
      titre: "La règle à retenir",
      contenu: (
        <p>
          Les panneaux produisent le jour : plus on fait fonctionner les appareils en journée (chauffe-eau,
          lave-linge), plus on consomme sa propre production.
        </p>
      ),
    },
    chantier: (
      <p>
        Vérifiez l'orientation (du sud-est au sud-ouest), l'absence d'ombre portée et l'état de la toiture
        avant la pose.
      </p>
    ),
    sources: ["M0.2.2 — Les conséquences de l'utilisation des énergies"],
  },
};
