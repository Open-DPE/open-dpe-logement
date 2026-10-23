import type { Context } from "../../core.js";
import { type ParMois, enveloppe } from "../common.js";

import {
	pourChaqueMois,
	sommeDeChaqueMois,
	valeurForfaitaireParMois,
} from "../../mecanisms/index.js";

type Scope = enveloppe.localNonChauffe.baie.Baie;

function sst(ctx: Context, scope: Scope): number {
	return sommeDeChaqueMois(
		ctx.get("enveloppe . espace tampon solarise . baie . sst . j", scope),
	);
}

function sst_j(ctx: Context, scope: Scope): ParMois<number> {
	const surface = ctx.get(
		"enveloppe . espace tampon solarise . baie . surface",
		scope,
	);
	const mitoyennete = ctx.get(
		"enveloppe . espace tampon solarise . baie . mitoyennete",
		scope,
	);
	const t = ctx.get("enveloppe . espace tampon solarise . baie . t", scope);
	const c1 = ctx.get("enveloppe . espace tampon solarise . baie . c1", scope);
	return pourChaqueMois((m) =>
		mitoyennete === enveloppe.common.Mitoyennete.enum.exterieur
			? surface * (0.8 * t + 0.024) * c1[m]
			: 0,
	);
}

function c1(ctx: Context, scope: Scope): ParMois<number> {
	return valeurForfaitaireParMois({
		ctx: ctx,
		valeur: "c1",
		table: "climat . c1",
		criteres: {
			zone_climatique: ctx.get("climat . zone climatique"),
			orientation: ctx.get(
				"enveloppe . espace tampon solarise . baie . orientation",
				scope,
			),
			inclinaison: ctx.get(
				"enveloppe . espace tampon solarise . baie . inclinaison",
				scope,
			),
		},
	});
}

/**
 * @see https://github.com/dpe-audit/dpe-logement/issues/44
 */
function t(ctx: Context, scope: Scope): number {
	const type_vitrage = ctx.get(
		"enveloppe . espace tampon solarise . baie . type vitrage",
		scope,
	);
	const materiau = ctx.get(
		"enveloppe . espace tampon solarise . baie . materiau",
		scope,
	);
	const rupteur_pont_thermique = ctx.get(
		"enveloppe . espace tampon solarise . baie . rupteur pont thermique",
		scope,
	);

	switch (type_vitrage) {
		case enveloppe.baie.TypeVitrage.enum.polycarbonate:
		case enveloppe.baie.TypeVitrage.enum.brique_verre:
			return 0.4;
		case enveloppe.baie.TypeVitrage.enum.simple_vitrage: {
			switch (materiau) {
				case enveloppe.baie.MateriauBaie.enum.bois:
				case enveloppe.baie.MateriauBaie.enum.bois_metal:
					return 0.62;
				case enveloppe.baie.MateriauBaie.enum.pvc:
					return 0.5;
				case enveloppe.baie.MateriauBaie.enum.metal:
					return rupteur_pont_thermique ? 0.63 : 0.64;
			}
		}
		case enveloppe.baie.TypeVitrage.enum.double_vitrage: {
			switch (materiau) {
				case enveloppe.baie.MateriauBaie.enum.bois:
				case enveloppe.baie.MateriauBaie.enum.bois_metal:
					return 0.55;
				case enveloppe.baie.MateriauBaie.enum.pvc:
					return 0.45;
				case enveloppe.baie.MateriauBaie.enum.metal:
					return rupteur_pont_thermique ? 0.56 : 0.58;
			}
		}
		case enveloppe.baie.TypeVitrage.enum.double_vitrage_fe: {
			switch (materiau) {
				case enveloppe.baie.MateriauBaie.enum.bois:
				case enveloppe.baie.MateriauBaie.enum.bois_metal:
					return 0.48;
				case enveloppe.baie.MateriauBaie.enum.pvc:
					return 0.39;
				case enveloppe.baie.MateriauBaie.enum.metal:
					return rupteur_pont_thermique ? 0.48 : 0.5;
			}
		}
		case enveloppe.baie.TypeVitrage.enum.triple_vitrage: {
			switch (materiau) {
				case enveloppe.baie.MateriauBaie.enum.bois:
				case enveloppe.baie.MateriauBaie.enum.bois_metal:
					return 0.49;
				case enveloppe.baie.MateriauBaie.enum.pvc:
					return 0.4;
				case enveloppe.baie.MateriauBaie.enum.metal:
					return rupteur_pont_thermique ? 0.5 : 0.52;
			}
		}
		case enveloppe.baie.TypeVitrage.enum.triple_vitrage_fe: {
			switch (materiau) {
				case enveloppe.baie.MateriauBaie.enum.bois:
				case enveloppe.baie.MateriauBaie.enum.bois_metal:
					return 0.44;
				case enveloppe.baie.MateriauBaie.enum.pvc:
					return 0.36;
				case enveloppe.baie.MateriauBaie.enum.metal:
					return rupteur_pont_thermique ? 0.45 : 0.47;
			}
		}
	}
}

function surface(ctx: Context, scope: Scope): number {
	return scope.position.surface;
}

function mitoyennete(ctx: Context, scope: Scope): enveloppe.common.Mitoyennete {
	return scope.position.mitoyennete;
}

function orientation(
	ctx: Context,
	scope: Scope,
): enveloppe.common.OrientationParoi {
	return scope.position.orientation;
}

function inclinaison(ctx: Context, scope: Scope): number {
	return scope.position.inclinaison;
}

function type_vitrage(ctx: Context, scope: Scope): enveloppe.baie.TypeVitrage {
	return scope.type_vitrage ?? enveloppe.baie.TypeVitrage.enum.simple_vitrage;
}

function materiau(ctx: Context, scope: Scope): enveloppe.baie.MateriauBaie {
	return scope.materiau_menuiserie ?? enveloppe.baie.MateriauBaie.enum.pvc;
}

function rupteur_pont_thermique(ctx: Context, scope: Scope): boolean {
	return scope.rupteur_pont_thermique ?? false;
}

export default {
	"enveloppe . espace tampon solarise . baie . sst": sst,
	"enveloppe . espace tampon solarise . baie . sst . j": sst_j,
	"enveloppe . espace tampon solarise . baie . c1": c1,
	"enveloppe . espace tampon solarise . baie . t": t,
	"enveloppe . espace tampon solarise . baie . surface": surface,
	"enveloppe . espace tampon solarise . baie . mitoyennete": mitoyennete,
	"enveloppe . espace tampon solarise . baie . orientation": orientation,
	"enveloppe . espace tampon solarise . baie . inclinaison": inclinaison,
	"enveloppe . espace tampon solarise . baie . type vitrage": type_vitrage,
	"enveloppe . espace tampon solarise . baie . materiau": materiau,
	"enveloppe . espace tampon solarise . baie . rupteur pont thermique":
		rupteur_pont_thermique,
};
