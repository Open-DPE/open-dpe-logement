import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import type { Totalise, ParMois } from "../../types.js";
import { totalise, createParMois } from "../../mecanisms/index.js";
import tables from "../../tables/index.js";

import type { Baie } from "@open-dpe-logement/schemas/enveloppe/local-non-chauffe/baie";
import {
	Mitoyennete,
	MateriauMenuiserie,
	TypeVitrage,
} from "@open-dpe-logement/schemas/enveloppe/paroi";

export type Scope<T extends Baie = Baie> = T;

const baie = defineRule({
	titre: "Données calculées de la baie du local non chauffé",
	evaluate: (
		{ get }: Context,
		scope: Scope,
	): {
		aue: number;
		aiu: number;
		isolation: boolean;
		sst: Totalise<ParMois<number>>;
		c1: ParMois<number>;
		t: number;
	} => ({
		aue: get("enveloppe . local non chauffe . baie . aue", scope),
		aiu: get("enveloppe . local non chauffe . baie . aiu", scope),
		isolation: get("enveloppe . local non chauffe . baie . isolation", scope),
		sst: get("enveloppe . local non chauffe . baie . sst", scope),
		c1: get("enveloppe . local non chauffe . baie . c1", scope),
		t: get("enveloppe . local non chauffe . baie . t", scope),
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
	evaluate: (ctx: Context, { type_vitrage }: Scope): boolean => {
		switch (type_vitrage) {
			case TypeVitrage.triple_vitrage:
			case TypeVitrage.triple_vitrage_fe:
				return true;
			default:
				return false;
		}
	},
});

const sst = defineRule({
	titre: "Surface sud équivalente",
	unite: "m²",
	source: { texte: "3CL-DPE 2021", sections: ["§6.3"] },
	evaluate: ({ get }: Context, scope: Scope): Totalise<ParMois<number>> => {
		const { surface, mitoyennete } = scope.position;
		const t = get("enveloppe . local non chauffe . baie . t", scope);
		const c1 = get("enveloppe . local non chauffe . baie . c1", scope);
		return totalise(
			createParMois((m) =>
				mitoyennete === Mitoyennete.exterieur
					? surface * (0.8 * t + 0.024) * c1[m]
					: 0,
			),
		);
	},
});

const c1 = defineRule({
	titre: "Coefficient d'orientation et d'inclinaison",
	source: { texte: "3CL-DPE 2021", sections: ["§18.5"] },
	evaluate: ({ get }: Context, { position }: Scope): ParMois<number> =>
		tables["climat . c1"].get({
			zone_climatique: get("climat . zone climatique"),
			orientation: position.orientation,
			inclinaison: position.inclinaison,
		}),
});

const t = defineRule({
	titre: "Coefficient de transparence",
	source: { texte: "3CL-DPE 2021", sections: ["§6.3"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/44" },
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/55" },
	],
	evaluate: ({ get }: Context, scope: Scope): number => {
		switch (scope.type_vitrage) {
			case TypeVitrage.polycarbonate:
			case TypeVitrage.brique_verre:
				return 0.4;
			default:
				return tables["enveloppe . t"].get({
					type_vitrage: scope.type_vitrage,
					materiau: scope.materiau_menuiserie ?? MateriauMenuiserie.pvc,
					rupteur_pont_thermique: scope.rupteur_pont_thermique ?? false,
				});
		}
	},
});

export default {
	"enveloppe . local non chauffe . baie": baie,
	"enveloppe . local non chauffe . baie . aue": aue,
	"enveloppe . local non chauffe . baie . aiu": aiu,
	"enveloppe . local non chauffe . baie . isolation": isolation,
	"enveloppe . local non chauffe . baie . sst": sst,
	"enveloppe . local non chauffe . baie . c1": c1,
	"enveloppe . local non chauffe . baie . t": t,
};
