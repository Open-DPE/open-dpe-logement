import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import { totalise, mergeParMois } from "../../mecanisms/index.js";

import { Methode } from "@open-dpe-logement/schemas/diagnostic";
import { ConfortEte, Inertie } from "@open-dpe-logement/schemas/enveloppe";
import { isEspaceTamponSolarise } from "@open-dpe-logement/schemas/enveloppe/local-non-chauffe";

import {
	Mitoyennete,
	Orientation,
} from "@open-dpe-logement/schemas/enveloppe/paroi";

import {
	type Baie,
	TypeFermeture,
} from "@open-dpe-logement/schemas/enveloppe/baie";

import {
	type ParMois,
	type ParParoi,
	type Totalise,
	NonApplicable,
	isApplicable,
} from "../../types.js";

const enveloppe = defineRule({
	titre: "Données d'enveloppe calculées",
	evaluate: ({
		get,
	}: Context): {
		gv: number;
		ubat: number;
		dp: Totalise<ParParoi<number>>;
		pt: number;
		sdep: Totalise<ParParoi<number>>;
		inertie: Inertie;
		sse: Totalise<ParMois<number>>;
		isolation_murs_plafonds: boolean;
		isolation_planchers_hauts: boolean | NonApplicable;
		logement_traversant: boolean;
		protection_solaire: boolean;
		confort_ete: ConfortEte | NonApplicable;
	} => ({
		gv: get("enveloppe . gv"),
		ubat: get("enveloppe . ubat"),
		dp: get("enveloppe . dp"),
		pt: get("enveloppe . pt"),
		sdep: get("enveloppe . sdep"),
		inertie: get("enveloppe . inertie"),
		sse: get("enveloppe . sse"),
		isolation_murs_plafonds: get("enveloppe . isolation murs plafonds"),
		isolation_planchers_hauts: get("enveloppe . isolation planchers hauts"),
		logement_traversant: get("enveloppe . logement traversant"),
		protection_solaire: get("enveloppe . protection solaire"),
		confort_ete: get("enveloppe . confort ete"),
	}),
});

const gv = defineRule({
	titre: "Déperditions thermiques totales de l'enveloppe",
	unite: "W/K",
	source: { texte: "3CL-DPE 2021", sections: ["§3"] },
	evaluate: ({ get }: Context): number =>
		get("enveloppe . dp").total +
		get("enveloppe . pt") +
		get("ventilation . dr"),
});

const ubat = defineRule({
	titre: "Coefficient de transmission thermique global de l'enveloppe",
	unite: "W/(m²·K)",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Annexe 8"] },
	evaluate: ({ get }: Context): number => {
		const sdep = get("enveloppe . sdep").total;
		const dp = get("enveloppe . dp").total;
		const pt = get("enveloppe . pt");
		return (dp + pt) / sdep;
	},
});

const dp = defineRule({
	titre: "Déperditions thermiques des parois",
	unite: "W/K",
	source: { texte: "3CL-DPE 2021", sections: ["§3"] },
	evaluate: ({ get, situation }: Context): Totalise<ParParoi<number>> =>
		totalise({
			baie: situation.enveloppe.baies.reduce(
				(acc, item) => acc + get("enveloppe . baie . dp", item),
				0,
			),
			mur: situation.enveloppe.murs.reduce(
				(acc, item) => acc + get("enveloppe . mur . dp", item),
				0,
			),
			plancher_bas: situation.enveloppe.planchers_bas.reduce(
				(acc, item) => acc + get("enveloppe . plancher bas . dp", item),
				0,
			),
			plancher_haut: situation.enveloppe.planchers_hauts.reduce(
				(acc, item) => acc + get("enveloppe . plancher haut . dp", item),
				0,
			),
			porte: situation.enveloppe.portes.reduce(
				(acc, item) => acc + get("enveloppe . porte . dp", item),
				0,
			),
		}),
});

const pt = defineRule({
	titre: "Déperditions thermiques des ponts thermiques",
	unite: "W/K",
	source: { texte: "3CL-DPE 2021", sections: ["§3"] },
	evaluate: ({ get, situation }: Context): number =>
		situation.enveloppe.ponts_thermiques.reduce(
			(acc, item) => acc + get("enveloppe . pont thermique . pt", item),
			0,
		),
});

