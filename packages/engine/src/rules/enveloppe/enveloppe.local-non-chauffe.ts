import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import tables from "../../tables/index.js";
import { type Totalise, type ParMois, NonApplicable } from "../../types.js";
import {
	moyenne,
	moyennePonderee,
	totalise,
	createParMois,
	mergeParMois,
} from "../../mecanisms/index.js";

import {
	type Paroi as ParoiDeperditive,
	Mitoyennete,
	Orientation,
	isBaie,
} from "@open-dpe-logement/schemas/enveloppe/paroi";

import {
	type LocalNonChauffe,
	type AutreLocalNonChauffe,
	type EspaceTamponSolarise,
	TypeLocalNonChauffe,
	isAutreLocalNonChauffe,
	isEspaceTamponSolarise,
} from "@open-dpe-logement/schemas/enveloppe/local-non-chauffe";

export type Scope<T extends LocalNonChauffe = LocalNonChauffe> = T;

const local_non_chauffe = defineRule({
	titre: "Données calculées du local non chauffé",
	evaluate: (
		{ get }: Context,
		scope: Scope,
	): {
		b: number;
		uvue: 0 | 0.3 | 3 | 9 | NonApplicable;
		aue: number | NonApplicable;
		aue_isole: number | NonApplicable;
		isolation_aue: boolean | NonApplicable;
		aiu: number | NonApplicable;
		aiu_isole: number | NonApplicable;
		isolation_aiu: boolean | NonApplicable;
		sse: Totalise<ParMois<number>> | NonApplicable;
		ssd: Totalise<ParMois<number>> | NonApplicable;
		sst: Totalise<ParMois<number>> | NonApplicable;
		t: number | NonApplicable;
		orientations: Array<Orientation> | NonApplicable;
	} => ({
		b: get("enveloppe . local non chauffe . b", scope),
		uvue: isAutreLocalNonChauffe(scope)
			? get("enveloppe . local non chauffe . uvue", scope)
			: NonApplicable,
		aue: isAutreLocalNonChauffe(scope)
			? get("enveloppe . local non chauffe . aue", scope)
			: NonApplicable,
		aue_isole: isAutreLocalNonChauffe(scope)
			? get("enveloppe . local non chauffe . aue isole", scope)
			: NonApplicable,
		isolation_aue: isAutreLocalNonChauffe(scope)
			? get("enveloppe . local non chauffe . isolation aue", scope)
			: NonApplicable,
		aiu: isAutreLocalNonChauffe(scope)
			? get("enveloppe . local non chauffe . aiu", scope)
			: NonApplicable,
		aiu_isole: isAutreLocalNonChauffe(scope)
			? get("enveloppe . local non chauffe . aiu isole", scope)
			: NonApplicable,
		isolation_aiu: isAutreLocalNonChauffe(scope)
			? get("enveloppe . local non chauffe . isolation aiu", scope)
			: NonApplicable,
		sse: isEspaceTamponSolarise(scope)
			? get("enveloppe . local non chauffe . sse", scope)
			: NonApplicable,
		ssd: isEspaceTamponSolarise(scope)
			? get("enveloppe . local non chauffe . ssd", scope)
			: NonApplicable,
		sst: isEspaceTamponSolarise(scope)
			? get("enveloppe . local non chauffe . sst", scope)
			: NonApplicable,
		t: isEspaceTamponSolarise(scope)
			? get("enveloppe . local non chauffe . t", scope)
			: NonApplicable,
		orientations: isEspaceTamponSolarise(scope)
			? get("enveloppe . local non chauffe . orientations", scope)
			: NonApplicable,
	}),
});

