import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import { ZoneClimatique } from "@open-dpe-logement/schemas/common";

import {
	type GenerateurRefroidissement,
	isReseauUrbain,
} from "@open-dpe-logement/schemas/generateur";

export type Scope<
	T extends GenerateurRefroidissement = GenerateurRefroidissement,
> = T;

const eer = defineRule({
	titre: "Efficacité énergétique",
	source: { texte: "3CL-DPE 2021", sections: ["§10.3"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		if (!isReseauUrbain(scope) && scope.signaletique.seer)
			return scope.signaletique.seer * 0.95;

		const annee_installation = evalue("generateur . annee installation", scope);
		switch (evalue("climat . zone climatique")) {
			case ZoneClimatique.H3: {
				if (annee_installation < 2008) return 3.25;
				else if (annee_installation <= 2014) return 5.7 * 0.95;
				else return 7.5 * 0.95;
			}
			default: {
				if (annee_installation < 2008) return 3.6;
				else if (annee_installation <= 2014) return 6.5 * 0.95;
				else return 6.7 * 0.95;
			}
		}
	},
});

export default {
	"refroidissement . generateur . eer": eer,
};