const sdep = defineRule({
	titre: "Surfaces déperditives",
	unite: "m²",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Annexe 8"] },
	evaluate: ({ get, situation }: Context): Totalise<ParParoi<number>> =>
		totalise({
			baie: situation.enveloppe.baies
				.filter((item) => get("enveloppe . baie . dp", item) > 0)
				.reduce((acc, { position }) => acc + position.surface, 0),
			mur: situation.enveloppe.murs
				.filter((item) => get("enveloppe . mur . dp", item) > 0)
				.reduce((acc, { position }) => acc + position.surface, 0),
			plancher_bas: situation.enveloppe.planchers_bas
				.filter((item) => get("enveloppe . plancher bas . dp", item) > 0)
				.reduce((acc, { position }) => acc + position.surface, 0),
			plancher_haut: situation.enveloppe.planchers_hauts
				.filter((item) => get("enveloppe . plancher haut . dp", item) > 0)
				.reduce((acc, { position }) => acc + position.surface, 0),
			porte: situation.enveloppe.portes
				.filter((item) => get("enveloppe . porte . dp", item) > 0)
				.reduce((acc, { position }) => acc + position.surface, 0),
		}),
});

const inertie = defineRule({
	titre: "Inertie de l'enveloppe",
	source: { texte: "3CL-DPE 2021", sections: ["§7.4"] },
	evaluate: ({ get, situation }: Context): Inertie => {
		const { niveaux } = situation.enveloppe;
		const surfaceParInertie = new Map<Inertie, number>();

		for (const niveau of niveaux) {
			const inertie = get("enveloppe . niveau . inertie", niveau);
			const current = surfaceParInertie.get(inertie) ?? 0;
			surfaceParInertie.set(inertie, current + niveau.surface);
		}

		const maxSurface = Math.max(...surfaceParInertie.values());
		const inertiesMajoritaires: Inertie[] = [...surfaceParInertie.entries()]
			.filter(([, surface]) => surface === maxSurface)
			.map(([inertie]) => inertie);

		if (inertiesMajoritaires.length === 1) return inertiesMajoritaires[0]!;
		if (!inertiesMajoritaires.includes(Inertie.legere)) return Inertie.lourde;
		return Inertie.moyenne;
	},
});

const sse = defineRule({
	titre: "Surface sud équivalente",
	unite: "m²",
	source: { texte: "3CL-DPE 2021", sections: ["§6.2"] },
	evaluate: ({ get, situation }: Context): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				...situation.enveloppe.locaux_non_chauffes
					.filter((item) => isEspaceTamponSolarise(item))
					.map((item) => get("enveloppe . local non chauffe . sse", item)),

				...situation.enveloppe.baies.map((item) =>
					get("enveloppe . baie . sse", item),
				),
			),
		),
});

const isolation_murs_plafonds = defineRule({
	titre: "Isolation majoritaire des murs et plafonds",
	source: { texte: "3CL-DPE 2021", sections: ["§4"] },
	evaluate: ({ get, situation }: Context): boolean => {
		const murs = situation.enveloppe.murs
			.filter((item) => get("enveloppe . mur . dp", item) > 0)
			.map((item) => ({
				surface: item.position.surface,
				isolation: item.isolation.etat ?? false,
			}));

		const plafonds = situation.enveloppe.planchers_hauts
			.filter((item) => get("enveloppe . plancher haut . dp", item) > 0)
			.map((item) => ({
				surface: item.position.surface,
				isolation: item.isolation.etat ?? false,
			}));

		const isolation = (
			values: Array<{ surface: number; isolation: boolean }>,
		): boolean => {
			const surface_totale = values.reduce(
				(acc, { surface }) => acc + surface,
				0,
			);
			const surface_isolee = values
				.filter(({ isolation }) => isolation)
				.reduce((acc, { surface }) => acc + surface, 0);

			return surface_isolee > surface_totale / 2;
		};

		return isolation(murs) || isolation(plafonds);
	},
});

const isolation_planchers_hauts = defineRule({
	titre: "Isolation majoritaire des planchers hauts",
	note: "Surface majoritaire",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Annexe 9"] },
	evaluate: ({ get, situation }: Context): boolean | NonApplicable => {
		const planchers_hauts = situation.enveloppe.planchers_hauts
			.filter((item) => get("enveloppe . plancher haut . dp", item) > 0)
			.map((item) => ({
				isolation: get("enveloppe . paroi . isolation", item),
				surface: item.position.surface,
			}));

		const surfaceTotale = planchers_hauts.reduce(
			(acc, { surface }) => acc + surface,
			0,
		);
		const surfaceIsolee = planchers_hauts
			.filter(({ isolation }) => isolation)
			.reduce((acc, { surface }) => acc + surface, 0);

		return planchers_hauts.length > 0
			? surfaceIsolee > 0.5 * surfaceTotale
			: NonApplicable;
	},
});