const b = defineRule({
	titre: "Coefficient de réduction des déperditions thermiques",
	source: { texte: "3CL-DPE 2021", sections: ["§3.1"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/45" },
	],
	evaluate: ({ get }: Context, scope: Scope): number => {
		// Espace tampon solarisé
		if (isEspaceTamponSolarise(scope))
			return moyenne(
				...get("enveloppe . local non chauffe . parois mitoyennes", scope).map(
					(paroi) => get("enveloppe . paroi . b", paroi),
				),
			);

		// Autres locaux non chauffés
		const aue = get("enveloppe . local non chauffe . aue", scope);
		const aiu = get("enveloppe . local non chauffe . aiu", scope);
		if (aue === 0) return 0;
		return tables["enveloppe . blnc"].get({
			aiu_aue: aiu / aue,
			uvue: get("enveloppe . local non chauffe . uvue", scope),
			isolation_aue: get(
				"enveloppe . local non chauffe . isolation aue",
				scope,
			),
			isolation_aiu: get(
				"enveloppe . local non chauffe . isolation aiu",
				scope,
			),
		});
	},
});

const uvue = defineRule({
	titre: "Coefficient de transmission thermique équivalent",
	unite: "W/(m²·K)",
	source: { texte: "3CL-DPE 2021", sections: ["§3.1"] },
	evaluate: (
		ctx: Context,
		{ type }: Scope<AutreLocalNonChauffe>,
	): 0 | 0.3 | 3 | 9 => {
		switch (type) {
			case TypeLocalNonChauffe.garage:
			case TypeLocalNonChauffe.garage_collectif:
			case TypeLocalNonChauffe.cellier:
			case TypeLocalNonChauffe.comble_faiblement_ventile:
			case TypeLocalNonChauffe.circulation_avec_bouche_ou_gaine_desenfumage_ouverte:
			case TypeLocalNonChauffe.hall_entree_sans_fermeture_automatique:
			case TypeLocalNonChauffe.autres:
				return 3;
			case TypeLocalNonChauffe.comble_tres_faiblement_ventile:
			case TypeLocalNonChauffe.circulation_avec_ouverture_exterieure:
			case TypeLocalNonChauffe.hall_entree_avec_fermeture_automatique:
				return 0.3;
			case TypeLocalNonChauffe.comble_fortement_ventile:
				return 9;
			case TypeLocalNonChauffe.circulation_sans_ouverture_exterieure:
				return 0;
		}
	},
});

const aue = defineRule({
	titre: "Somme des surfaces donnant sur l'extérieur ou en contact avec le sol",
	unite: "m²",
	source: { texte: "3CL-DPE 2021", sections: ["§3.1"] },
	evaluate: (
		{ get }: Context,
		{ parois, baies }: Scope<AutreLocalNonChauffe>,
	): number =>
		parois.reduce(
			(acc, item) =>
				acc + get("enveloppe . local non chauffe . paroi . aue", item),
			0,
		) +
		baies.reduce(
			(acc, item) =>
				acc + get("enveloppe . local non chauffe . baie . aue", item),
			0,
		),
});

const aue_isole = defineRule({
	titre:
		"Somme des surfaces isolées donnant sur l'extérieur ou en contact avec le sol",
	unite: "m²",
	source: { texte: "3CL-DPE 2021", sections: ["§3.1"] },
	evaluate: (
		ctx: Context,
		{ parois, baies }: Scope<AutreLocalNonChauffe>,
	): number =>
		parois
			.filter((item) =>
				ctx.get("enveloppe . local non chauffe . paroi . isolation", item),
			)
			.reduce(
				(acc, item) =>
					acc + ctx.get("enveloppe . local non chauffe . paroi . aue", item),
				0,
			) +
		baies
			.filter((item) =>
				ctx.get("enveloppe . local non chauffe . baie . isolation", item),
			)
			.reduce(
				(acc, item) =>
					acc + ctx.get("enveloppe . local non chauffe . baie . aue", item),
				0,
			),
});

const isolation_aue = defineRule({
	titre:
		"Isolation des surfaces donnant sur l'extérieur ou en contact avec le sol",
	source: { texte: "3CL-DPE 2021", sections: ["§3.1"] },
	evaluate: ({ get }: Context, scope: Scope<AutreLocalNonChauffe>): boolean => {
		const aue = get("enveloppe . local non chauffe . aue", scope);
		const aue_isole = get("enveloppe . local non chauffe . aue isole", scope);
		return aue_isole > aue / 2;
	},
});

const aiu = defineRule({
	titre: "Somme des surfaces donnant sur un espace chauffé",
	unite: "m²",
	source: { texte: "3CL-DPE 2021", sections: ["§3.1"] },
	evaluate: ({ get }: Context, scope: Scope<AutreLocalNonChauffe>): number =>
		scope.baies.reduce(
			(acc, item) =>
				acc + get("enveloppe . local non chauffe . baie . aiu", item),
			0,
		) +
		scope.parois.reduce(
			(acc, item) =>
				acc + get("enveloppe . local non chauffe . paroi . aiu", item),
			0,
		) +
		get("enveloppe . local non chauffe . parois mitoyennes", scope).reduce(
			(acc, item) => acc + get("enveloppe . paroi . aiu", item),
			0,
		),
});

const aiu_isole = defineRule({
	titre: "Somme des surfaces isolées donnant sur un espace chauffé",
	unite: "m²",
	source: { texte: "3CL-DPE 2021", sections: ["§3.1"] },
	evaluate: ({ get }: Context, scope: Scope<AutreLocalNonChauffe>): number =>
		scope.baies
			.filter((item) =>
				get("enveloppe . local non chauffe . baie . isolation", item),
			)
			.reduce(
				(acc, item) =>
					acc + get("enveloppe . local non chauffe . baie . aiu", item),
				0,
			) +
		scope.parois
			.filter((item) =>
				get("enveloppe . local non chauffe . paroi . isolation", item),
			)
			.reduce(
				(acc, item) =>
					acc + get("enveloppe . local non chauffe . paroi . aiu", item),
				0,
			) +
		get("enveloppe . local non chauffe . parois mitoyennes", scope)
			.filter((item) => get("enveloppe . paroi . isolation", item))
			.reduce((acc, item) => acc + get("enveloppe . paroi . aiu", item), 0),
});

const isolation_aiu = defineRule({
	titre: "Isolation des surfaces donnant sur un espace chauffé",
	source: { texte: "3CL-DPE 2021", sections: ["§3.1"] },
	evaluate: ({ get }: Context, scope: Scope<AutreLocalNonChauffe>): boolean => {
		const aiu = get("enveloppe . local non chauffe . aiu", scope);
		const aiu_isole = get("enveloppe . local non chauffe . aiu isole", scope);
		return aiu_isole > aiu / 2;
	},
});

const sse = defineRule({
	titre: "Surface sud équivalente",
	unite: "m²",
	source: { texte: "3CL-DPE 2021", sections: ["§6.3"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/48" },
	],
	evaluate: (
		{ get }: Context,
		scope: Scope<EspaceTamponSolarise>,
	): Totalise<ParMois<number>> => {
		const b = get("enveloppe . local non chauffe . b", scope);
		const ssd = get("enveloppe . local non chauffe . ssd", scope);
		const sst = get("enveloppe . local non chauffe . sst", scope);
		return totalise(createParMois((m) => (sst[m] - ssd[m]) * b));
	},
});

const ssd = defineRule({
	titre: "Surface sud équivalente représentant les apports directs",
	unite: "m²",
	source: { texte: "3CL-DPE 2021", sections: ["§6.3"] },
	evaluate: (
		{ get }: Context,
		scope: Scope<EspaceTamponSolarise>,
	): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				...get("enveloppe . local non chauffe . parois mitoyennes", scope)
					.filter((item) => isBaie(item))
					.map((item) => get("enveloppe . baie . sse", item)),
			),
		),
});

