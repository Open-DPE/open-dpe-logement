import type { Context } from "../context.js";
import {
	isPacHybridePartieChaudiere,
	mapReferenceGenerateur as mapReferenceGenerateurChauffage,
	supportsGenerateur,
} from "./generateur.chauffage.js";
import { mapReferenceGenerateur as mapReferenceGenerateurEcs } from "./generateur.ecs.js";
import { mapReferenceGenerateur as mapReferenceGenerateurRefroidissement } from "./generateur.refroidissement.js";

import type { DiagnosticDto } from "@open-dpe-logement/schemas/diagnostic";
import {
	type GenerateurDto,
	TypeGenerateur,
} from "@open-dpe-logement/schemas/generateur";

/**
 * Fusion des générateurs mixtes : un même appareil décrit plusieurs fois dans
 * la donnée ADEME, une fois par usage, devient un seul générateur référencé
 * par les systèmes de chaque usage.
 *
 * 1. Chauffage et ECS liés par `reference_generateur_mixte`, de même type et
 *    de même énergie une fois mappés.
 * 2. PAC air/air de chauffage et de climatisation, si le logement n'en compte
 *    qu'une de chaque (aucun lien dans la donnée ADEME).
 *
 * Le générateur de chauffage est conservé (sa référence comprise) : ses
 * valeurs priment, complétées par celles de l'autre usage lorsqu'elles sont
 * absentes (stockage et COP de l'ECS, SEER de la climatisation…).
 */
export const fusionneGenerateursMixtes = (
	ctx: Context,
	diagnostic: DiagnosticDto,
): DiagnosticDto => {
	const paires = [
		...pairesChauffageEcs(ctx),
		...pairesPacAirAir(ctx, diagnostic),
	];
	return paires.reduce(fusionne, diagnostic);
};

/** Générateur de chauffage conservé et générateur absorbé, par référence. */
type Paire = { chauffage: string; autre: string };

const normalise = (reference: string | null | undefined): string =>
	(reference ?? "").toLowerCase().replace(/\s+/g, " ").trim();

/** Référence mixte sans son suffixe d'usage (`#1`, `#2`…). */
const racine = (reference: string): string => reference.replace(/#\d+$/, "");

/**
 * Paires chauffage / ECS. Le lien ADEME prend trois formes : la référence
 * mixte de l'ECS désigne le chauffage, celle du chauffage désigne l'ECS, ou
 * les deux portent la même référence mixte. Une paire n'est retenue que si
 * l'ECS désigne un seul générateur de chauffage.
 */
const pairesChauffageEcs = (ctx: Context): Paire[] => {
	const chauffage = ctx
		.installation_chauffage_collection()
		.flatMap((installation) => {
			const generateurs = ctx.generateur_chauffage_collection(installation);
			return generateurs.map((value) => {
				// Partie PAC d'une PAC hybride : portée par sa partie chaudière
				const porteur = supportsGenerateur(
					value.donnee_entree.enum_type_generateur_ch_id,
				)
					? value
					: generateurs.find(isPacHybridePartieChaudiere);
				return {
					source: normalise(value.donnee_entree.reference),
					mixte: normalise(value.donnee_entree.reference_generateur_mixte),
					reference: porteur
						? mapReferenceGenerateurChauffage({
								value: porteur,
								ctx: { ...ctx, installation },
							})
						: null,
				};
			});
		});

	return ctx.installation_ecs_collection().flatMap((installation) =>
		ctx.generateur_ecs_collection(installation).flatMap((value) => {
			const mixte = normalise(value.donnee_entree.reference_generateur_mixte);
			if (!mixte) return [];
			const source = normalise(value.donnee_entree.reference);
			const references = new Set(
				chauffage
					.filter(
						(item) =>
							racine(mixte) === item.source ||
							(item.mixte !== "" &&
								(racine(item.mixte) === source || item.mixte === mixte)),
					)
					.map((item) => item.reference),
			);
			const [reference] = references;
			if (references.size !== 1 || !reference) return [];
			return [
				{
					chauffage: reference,
					autre: mapReferenceGenerateurEcs({
						value,
						ctx: { ...ctx, installation },
					}),
				},
			];
		}),
	);
};

/** Une seule PAC air/air de chauffage et une seule de climatisation. */
const pairesPacAirAir = (ctx: Context, diagnostic: DiagnosticDto): Paire[] => {
	const references = (prefixe: string) =>
		diagnostic.generateurs
			.filter(
				({ type, reference }) =>
					type === TypeGenerateur.pac_air_air && reference.startsWith(prefixe),
			)
			.map(({ reference }) => reference);

	const chauffage = references("generateur:chauffage:");
	const climatisation = ctx
		.climatisation_collection()
		.map((value) => mapReferenceGenerateurRefroidissement({ value, ctx }))
		.filter((reference) =>
			references("generateur:refroidissement:").includes(reference),
		);

	const [a] = chauffage;
	const [b] = climatisation;
	return chauffage.length === 1 && climatisation.length === 1 && a && b
		? [{ chauffage: a, autre: b }]
		: [];
};

/**
 * Fusionne le générateur `autre` dans le générateur de chauffage, si les deux
 * sont de même type et de même énergie, et redirige vers lui les systèmes qui
 * référençaient `autre`.
 */
const fusionne = (
	diagnostic: DiagnosticDto,
	{ chauffage, autre }: Paire,
): DiagnosticDto => {
	const a = diagnostic.generateurs.find(
		({ reference }) => reference === chauffage,
	);
	const b = diagnostic.generateurs.find(({ reference }) => reference === autre);
	if (!a || !b || a === b || a.type !== b.type || a.energie !== b.energie)
		return diagnostic;

	const fusionne = complete(a, b) as GenerateurDto;
	const redirige = <T extends { reference_generateur: string }>(item: T): T =>
		item.reference_generateur === autre
			? { ...item, reference_generateur: chauffage }
			: item;

	return {
		...diagnostic,
		generateurs: diagnostic.generateurs
			.filter(({ reference }) => reference !== autre)
			.map((item) => (item.reference === chauffage ? fusionne : item)),
		ecs: {
			...diagnostic.ecs,
			installations: diagnostic.ecs.installations.map((installation) => ({
				...installation,
				systemes: installation.systemes.map(redirige),
			})),
		},
		refroidissement: {
			...diagnostic.refroidissement,
			installations: diagnostic.refroidissement.installations.map(
				(installation) => ({
					...installation,
					systemes: installation.systemes.map(redirige),
				}),
			),
		},
	};
};

const isObjet = (value: unknown): value is Record<string, unknown> =>
	typeof value === "object" && value !== null && !Array.isArray(value);

/** Valeurs de `a`, complétées par celles de `b` là où elles sont absentes. */
const complete = (a: unknown, b: unknown): unknown => {
	if (a === null || a === undefined) return b;
	if (!isObjet(a) || !isObjet(b)) return a;
	const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
	return Object.fromEntries(
		[...keys].map((key) => [key, complete(a[key], b[key])]),
	);
};
