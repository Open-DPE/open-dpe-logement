import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import { totalise, mergeParMois } from "../../mecanisms/index.js";

import { Methode } from "@open-dpe-logement/schemas/diagnostic";
import { ConfortEte, Inertie } from "@open-dpe-logement/schemas/enveloppe";
import { isEspaceTamponSolarise } from "@open-dpe-logement/schemas/enveloppe/local-non-chauffe";

import {
	Mitoyennete,
	Orientation,
	TypeVitrage,
} from "@open-dpe-logement/schemas/enveloppe/paroi";

import {
	type Baie,
	TypeFermeture,
} from "@open-dpe-logement/schemas/enveloppe/baie";

import { type ParMois, type ParParoi, type Totalise } from "../../types.js";

const enveloppe = defineRule({
	titre: "Données d'enveloppe calculées",
	formule: ({
		applicable,
		evalue,
	}: Context): {
		gv: number;
		ubat: number;
		dp: Totalise<ParParoi<number>>;
		pt: number;
		sdep: Totalise<ParParoi<number>>;
		sdep_isolee: Totalise<ParParoi<number>>;
		inertie: Inertie;
		sse: Totalise<ParMois<number>>;
		isolation_planchers_hauts?: boolean;
		logement_traversant: boolean;
		protection_solaire: boolean;
		confort_ete?: ConfortEte;
	} => ({
		gv: evalue("enveloppe . gv"),
		ubat: evalue("enveloppe . ubat"),
		dp: evalue("enveloppe . dp"),
		pt: evalue("enveloppe . pt"),
		sdep: evalue("enveloppe . sdep"),
		sdep_isolee: evalue("enveloppe . sdep . isolee"),
		inertie: evalue("enveloppe . inertie"),
		sse: evalue("enveloppe . sse"),
		...(applicable("enveloppe . isolation planchers hauts") && {
			isolation_planchers_hauts: evalue(
				"enveloppe . isolation planchers hauts",
			),
		}),
		logement_traversant: evalue("enveloppe . logement traversant"),
		protection_solaire: evalue("enveloppe . protection solaire"),
		...(applicable("enveloppe . confort ete") && {
			confort_ete: evalue("enveloppe . confort ete"),
		}),
	}),
});

const gv = defineRule({
	titre: "Déperditions thermiques totales de l'enveloppe",
	unite: "W/K",
	source: { texte: "3CL-DPE 2021", sections: ["§3"] },
	formule: ({ evalue }: Context): number =>
		evalue("enveloppe . dp").total +
		evalue("enveloppe . pt") +
		evalue("ventilation . dr"),
});

const ubat = defineRule({
	titre: "Coefficient de transmission thermique global de l'enveloppe",
	unite: "W/(m²·K)",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Annexe 8"] },
	formule: ({ evalue }: Context): number => {
		const sdep = evalue("enveloppe . sdep").total;
		const dp = evalue("enveloppe . dp").total;
		const pt = evalue("enveloppe . pt");
		return (dp + pt) / sdep;
	},
});

const dp = defineRule({
	titre: "Déperditions thermiques des parois",
	unite: "W/K",
	source: { texte: "3CL-DPE 2021", sections: ["§3"] },
	formule: ({ evalue, situation }: Context): Totalise<ParParoi<number>> =>
		totalise({
			baie: situation.enveloppe.baies
				.map((item) => evalue("enveloppe . baie . dp", item))
				.reduce((acc, dp) => acc + dp, 0),
			mur: situation.enveloppe.murs
				.map((item) => evalue("enveloppe . mur . dp", item))
				.reduce((acc, dp) => acc + dp, 0),
			plancher_bas: situation.enveloppe.planchers_bas
				.map((item) => evalue("enveloppe . plancher bas . dp", item))
				.reduce((acc, dp) => acc + dp, 0),
			plancher_haut: situation.enveloppe.planchers_hauts
				.map((item) => evalue("enveloppe . plancher haut . dp", item))
				.reduce((acc, dp) => acc + dp, 0),
			porte: situation.enveloppe.portes
				.map((item) => evalue("enveloppe . porte . dp", item))
				.reduce((acc, dp) => acc + dp, 0),
		}),
});

const pt = defineRule({
	titre: "Déperditions thermiques des ponts thermiques",
	unite: "W/K",
	source: { texte: "3CL-DPE 2021", sections: ["§3"] },
	formule: ({ evalue, situation }: Context): number =>
		situation.enveloppe.ponts_thermiques.reduce(
			(acc, item) => acc + evalue("enveloppe . pont thermique . pt", item),
			0,
		),
});

const sdep = defineRule({
	titre: "Surfaces déperditives",
	unite: "m²",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Annexe 8"] },
	formule: ({ evalue, situation }: Context): Totalise<ParParoi<number>> =>
		totalise({
			baie: situation.enveloppe.baies
				.map((item) => evalue("enveloppe . baie . sdep", item))
				.reduce((acc, sdep) => acc + sdep, 0),
			mur: situation.enveloppe.murs
				.map((item) => evalue("enveloppe . mur . sdep", item))
				.reduce((acc, sdep) => acc + sdep, 0),
			plancher_bas: situation.enveloppe.planchers_bas
				.map((item) => evalue("enveloppe . plancher bas . sdep", item))
				.reduce((acc, sdep) => acc + sdep, 0),
			plancher_haut: situation.enveloppe.planchers_hauts
				.map((item) => evalue("enveloppe . plancher haut . sdep", item))
				.reduce((acc, sdep) => acc + sdep, 0),
			porte: situation.enveloppe.portes
				.map((item) => evalue("enveloppe . porte . sdep", item))
				.reduce((acc, sdep) => acc + sdep, 0),
		}),
});