const sst = defineRule({
	titre:
		"Surface sud équivalente représentant les apports totaux par la véranda",
	unite: "m²",
	source: { texte: "3CL-DPE 2021", sections: ["§6.3"] },
	evaluate: (
		ctx: Context,
		scope: Scope<EspaceTamponSolarise>,
	): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				...scope.baies.map((item) =>
					ctx.get("enveloppe . local non chauffe . baie . sst", item),
				),
			),
		),
});

const t = defineRule({
	titre: "Coefficient de transparence moyen",
	source: { texte: "3CL-DPE 2021", sections: ["§6.3"] },
	evaluate: ({ get }: Context, scope: Scope<EspaceTamponSolarise>): number => {
		const baies = scope.baies
			.filter(({ position }) => position.mitoyennete === Mitoyennete.exterieur)
			.map((item) => ({
				t: get("enveloppe . local non chauffe . baie . t", item),
				surface: item.position.surface,
			}));

		const surfaceParT = new Map<number, number>();
		for (const baie of baies)
			surfaceParT.set(baie.t, (surfaceParT.get(baie.t) ?? 0) + baie.surface);

		const max = Math.max(...surfaceParT.values());
		const majoritaires = [...surfaceParT].filter(
			([, surface]) => surface === max,
		);
		if (majoritaires.length === 1) return majoritaires[0]![0];

		return moyennePonderee({
			values: [...surfaceParT.keys()],
			weights: [...surfaceParT.values()],
		});
	},
});

