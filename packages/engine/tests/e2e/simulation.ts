import type { Diagnostic } from "@open-dpe-logement/schemas";
import { isSystemeHydraulique } from "@open-dpe-logement/schemas/chauffage/systeme";
import { type Context, createContext } from "../../src/index.js";
import { registry } from "../../src/rules/index.js";

/** Règles publiques du registre. */
export const REGLES = Object.entries(registry)
	.filter(([, rule]) => !("prive" in rule && rule.prive))
	.map(([key]) => key);

/** Accès non typés au contexte : les règles sont parcourues par leur nom. */
type Evalue = (rule: string, scope?: unknown) => unknown;
type Applicable = (rule: string, scope?: unknown) => boolean;

type Entite = { reference: string };

/** Entités dédoublonnées par référence (générateur à plusieurs usages). */
const uniques = <T extends Entite>(items: T[]): T[] => [
	...new Map(items.map((item) => [item.reference, item])).values(),
];

/**
 * Scopes de chaque entité, par espace de noms de règle. Une règle relève de
 * l'espace de noms le plus long qui la préfixe (`chauffage . systeme .
 * combustion` relève de `chauffage . systeme`) ; sans espace de noms, elle est
 * globale.
 */
function entites(simulation: Context): Record<string, () => unknown[]> {
	const evalue = simulation.evalue as unknown as Evalue;
	const { enveloppe, chauffage, ecs, refroidissement, ventilation } =
		simulation.situation;
	const { production } = simulation.situation;

	const systemes = (domaine: string, installations: unknown[]) =>
		installations.flatMap(
			(installation) =>
				evalue(
					`${domaine} . installation . systemes`,
					installation,
				) as unknown[],
		);
	const generateurs = (domaine: string) =>
		evalue(`${domaine} . generateurs`) as Entite[];

	return {
		"enveloppe . niveau": () => enveloppe.niveaux,
		"enveloppe . mur": () => enveloppe.murs,
		"enveloppe . plancher bas": () => enveloppe.planchers_bas,
		"enveloppe . plancher haut": () => enveloppe.planchers_hauts,
		"enveloppe . porte": () => enveloppe.portes,
		"enveloppe . baie": () => enveloppe.baies,
		"enveloppe . paroi": () => [
			...enveloppe.murs,
			...enveloppe.planchers_bas,
			...enveloppe.planchers_hauts,
			...enveloppe.baies,
			...enveloppe.portes,
		],
		"enveloppe . masque": () =>
			enveloppe.baies.flatMap((baie) =>
				baie.position.masques.map((masque) => ({ ...masque, baie })),
			),
		"enveloppe . pont thermique": () => enveloppe.ponts_thermiques,
		"enveloppe . local non chauffe": () => enveloppe.locaux_non_chauffes,
		"enveloppe . local non chauffe . baie": () =>
			enveloppe.locaux_non_chauffes.flatMap(({ baies }) => baies),
		"enveloppe . local non chauffe . paroi": () =>
			enveloppe.locaux_non_chauffes.flatMap(({ parois }) => parois),

		"chauffage . emetteur": () => chauffage.emetteurs,
		"chauffage . cascade": () => chauffage.cascades,
		"chauffage . installation": () => chauffage.installations,
		"chauffage . systeme": () => systemes("chauffage", chauffage.installations),
		"chauffage . emission": () =>
			systemes("chauffage", chauffage.installations)
				.filter((systeme) => isSystemeHydraulique(systeme as never))
				.flatMap(
					(systeme) =>
						evalue("chauffage . systeme . emissions", systeme) as unknown[],
				),
		"chauffage . generateur": () => generateurs("chauffage"),

		"ecs . installation": () => ecs.installations,
		"ecs . systeme": () => systemes("ecs", ecs.installations),
		"ecs . generateur": () => generateurs("ecs"),

		"refroidissement . installation": () => refroidissement.installations,
		"refroidissement . systeme": () =>
			systemes("refroidissement", refroidissement.installations),
		"refroidissement . generateur": () => generateurs("refroidissement"),

		"ventilation . installation": () => ventilation.installations,

		"production . panneau photovoltaique": () =>
			production.panneaux_photovoltaiques,

		generateur: () =>
			uniques([
				...generateurs("chauffage"),
				...generateurs("ecs"),
				...generateurs("refroidissement"),
			]),
	};
}

/** Espace de noms d'entité d'une règle, `undefined` pour une règle globale. */
const espaceDeNoms = (
	regle: string,
	espaces: readonly string[],
): string | undefined =>
	espaces
		.filter((espace) => regle === espace || regle.startsWith(`${espace} . `))
		.sort((a, b) => b.length - a.length)[0];

/** Erreur d'évaluation d'une règle sur un scope. */
export type ErreurRegle = { regle: string; scope: unknown; erreur: unknown };

/**
 * Évalue chaque règle publique sur chaque scope de son entité, lorsqu'elle y
 * est applicable (`applicable`). Une règle globale est évaluée une fois.
 *
 * Sans `erreurs`, la première erreur est levée ; sinon, chaque erreur y est
 * collectée et le parcours continue (diagnostic des conditions manquantes).
 */
export function evalueDiagnostic(
	situation: Diagnostic,
	erreurs?: ErreurRegle[],
): Context {
	const simulation = createContext(situation);
	const evalue = simulation.evalue as unknown as Evalue;
	const applicable = simulation.applicable as unknown as Applicable;

	const scopes = entites(simulation);
	const espaces = Object.keys(scopes);

	const visite = (regle: string, scope?: unknown) => {
		try {
			if (applicable(regle, scope)) evalue(regle, scope);
		} catch (erreur) {
			if (!erreurs) throw erreur;
			erreurs.push({ regle, scope, erreur });
		}
	};

	for (const regle of REGLES) {
		const espace = espaceDeNoms(regle, espaces);
		if (espace === undefined) visite(regle);
		else for (const scope of scopes[espace]!()) visite(regle, scope);
	}

	return simulation;
}

/** Nom de la règle d'une entrée du journal (`règle [scope]`). */
export const nomRegle = (entree: string): string =>
	entree.replace(/ \[.*$/s, "");

const isObjet = (value: unknown): value is Record<string, unknown> =>
	typeof value === "object" &&
	value !== null &&
	Object.getPrototypeOf(value) === Object.prototype;

/** Vrai si la valeur est, ou contient au premier niveau, un nombre non fini. */
const isNonFinie = (value: unknown): boolean => {
	const values = isObjet(value) ? Object.values(value) : [value];
	return values.some(
		(item) => typeof item === "number" && !Number.isFinite(item),
	);
};

/** Règles dont une valeur n'est pas finie (`NaN`, `Infinity`). */
export const reglesNonFinies = (simulation: Context): string[] => [
	...new Set(
		[...simulation.log()]
			.filter(([, value]) => isNonFinie(value))
			.map(([entree]) => nomRegle(entree)),
	),
];