const sdep_isolee = defineRule({
	titre: "Surfaces déperditives isolées",
	unite: "m²",
	formule: ({ evalue, situation }: Context): Totalise<ParParoi<number>> =>
		totalise({
			baie: situation.enveloppe.baies
				.filter((item) => evalue("enveloppe . baie . dp", item) > 0)
				.filter(
					(item) =>
						item.vitrage.type === TypeVitrage.triple_vitrage ||
						item.vitrage.type === TypeVitrage.triple_vitrage_fe,
				)
				.reduce((acc, { position }) => acc + position.surface, 0),
			mur: situation.enveloppe.murs
				.filter((item) => evalue("enveloppe . mur . dp", item) > 0)
				.filter((item) => item.isolation.etat)
				.reduce((acc, { position }) => acc + position.surface, 0),
			plancher_bas: situation.enveloppe.planchers_bas
				.filter((item) => evalue("enveloppe . plancher bas . dp", item) > 0)
				.filter((item) => item.isolation.etat)
				.reduce((acc, { position }) => acc + position.surface, 0),
			plancher_haut: situation.enveloppe.planchers_hauts
				.filter((item) => evalue("enveloppe . plancher haut . dp", item) > 0)
				.filter((item) => item.isolation.etat)
				.reduce((acc, { position }) => acc + position.surface, 0),
			porte: situation.enveloppe.portes
				.filter((item) => evalue("enveloppe . porte . dp", item) > 0)
				.filter((item) => item.isolation === true)
				.reduce((acc, { position }) => acc + position.surface, 0),
		}),
});

const inertie = defineRule({
	titre: "Inertie de l'enveloppe",
	source: { texte: "3CL-DPE 2021", sections: ["§7.4"] },
	formule: ({ evalue, situation }: Context): Inertie => {
		const { niveaux } = situation.enveloppe;
		const surfaceParInertie = new Map<Inertie, number>();

		for (const niveau of niveaux) {
			const inertie = evalue("enveloppe . niveau . inertie", niveau);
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
	formule: ({ evalue, situation }: Context): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				...situation.enveloppe.locaux_non_chauffes
					.filter((item) => isEspaceTamponSolarise(item))
					.map((item) => evalue("enveloppe . local non chauffe . sse", item)),

				...situation.enveloppe.baies.map((item) =>
					evalue("enveloppe . baie . sse", item),
				),
			),
		),
});

/** Planchers hauts déperditifs du logement. */
const planchersHautsDeperditifs = ({ evalue, situation }: Context) =>
	situation.enveloppe.planchers_hauts.filter(
		(item) => evalue("enveloppe . plancher haut . dp", item) > 0,
	);

const isolation_planchers_hauts = defineRule({
	titre: "Isolation majoritaire des planchers hauts",
	note: "Surface majoritaire",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Annexe 9"] },
	condition: (ctx: Context): boolean =>
		planchersHautsDeperditifs(ctx).length > 0,
	formule: (ctx: Context): boolean => {
		const planchers_hauts = planchersHautsDeperditifs(ctx).map((item) => ({
			isolation: ctx.evalue("enveloppe . paroi . isolation", item),
			surface: item.position.surface,
		}));

		const surfaceTotale = planchers_hauts.reduce(
			(acc, { surface }) => acc + surface,
			0,
		);
		const surfaceIsolee = planchers_hauts
			.filter(({ isolation }) => isolation)
			.reduce((acc, { surface }) => acc + surface, 0);

		return surfaceIsolee > 0.5 * surfaceTotale;
	},
});

const protection_solaire = defineRule({
	titre: "Présence de protections solaires",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Annexe 9"] },
	formule: ({ situation }: Context): boolean => {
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
	formule: ({ situation }: Context) => {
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
	// Indicateur propre au logement : non défini pour un DPE immeuble
	condition: ({ evalue }: Context): boolean =>
		evalue("diagnostic . methode") !== Methode.immeuble,
	formule: ({ applicable, evalue, situation }: Context): ConfortEte => {
		const inertie = evalue("enveloppe . inertie");
		const critereInertie =
			inertie === Inertie.tres_lourde || inertie === Inertie.lourde;
		// Sans plancher haut déperditif, le critère n'est pas évalué
		const critereIsolationPlanchersHauts = applicable(
			"enveloppe . isolation planchers hauts",
		)
			? evalue("enveloppe . isolation planchers hauts")
			: null;
		const critereProtectionSolaire = evalue("enveloppe . protection solaire");
		const critereLogementTraversant = evalue("enveloppe . logement traversant");
		const critereBrasseursAir = situation.enveloppe.brasseurs_air;

		switch (true) {
			case !critereProtectionSolaire ||
				critereIsolationPlanchersHauts === false:
				return ConfortEte.insuffisant;

			case critereProtectionSolaire &&
				critereIsolationPlanchersHauts !== false &&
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
	"enveloppe . sdep . isolee": sdep_isolee,
	"enveloppe . inertie": inertie,
	"enveloppe . sse": sse,
	"enveloppe . isolation planchers hauts": isolation_planchers_hauts,
	"enveloppe . logement traversant": logement_traversant,
	"enveloppe . protection solaire": protection_solaire,
	"enveloppe . confort ete": confort_ete,
};