type OrientationEts = Exclude<Orientation, typeof Orientation.horizontale>;

const orientations = defineRule({
	titre: "Orientations principales des baies",
	source: { texte: "3CL-DPE 2021", sections: ["§3.1"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/59" },
	],
	evaluate: (
		ctx: Context,
		scope: Scope<EspaceTamponSolarise>,
	): Array<OrientationEts> => {
		const parOrientation = new Map<OrientationEts, number>();

		for (const baie of scope.baies) {
			const { mitoyennete, orientation, surface } = baie.position;
			if (mitoyennete !== Mitoyennete.exterieur) continue;
			if (orientation === Orientation.horizontale) continue;

			const current = parOrientation.get(orientation) ?? 0;
			parOrientation.set(orientation, current + surface);
		}

		if (parOrientation.size === 0) return [];

		const max = Math.max(...parOrientation.values());
		return [...parOrientation.entries()]
			.filter(([, aue]) => aue === max)
			.map(([orientation]) => orientation);
	},
});

const parois_mitoyennes = defineRule({
	titre: "Parois déperditives associées",
	prive: true,
	evaluate: (
		{ situation }: Context,
		scope: Scope<LocalNonChauffe>,
	): ParoiDeperditive[] =>
		[
			...situation.enveloppe.baies,
			...situation.enveloppe.murs,
			...situation.enveloppe.planchers_bas,
			...situation.enveloppe.planchers_hauts,
			...situation.enveloppe.portes,
		].filter(
			(paroi) => paroi.position.reference_local_non_chauffe === scope.reference,
		),
});

export default {
	"enveloppe . local non chauffe": local_non_chauffe,
	"enveloppe . local non chauffe . b": b,
	"enveloppe . local non chauffe . uvue": uvue,
	"enveloppe . local non chauffe . aue": aue,
	"enveloppe . local non chauffe . aue isole": aue_isole,
	"enveloppe . local non chauffe . isolation aue": isolation_aue,
	"enveloppe . local non chauffe . aiu": aiu,
	"enveloppe . local non chauffe . aiu isole": aiu_isole,
	"enveloppe . local non chauffe . isolation aiu": isolation_aiu,
	"enveloppe . local non chauffe . sse": sse,
	"enveloppe . local non chauffe . ssd": ssd,
	"enveloppe . local non chauffe . sst": sst,
	"enveloppe . local non chauffe . t": t,
	"enveloppe . local non chauffe . orientations": orientations,
	"enveloppe . local non chauffe . parois mitoyennes": parois_mitoyennes,
};
