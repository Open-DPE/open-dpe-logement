import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";

import { Mitoyennete } from "@open-dpe-logement/schemas/enveloppe/paroi";
import type { Paroi } from "@open-dpe-logement/schemas/enveloppe/local-non-chauffe/paroi";

export type Scope = Paroi;

const paroi = defineRule({
	titre: "Données calculées de la paroi du local non chauffé",
	evaluate: (
		{ get }: Context,
		scope: Scope,
	): {
		aue: number;
		aiu: number;
		isolation: boolean;
	} => ({
		aue: get("enveloppe . local non chauffe . paroi . aue", scope),
		aiu: get("enveloppe . local non chauffe . paroi . aiu", scope),
		isolation: get("enveloppe . local non chauffe . paroi . isolation", scope),
	}),
});

const aue = defineRule({
	titre: "Surface donnant sur l'extérieur ou en contact avec le sol",
	unite: "m²",
	source: { texte: "3CL-DPE 2021", sections: ["§3.1"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/40" },
	],
	evaluate: (ctx: Context, { position }: Scope): number => {
		switch (position.mitoyennete) {
			case Mitoyennete.exterieur:
			case Mitoyennete.enterre:
			case Mitoyennete.terre_plein:
			case Mitoyennete.local_non_accessible:
				return position.surface;
			default:
				return 0;
		}
	},
});

const aiu = defineRule({
	titre: "Surface donnant sur un espace chauffé",
	unite: "m²",
	source: { texte: "3CL-DPE 2021", sections: ["§3.1"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/40" },
	],
	evaluate: (ctx: Context, { position }: Scope): number => {
		switch (position.mitoyennete) {
			case Mitoyennete.local_residentiel:
			case Mitoyennete.local_non_residentiel:
				return position.surface;
			default:
				return 0;
		}
	},
});

const isolation = defineRule({
	titre: "État d'isolation",
	source: { texte: "3CL-DPE 2021", sections: ["§3.1"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/39" },
	],
	evaluate: (ctx: Context, { isolation }: Scope): boolean => isolation ?? false,
});

export default {
	"enveloppe . local non chauffe . paroi": paroi,
	"enveloppe . local non chauffe . paroi . aue": aue,
	"enveloppe . local non chauffe . paroi . aiu": aiu,
	"enveloppe . local non chauffe . paroi . isolation": isolation,
};
