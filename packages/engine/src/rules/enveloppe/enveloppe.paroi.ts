import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import tables from "../../tables/index.js";
import { moyenne } from "../../mecanisms/index.js";

import {
	type Paroi,
	Mitoyennete,
	TypeVitrage,
	isBaie,
	isMur,
	isPlancherBas,
	isPlancherHaut,
} from "@open-dpe-logement/schemas/enveloppe/paroi";

import { isEspaceTamponSolarise } from "@open-dpe-logement/schemas/enveloppe/local-non-chauffe";

const b = defineRule({
	titre: "Coefficient de réduction des déperditions thermiques",
	source: { texte: "3CL-DPE 2021", sections: ["§3.1"] },
	formule: ({ evalue }: Context, scope: Paroi): number => {
		switch (scope.position.mitoyennete) {
			case Mitoyennete.local_non_residentiel:
				return 0.2;
			case Mitoyennete.local_non_accessible:
				return 0.95;
			case Mitoyennete.local_residentiel:
				return 0;
			case Mitoyennete.local_non_chauffe: {
				const { local_non_chauffe } = scope.position;

				// Espace tampon solarisé
				if (isEspaceTamponSolarise(local_non_chauffe)) {
					const zone_climatique = evalue("climat . zone climatique");
					const isolation = evalue("enveloppe . paroi . isolation", scope);
					return moyenne(
						...evalue(
							"enveloppe . local non chauffe . orientations",
							local_non_chauffe,
						).map((orientation) =>
							tables["enveloppe . bver"].get({
								zone_climatique,
								orientation,
								isolation_paroi: isolation,
							}),
						),
					);
				}
				// Autre local non chauffé
				return evalue("enveloppe . local non chauffe . b", local_non_chauffe);
			}
			default:
				return 1;
		}
	},
});

const aiu = defineRule({
	titre: "Surface donnant sur un local non chauffé",
	unite: "m²",
	source: { texte: "3CL-DPE 2021", sections: ["§3.1"] },
	formule: ({ evalue }: Context, scope: Paroi): number => {
		if (isBaie(scope)) {
			return evalue("enveloppe . baie . est double fenetre", scope)
				? 0
				: scope.position.local_non_chauffe
					? scope.position.surface
					: 0;
		}
		return scope.position.local_non_chauffe ? scope.position.surface : 0;
	},
});

const isolation = defineRule({
	titre: "Isolation",
	description: "Utilisée pour le calcul de b",
	source: { texte: "3CL-DPE 2021", sections: ["§3.1"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/61" },
	],
	formule: ({ evalue }: Context, scope: Paroi): boolean => {
		switch (true) {
			case isMur(scope):
				return null !== scope.isolation.etat
					? scope.isolation.etat
					: evalue("enveloppe . mur . annee construction", scope) >= 1975;

			case isPlancherHaut(scope):
				return null !== scope.isolation.etat
					? scope.isolation.etat
					: evalue("enveloppe . plancher haut . annee construction", scope) >=
							1975;

			case isPlancherBas(scope): {
				if (null !== scope.isolation.etat) return scope.isolation.etat;
				switch (scope.position.mitoyennete) {
					case Mitoyennete.terre_plein:
						return (
							evalue("enveloppe . plancher bas . annee construction", scope) >=
							2001
						);
					default:
						return false;
				}
			}

			case isBaie(scope):
				switch (scope.vitrage.type) {
					case TypeVitrage.triple_vitrage:
					case TypeVitrage.triple_vitrage_fe:
						return true;
					default:
						return false;
				}
			default:
				return false;
		}
	},
});

export default {
	"enveloppe . paroi . b": b,
	"enveloppe . paroi . aiu": aiu,
	"enveloppe . paroi . isolation": isolation,
};
