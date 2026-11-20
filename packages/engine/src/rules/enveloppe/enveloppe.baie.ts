import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import tables from "../../tables/index.js";

import {
	interpolation,
	totalise,
	createParMois,
} from "../../mecanisms/index.js";

import {
	type ParMois,
	type Totalise,
	type NonNullableAll,
	NonApplicable,
	isApplicable,
} from "../../types.js";

import {
	type Baie,
	type Fenetre,
	type VitrageSimple,
	type VitrageComplexe,
	type Survitrage,
	TypeBaie,
	TypeFermeture,
	TypeSurvitrage,
	NatureLameAir,
	isFenetre,
	isVitrageComplexe,
} from "@open-dpe-logement/schemas/enveloppe/baie";

import {
	isMasqueProche,
	isMasqueLointainHomogene,
	isMasqueLointainNonHomogene,
} from "@open-dpe-logement/schemas/enveloppe/masque";

import {
	MateriauMenuiserie,
	Mitoyennete,
	TypeVitrage,
} from "@open-dpe-logement/schemas/enveloppe/paroi";

import { isEspaceTamponSolarise } from "@open-dpe-logement/schemas/enveloppe/local-non-chauffe";

export type Scope<T extends Baie = Baie> = T;

const baie = defineRule({
	titre: "Données calculées de la baie",
	evaluate: (
		{ get }: Context,
		scope: Scope,
	): {
		dp: number;
		u: number;
		deltar: 0.08 | 0.15 | 0.19 | 0.25 | 0;
		uw: number;
		uw1: number;
		uw2: number | NonApplicable;
		ug: number;
		sse: Totalise<ParMois<number>>;
		c1: ParMois<number>;
		t: number;
		fe: number;
		fe1: number;
		fe2: number;
		omb: number;
		sw: number;
		sw1: number;
		sw2: number | NonApplicable;
		est_double_fenetre: boolean;
		b: number;
		aiu: number;
		isolation: boolean;
	} => ({
		dp: get("enveloppe . baie . dp", scope),
		u: get("enveloppe . baie . u", scope),
		deltar: get("enveloppe . baie . deltar", scope),
		uw: get("enveloppe . baie . uw", scope),
		uw1: get("enveloppe . baie . uw1", scope),
		uw2: get("enveloppe . baie . uw2", scope),
		ug: get("enveloppe . baie . ug", scope),
		sse: get("enveloppe . baie . sse", scope),
		c1: get("enveloppe . baie . c1", scope),
		t: get("enveloppe . baie . t", scope),
		fe: get("enveloppe . baie . fe", scope),
		fe1: get("enveloppe . baie . fe1", scope),
		fe2: get("enveloppe . baie . fe2", scope),
		omb: get("enveloppe . baie . omb", scope),
		sw: get("enveloppe . baie . sw", scope),
		sw1: get("enveloppe . baie . sw1", scope),
		sw2: get("enveloppe . baie . sw2", scope),
		est_double_fenetre: get("enveloppe . baie . est double fenetre", scope),
		b: get("enveloppe . paroi . b", scope),
		aiu: get("enveloppe . paroi . aiu", scope),
		isolation: get("enveloppe . paroi . isolation", scope),
	}),
});