const protection_solaire = defineRule({
	titre: "Présence de protections solaires",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Annexe 9"] },
	evaluate: ({ situation }: Context): boolean => {
		const orientationsExposees: Set<Orientation> = new Set([
			Orientation.sud,
			Orientation.est,
			Orientation.ouest,
			Orientation.horizontale,
		]);

		const baiesExposees = situation.enveloppe.baies.filter(
			({ position }) =>
				position.mitoyennete === Mitoyennete.exterieur &&
				orientationsExposees.has(position.orientation),
		);

		const surfaceTotale = situation.enveloppe.baies.reduce(
			(acc, { position }) => acc + position.surface,
			0,
		);

		const isPetiteBaie = ({ position }: Baie): boolean =>
			position.surface < 0.7 &&
			position.orientation !== Orientation.horizontale;

		const surfacePetitesBaies = baiesExposees
			.filter(isPetiteBaie)
			.reduce((acc, { position }) => acc + position.surface, 0);

		const exclurePetitesBaies = surfacePetitesBaies < 0.1 * surfaceTotale;

		const isProtegee = (baie: Baie): boolean =>
			baie.type_fermeture !== TypeFermeture.sans_fermeture ||
			baie.protection_solaire;

		return baiesExposees
			.filter((baie) => !(exclurePetitesBaies && isPetiteBaie(baie)))
			.every(isProtegee);
	},
});

const logement_traversant = defineRule({
	titre: "Logement traversant",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Annexe 9"] },
	evaluate: ({ situation }: Context) => {
		const baies = situation.enveloppe.baies.filter(
			({ position }) => position.mitoyennete === Mitoyennete.exterieur,
		);
		const surfaceParOrientation = new Map<Orientation, number>();
		for (const baie of baies) {
			const current = surfaceParOrientation.get(baie.position.orientation) ?? 0;
			surfaceParOrientation.set(
				baie.position.orientation,
				current + baie.position.surface,
			);
		}
		const surfaceTotale = baies.reduce(
			(acc, baie) => acc + baie.position.surface,
			0,
		);
		for (const surface of surfaceParOrientation.values()) {
			if (surface > 0.75 * surfaceTotale) return false;
		}
		return true;
	},
});

const confort_ete = defineRule({
	titre: "Confort d'été",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Annexe 9"] },
	evaluate: ({ get, situation }: Context): ConfortEte | NonApplicable => {
		if (get("diagnostic . methode") === Methode.immeuble) return NonApplicable;

		const inertie = get("enveloppe . inertie");
		const critereInertie =
			inertie === Inertie.tres_lourde || inertie === Inertie.lourde;
		const critereIsolationPlanchersHauts = get(
			"enveloppe . isolation planchers hauts",
		);
		const critereProtectionSolaire = get("enveloppe . protection solaire");
		const critereLogementTraversant = get("enveloppe . logement traversant");
		const critereBrasseursAir = situation.enveloppe.brasseurs_air;

		switch (true) {
			case !critereProtectionSolaire ||
				(isApplicable(critereIsolationPlanchersHauts) &&
					!critereIsolationPlanchersHauts):
				return ConfortEte.insuffisant;

			case critereProtectionSolaire &&
				(!isApplicable(critereIsolationPlanchersHauts) ||
					critereIsolationPlanchersHauts) &&
				[critereInertie, critereLogementTraversant, critereBrasseursAir].filter(
					Boolean,
				).length >= 2:
				return ConfortEte.bon;

			default:
				return ConfortEte.moyen;
		}
	},
});

export default {
	enveloppe: enveloppe,
	"enveloppe . gv": gv,
	"enveloppe . ubat": ubat,
	"enveloppe . dp": dp,
	"enveloppe . pt": pt,
	"enveloppe . sdep": sdep,
	"enveloppe . inertie": inertie,
	"enveloppe . sse": sse,
	"enveloppe . isolation murs plafonds": isolation_murs_plafonds,
	"enveloppe . isolation planchers hauts": isolation_planchers_hauts,
	"enveloppe . logement traversant": logement_traversant,
	"enveloppe . protection solaire": protection_solaire,
	"enveloppe . confort ete": confort_ete,
};