const dp = defineRule({
	titre: "Déperditions thermiques de la baie",
	unite: "W/K",
	source: { texte: "3CL-DPE 2021", sections: ["§3"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		if (get("enveloppe . baie . est double fenetre", scope)) return 0;
		const u = get("enveloppe . baie . u", scope);
		const b = get("enveloppe . paroi . b", scope);
		const sdep = scope.position.surface;
		return sdep * b * u;
	},
});

const u = defineRule({
	titre: "Coefficient de transmission thermique de la baie",
	unite: "W/(m²·K)",
	source: { texte: "3CL-DPE 2021", sections: ["§3.3"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		if (scope.u) return scope.u;
		const uw = get("enveloppe . baie . uw", scope);
		const deltar = get("enveloppe . baie . deltar", scope);
		if (deltar === 0) return uw;
		return interpolation({
			x: uw,
			points: tables["enveloppe . ujn"]
				.get({ deltar })
				.map(({ uw, ujn }) => ({ x: uw, y: ujn })),
		});
	},
});

const deltar = defineRule({
	titre: "Résistance thermique additionnelle de la fermeture",
	unite: "m²K/W",
	source: { texte: "3CL-DPE 2021", sections: ["§3.3.3"] },
	evaluate: (
		ctx: Context,
		{ type_fermeture }: Scope,
	): 0.08 | 0.15 | 0.19 | 0.25 | 0 => {
		switch (type_fermeture) {
			case TypeFermeture.jalousie_accordeon:
			case TypeFermeture.fermeture_lames_orientables:
			case TypeFermeture.venitiens_exterieurs_metal:
			case TypeFermeture.volet_battant_avec_ajours_fixes:
			case TypeFermeture.persiennes_avec_ajours_fixes:
				return 0.08;
			case TypeFermeture.fermeture_sans_ajours:
			case TypeFermeture.volets_roulants_aluminium:
				return 0.15;
			case TypeFermeture.volets_roulants_pvc_bois_epaisseur_lte_12mm:
			case TypeFermeture.persienne_coulissante_epaisseur_lte_22mm:
			case TypeFermeture.volet_battant_pvc_bois_epaisseur_lte_22mm:
				return 0.19;
			case TypeFermeture.volets_roulants_pvc_bois_epaisseur_gt_12mm:
			case TypeFermeture.persienne_coulissante_epaisseur_gt_22mm:
			case TypeFermeture.volet_battant_pvc_bois_epaisseur_gt_22mm:
			case TypeFermeture.fermeture_isolee_sans_ajours:
				return 0.25;
			case TypeFermeture.sans_fermeture:
				return 0;
		}
	},
});

const uw = defineRule({
	titre: "Coefficient de transmission thermique de la menuiserie + vitrage",
	unite: "W/(m²·K)",
	source: { texte: "3CL-DPE 2021", sections: ["§3.3.2"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		const uw1 = get("enveloppe . baie . uw1", scope);
		const uw2 = get("enveloppe . baie . uw2", scope);
		return isApplicable(uw2) ? 1 / (1 / uw1 + 1 / uw2 + 0.07) : uw1;
	},
});

const uw1 = defineRule({
	titre:
		"Coefficient de transmission thermique de la menuiserie + vitrage - Baie principale",
	unite: "W/(m²·K)",
	source: { texte: "3CL-DPE 2021", sections: ["§3.3.2"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		if (scope.uw) return scope.uw;

		switch (scope.type) {
			case TypeBaie.brique_verre_creuse:
				return 2;
			case TypeBaie.brique_verre_pleine:
				return 3.5;
			case TypeBaie.polycarbonate:
				return 3;

			default: {
				return interpolation({
					x: get("enveloppe . baie . ug", scope),
					points: tables["enveloppe . uw"]
						.get({
							type_baie: scope.type,
							soubassement: scope.menuiserie.soubassement,
							materiau: get("enveloppe . baie . materiau", scope),
							rupteur_pont_thermique: get(
								"enveloppe . baie . rupteur pont thermique",
								scope,
							),
						})
						.map((value) => ({
							x: value["ug"],
							y: value["uw"],
						})),
				});
			}
		}
	},
});

const uw2 = defineRule({
	titre:
		"Coefficient de transmission thermique de la menuiserie + vitrage - Double fenêtre",
	unite: "W/(m²·K)",
	source: { texte: "3CL-DPE 2021", sections: ["§3.3.2"] },
	evaluate: ({ get }: Context, scope: Scope): number | NonApplicable => {
		const doubleFenetre = get("enveloppe . baie . double fenetre", scope);
		return doubleFenetre
			? get("enveloppe . baie . uw1", doubleFenetre)
			: NonApplicable;
	},
});

const ug = defineRule({
	titre: "Coefficient de transmission thermique du vitrage",
	unite: "W/(m²·K)",
	source: { texte: "3CL-DPE 2021", sections: ["§3.3.1"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		if (scope.ug) return scope.ug;

		switch (scope.type) {
			case TypeBaie.brique_verre_creuse:
			case TypeBaie.brique_verre_pleine:
			case TypeBaie.polycarbonate:
				return 5.8;

			default: {
				const vitrage = get("enveloppe . baie . vitrage", scope);
				switch (vitrage.type) {
					case TypeVitrage.double_vitrage:
					case TypeVitrage.double_vitrage_fe:
					case TypeVitrage.triple_vitrage:
					case TypeVitrage.triple_vitrage_fe:
						return tables["enveloppe . ug"].get({
							type_vitrage: vitrage.type,
							inclinaison: scope.position.inclinaison,
							nature_lame_air: vitrage.nature_lame,
							epaisseur_lame: vitrage.epaisseur_lame,
						});

					case TypeVitrage.simple_vitrage: {
						const survitrage = get("enveloppe . baie . survitrage", scope);
						if (!survitrage) return 5.8;

						return (
							0.1 +
							tables["enveloppe . ug"].get({
								type_vitrage:
									survitrage.type === TypeSurvitrage.survitrage_fe
										? TypeVitrage.double_vitrage_fe
										: TypeVitrage.double_vitrage,
								inclinaison: scope.position.inclinaison,
								nature_lame_air: NatureLameAir.air,
								epaisseur_lame: survitrage.epaisseur_lame,
							})
						);
					}
				}
			}
		}
	},
});

const sw = defineRule({
	titre: "Proportion d'énergie solaire incidente de la baie",
	source: { texte: "3CL-DPE 2021", sections: ["§6.2.1"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		const sw1 = get("enveloppe . baie . sw1", scope);
		const sw2 = get("enveloppe . baie . sw2", scope);
		return isApplicable(sw2) ? sw1 * sw2 : sw1;
	},
});

const sw1 = defineRule({
	titre: "Proportion d'énergie solaire incidente de la baie principale",
	source: { texte: "3CL-DPE 2021", sections: ["§6.2.1"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		if (scope.sw) return scope.sw;

		switch (scope.type) {
			case TypeBaie.polycarbonate:
			case TypeBaie.brique_verre_creuse:
			case TypeBaie.brique_verre_pleine:
				return 0.4;
			default: {
				const vitrage = get("enveloppe . baie . vitrage", scope);
				const query = {
					type_baie: scope.type,
					type_vitrage: vitrage.type,
					type_pose: scope.position.type_pose,
					soubassement: scope.menuiserie.soubassement,
					materiau: get("enveloppe . baie . materiau", scope),
					rupteur_pont_thermique: get(
						"enveloppe . baie . rupteur pont thermique",
						scope,
					),
				};

				switch (vitrage.type) {
					case TypeVitrage.double_vitrage:
					case TypeVitrage.double_vitrage_fe:
					case TypeVitrage.triple_vitrage:
					case TypeVitrage.triple_vitrage_fe: {
						return tables["enveloppe . sw"].get(query);
					}
					default: {
						const survitrage = get("enveloppe . baie . survitrage", scope);
						return survitrage
							? tables["enveloppe . sw"].get({
									...query,
									type_vitrage:
										survitrage.type === TypeSurvitrage.survitrage_fe
											? TypeVitrage.double_vitrage_fe
											: TypeVitrage.double_vitrage,
								})
							: tables["enveloppe . sw"].get(query);
					}
				}
			}
		}
	},
});

const sw2 = defineRule({
	titre: "Proportion d'énergie solaire incidente de la double fenêtre",
	source: { texte: "3CL-DPE 2021", sections: ["§6.2.1"] },
	evaluate: ({ get }: Context, scope: Scope): number | NonApplicable => {
		const doubleFenetre = get("enveloppe . baie . double fenetre", scope);
		return doubleFenetre
			? get("enveloppe . baie . sw1", doubleFenetre)
			: NonApplicable;
	},
});

const sse = defineRule({
	titre: "Surface sud équivalente",
	unite: "m²",
	source: { texte: "3CL-DPE 2021", sections: ["§6.2"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/58" },
	],
	evaluate: ({ get }: Context, scope: Scope): Totalise<ParMois<number>> => {
		if (get("enveloppe . baie . est double fenetre", scope))
			return totalise(createParMois(() => 0));

		const { surface, mitoyennete } = scope.position;
		const t = get("enveloppe . baie . t", scope);
		const c1 = get("enveloppe . baie . c1", scope);
		const fe = get("enveloppe . baie . fe", scope);
		const sw = get("enveloppe . baie . sw", scope);

		switch (mitoyennete) {
			case Mitoyennete.exterieur:
			case Mitoyennete.local_non_chauffe: {
				return totalise(
					createParMois((mois) => surface * sw * fe * c1[mois] * t),
				);
			}
			default:
				return totalise(createParMois(() => 0));
		}
	},
});

const t = defineRule({
	titre: "Coefficient de transparence",
	source: { texte: "3CL-DPE 2021", sections: ["§6.2"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/58" },
	],
	evaluate: ({ get }: Context, { position }: Scope): number => {
		switch (position.mitoyennete) {
			case Mitoyennete.exterieur:
				return 1;
			case Mitoyennete.local_non_chauffe: {
				const { local_non_chauffe } = position;
				return isEspaceTamponSolarise(local_non_chauffe)
					? get("enveloppe . local non chauffe . t", local_non_chauffe)
					: 0;
			}

			default:
				return 0;
		}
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

const fe = defineRule({
	titre: "Facteur d'ensoleillement",
	source: { texte: "3CL-DPE 2021", sections: ["§6.2.2"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		const fe1 = get("enveloppe . baie . fe1", scope);
		const fe2 = get("enveloppe . baie . fe2", scope);
		return fe1 * fe2;
	},
});

const fe1 = defineRule({
	titre: "Facteur d'ensoleillement dû aux masques proches",
	source: { texte: "3CL-DPE 2021", sections: ["§6.2.2.2.1"] },
	evaluate: ({ get }: Context, scope: Scope): number =>
		Math.min(
			1,
			...scope.position.masques
				.filter((item) => isMasqueProche(item))
				.map((item) =>
					get("enveloppe . masque . fe1", { ...item, baie: scope }),
				),
		),
});

const fe2 = defineRule({
	titre: "Facteur d'ensoleillement dû aux masques lointains",
	source: { texte: "3CL-DPE 2021", sections: ["§6.2.2.2"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		const omb = get("enveloppe . baie . omb", scope);
		return Math.min(
			(100 - omb) / 100,
			...scope.position.masques
				.filter((item) => isMasqueLointainHomogene(item))
				.map((item) =>
					get("enveloppe . masque . fe2", { ...item, baie: scope }),
				),
		);
	},
});

const omb = defineRule({
	titre: "Coefficient d'ombrage dû aux masques lointains non homogènes",
	unite: "%",
	source: { texte: "3CL-DPE 2021", sections: ["§6.2.2.2.2"] },
	evaluate: ({ get }: Context, scope: Scope): number =>
		Math.min(
			100,
			scope.position.masques
				.filter((masque) => isMasqueLointainNonHomogene(masque))
				.reduce(
					(acc, masque) =>
						acc + get("enveloppe . masque . omb", { ...masque, baie: scope }),
					0,
				),
		),
});

const vitrage = defineRule({
	titre: "Vitrage",
	export: false,
	source: { texte: "3CL-DPE 2021", sections: ["§3.3.1"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/55" },
	],
	evaluate: (
		{ get }: Context,
		scope: Scope<Fenetre>,
	): NonNullableAll<VitrageSimple> | NonNullableAll<VitrageComplexe> => {
		const val = scope.vitrage;
		const annee_installation = get(
			"enveloppe . baie . annee installation",
			scope,
		);
		return isVitrageComplexe(val)
			? {
					...val,
					nature_lame:
						val.nature_lame ??
						(annee_installation >= 2006
							? NatureLameAir.argon
							: NatureLameAir.air),
					epaisseur_lame: val.epaisseur_lame ?? 6,
				}
			: {
					type: val.type,
				};
	},
});

const materiau = defineRule({
	titre: "Matériau de la menuiserie",
	export: false,
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/55" },
	],
	evaluate: ({ get }: Context, scope: Scope<Fenetre>): MateriauMenuiserie =>
		scope.menuiserie.materiau ?? MateriauMenuiserie.pvc,
});

const rupteur_pont_thermique = defineRule({
	titre: "Présence de rupteur de pont thermique",
	export: false,
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/55" },
	],
	evaluate: (ctx: Context, scope: Scope): boolean =>
		isFenetre(scope)
			? (scope.menuiserie?.rupteur_pont_thermique ?? false)
			: false,
});

const survitrage = defineRule({
	titre: "Survitrage",
	export: false,
	source: { texte: "3CL-DPE 2021", sections: ["§3.3.1"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/55" },
	],
	evaluate: (ctx: Context, scope: Scope): NonNullableAll<Survitrage> | null =>
		scope.survitrage
			? {
					type: scope.survitrage.type,
					epaisseur_lame: Math.min(scope.survitrage.epaisseur_lame ?? 6, 20),
				}
			: null,
});

const annee_installation = defineRule({
	titre: "Année d'installation du vitrage",
	export: false,
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/55" },
	],
	evaluate: ({ situation }: Context, scope: Scope): number =>
		scope.annee_installation ?? situation.batiment.annee_construction,
});

const est_double_fenetre = defineRule({
	titre:
		"Baie retenue comme une double fenêtre pour les calculs (partie secondaire)",
	note: "DP et Sse sont alors négligés",
	evaluate: ({ get }: Context, scope: Scope): boolean => {
		const doubleFenetre = get("enveloppe . baie . double fenetre", scope);
		if (!doubleFenetre) return false;
		const uw1 = get("enveloppe . baie . uw1", scope);
		const uw2 = get("enveloppe . baie . uw1", doubleFenetre);
		if (uw1 !== uw2) return uw2 < uw1;
		return doubleFenetre.reference < scope.reference;
	},
});

const double_fenetre = defineRule({
	titre: "Double fenêtre",
	prive: true,
	evaluate: ({ situation }: Context, { position }: Scope): Scope | null =>
		position.reference_baie
			? (situation.enveloppe.baies.find(
					({ reference }) => reference === position.reference_baie,
				) ?? null)
			: null,
});

export default {
	"enveloppe . baie": baie,
	"enveloppe . baie . dp": dp,
	"enveloppe . baie . u": u,
	"enveloppe . baie . deltar": deltar,
	"enveloppe . baie . uw": uw,
	"enveloppe . baie . uw1": uw1,
	"enveloppe . baie . uw2": uw2,
	"enveloppe . baie . ug": ug,
	"enveloppe . baie . sse": sse,
	"enveloppe . baie . c1": c1,
	"enveloppe . baie . t": t,
	"enveloppe . baie . fe": fe,
	"enveloppe . baie . fe1": fe1,
	"enveloppe . baie . fe2": fe2,
	"enveloppe . baie . omb": omb,
	"enveloppe . baie . sw": sw,
	"enveloppe . baie . sw1": sw1,
	"enveloppe . baie . sw2": sw2,
	"enveloppe . baie . vitrage": vitrage,
	"enveloppe . baie . materiau": materiau,
	"enveloppe . baie . rupteur pont thermique": rupteur_pont_thermique,
	"enveloppe . baie . survitrage": survitrage,
	"enveloppe . baie . annee installation": annee_installation,
	"enveloppe . baie . est double fenetre": est_double_fenetre,
	"enveloppe . baie . double fenetre": double_fenetre,
};
