import type { Context, Mur, PontThermique } from "../context.js";
import {
	createReference,
	findReference,
	findReferenceStricte,
} from "../utils.js";
import { type Paroi, mapReferenceParoi } from "./enveloppe.paroi.js";

import { Methode } from "@open-dpe-logement/schemas/diagnostic";
import { TypeParoi } from "@open-dpe-logement/schemas/enveloppe/paroi";
import {
	type PontThermiqueAutreDto,
	type PontThermiqueDto,
	TypePontThermique,
} from "@open-dpe-logement/schemas/enveloppe/pont-thermique";

type Input = { value: PontThermique; ctx: Context };

/**
 * - Pont thermique nul : `null`, aucune déperdition (cf. `isNul`).
 * - Parois identifiées : pont thermique lié au mur et à la paroi.
 * - Repli : pont thermique sans paroi liée, de valeur connue.
 *
 * @see {mapPontThermiqueAutre}
 */
export const mapPontThermique = ({
	value,
	ctx,
}: Input): PontThermiqueDto | null => {
	if (isNul(value)) return null;

	return (
		mapPontThermiqueLie({ value, ctx }) ?? mapPontThermiqueAutre({ value, ctx })
	);
};

/**
 * Pont thermique sans déperdition, que `kpt` à `null` ferait recalculer
 * forfaitairement.
 *
 * - Valeur justifiée nulle (`k_saisi` = 0), dont les menuiseries de toiture,
 *   portées par un plancher haut.
 * - Valeur forfaitaire nulle d'un plancher ou d'un refend : aucune valeur
 *   tabulée n'est nulle, la paroi est de structure légère et son pont thermique
 *   est négligé (3CL-DPE 2021, §3.4). Les menuiseries ont des valeurs tabulées
 *   nulles.
 */
const isNul = ({ donnee_entree, donnee_intermediaire }: PontThermique) =>
	donnee_entree.k_saisi === 0 ||
	(donnee_entree.enum_type_liaison_id !== "5" && donnee_intermediaire.k === 0);

const mapPontThermiqueBase = (value: PontThermique) => ({
	reference: createReference(
		"pont-thermique",
		value.index,
		value.donnee_entree.reference,
	),
	description: value.donnee_entree.description ?? "Non renseigné",
	longueur: value.donnee_entree.l,
});

const mapPontThermiqueLie = ({
	value,
	ctx,
}: Input): PontThermiqueDto | null => {
	const reference_mur = mapReference([TypeParoi.mur], { value, ctx });
	if (!reference_mur) return null;

	const base = {
		...mapPontThermiqueBase(value),
		kpt: value.donnee_entree.k_saisi ?? null,
		reference_mur,
	};

	switch (value.donnee_entree.enum_type_liaison_id) {
		case "1": {
			const reference_paroi = mapReference([TypeParoi.plancher_bas], {
				value,
				ctx,
			});
			if (!reference_paroi) return null;
			return {
				...base,
				type: TypePontThermique.plancher_bas_mur,
				reference_paroi,
			};
		}
		case "2":
			return {
				...base,
				type: TypePontThermique.plancher_intermediaire_mur,
				pont_thermique_partiel: isPartiel(value),
			};
		case "3": {
			const reference_paroi = mapReference([TypeParoi.plancher_haut], {
				value,
				ctx,
			});
			if (!reference_paroi) return null;
			return {
				...base,
				type: TypePontThermique.plancher_haut_mur,
				reference_paroi,
			};
		}
		case "4":
			if (!isRefendsIdentifiables(ctx)) return null;
			return {
				...base,
				type: TypePontThermique.refend_mur,
				pont_thermique_partiel: isPartiel(value),
			};
		case "5": {
			// Le type de liaison découle de l'ouverture effectivement retenue.
			const ouverture = findParoi(OUVERTURES, { value, ctx });
			if (!ouverture) return null;
			return {
				...base,
				type:
					ouverture.kind === TypeParoi.porte
						? TypePontThermique.porte_mur
						: TypePontThermique.baie_mur,
				reference_paroi: mapReferenceParoi({ ...ouverture, ctx }),
			};
		}
	}
};

/**
 * Repli de couverture : mur ou paroi non identifiable, valeur du pont thermique
 * reprise de la donnée source (saisie ou calculée). Figée : elle ne dépend plus
 * des parois. `null` si elle est nulle : aucune déperdition.
 */
const mapPontThermiqueAutre = ({
	value,
	ctx,
}: Input): PontThermiqueAutreDto | null => {
	const { k } = value.donnee_intermediaire;
	if (!k) return null;

	const base = {
		...mapPontThermiqueBase(value),
		type: TypePontThermique.autre,
	};
	switch (mapNatureK(ctx)) {
		case "lineique":
			return { ...base, kpt: k, pont_thermique_partiel: isPartiel(value) };
		case "lineique_partiel_inclus":
			return { ...base, kpt: k, pont_thermique_partiel: false };
		case "deperdition":
			return {
				...base,
				kpt: k / value.donnee_entree.l,
				pont_thermique_partiel: false,
			};
	}
};

const isPartiel = (value: PontThermique): boolean =>
	null != value.donnee_entree.pourcentage_valeur_pont_thermique &&
	value.donnee_entree.pourcentage_valeur_pont_thermique < 1;

type NatureK = "lineique" | "lineique_partiel_inclus" | "deperdition";

/**
 * Nature de la valeur calculée (`k`), qui varie selon le logiciel :
 *
 * - `lineique` : W/(m.K), avant prise en compte d'un pont thermique partiel
 * - `lineique_partiel_inclus` : W/(m.K), pourcentage déjà appliqué
 * - `deperdition` : W/K, longueur et pourcentage déjà appliqués
 *
 * Une nature autre que `lineique` n'est retenue que si elle seule explique les
 * déperditions totales de la donnée source.
 */
const mapNatureK = (ctx: Context): NatureK => {
	const { deperdition_pont_thermique } = ctx.data.logement.sortie.deperdition;

	const explique = (deperdition: (value: PontThermique) => number): boolean => {
		const total = ctx
			.pont_thermique_collection()
			.reduce((acc, value) => acc + deperdition(value), 0);
		return (
			Math.abs(total - deperdition_pont_thermique) <=
			0.02 * deperdition_pont_thermique
		);
	};
	const k = (value: PontThermique) => value.donnee_intermediaire.k;
	const kl = (value: PontThermique) => k(value) * value.donnee_entree.l;

	if (explique((value) => kl(value) * (isPartiel(value) ? 0.5 : 1)))
		return "lineique";
	if (explique(kl)) return "lineique_partiel_inclus";
	if (explique(k)) return "deperdition";
	return "lineique";
};

/**
 * Immeuble : la longueur totale des refends liés est ramenée à une valeur par
 * défaut (3CL-DPE 2021, §3.4). Un refend non lié serait compté deux fois : les
 * refends sont tous liés, ou aucun.
 */
const isRefendsIdentifiables = (ctx: Context): boolean =>
	ctx.methode !== Methode.immeuble ||
	ctx
		.pont_thermique_collection()
		.filter(
			(value) =>
				value.donnee_entree.enum_type_liaison_id === "4" && !isNul(value),
		)
		.every((value) => findParoi([TypeParoi.mur], { value, ctx }) !== null);

/** Référence de la paroi, `null` si aucune stratégie ne l'identifie. */
const mapReference = (
	types: readonly TypeParoi[],
	input: Input,
): string | null => {
	const paroi = findParoi(types, input);
	return paroi ? mapReferenceParoi({ ...paroi, ctx: input.ctx }) : null;
};

/**
 * Paroi désignée par le pont thermique. Les stratégies sont évaluées par ordre
 * de fiabilité, chacune sur l'ensemble des types recherchés : une porte
 * désignée par sa référence prime sur une baie au nom approchant.
 */
const findParoi = (types: readonly TypeParoi[], input: Input): Paroi | null => {
	for (const strategie of referenceParoiMappers) {
		for (const type of types) {
			if (!strategie.types.includes(type)) continue;
			const paroi = strategie.mapper({ ...input, type });
			if (paroi) return paroi;
		}
	}
	return null;
};

const extractReferences = (value: PontThermique): string[] =>
	[value.donnee_entree.reference_1, value.donnee_entree.reference_2].filter(
		(reference) => reference !== null && reference !== undefined,
	);

const fetchParois = (type: TypeParoi, ctx: Context): Paroi[] => {
	switch (type) {
		case TypeParoi.mur:
			return ctx.mur_collection().map((value) => ({ kind: type, value }));
		case TypeParoi.plancher_bas:
			return ctx
				.plancher_bas_collection()
				.map((value) => ({ kind: type, value }));
		case TypeParoi.plancher_haut:
			return ctx
				.plancher_haut_collection()
				.map((value) => ({ kind: type, value }));
		case TypeParoi.baie:
			return ctx
				.baie_vitree_collection()
				.map((value) => ({ kind: type, value }));
		case TypeParoi.porte:
			return ctx.porte_collection().map((value) => ({ kind: type, value }));
	}
};

type MapperInput = Input & { type: TypeParoi };

/** `reference_1`/`reference_2` est la référence de la paroi. */
const mapParReference = ({ value, ctx, type }: MapperInput): Paroi | null =>
	findReferenceStricte(
		extractReferences(value),
		fetchParois(type, ctx),
		(paroi) => paroi.value.donnee_entree.reference,
	);

/**
 * `reference_1`/`reference_2` est la description de la paroi. Retenue
 * uniquement si une seule paroi correspond.
 */
const mapParReferenceDescription = ({
	value,
	ctx,
	type,
}: MapperInput): Paroi | null => {
	const normalize = (item: string): string =>
		normalizeDescription(item).replaceAll(" ", "");

	const references = extractReferences(value).map(normalize);
	const matches = fetchParois(type, ctx).filter(({ value }) => {
		const { description } = value.donnee_entree;
		return !!description && references.includes(normalize(description));
	});
	return matches.length === 1 ? (matches[0] ?? null) : null;
};

/**
 * La description du pont thermique cite le nom des parois (LICIEL) :
 * « Mur 1 Nord / Fenêtre 2 Nord », « Fenêtre 2-Mur 1 », « Mur 1 (vers le bas)- ».
 * Retenue uniquement si une seule paroi est citée : un nom inclus dans un autre
 * nom cité est écarté (« Mur 1 » dans « Mur 1 Nord »).
 */
const mapParDescription = ({ value, ctx, type }: MapperInput): Paroi | null => {
	if (!value.donnee_entree.description) return null;
	const description = normalizeDescription(value.donnee_entree.description);

	const citations = fetchParois(type, ctx).flatMap((paroi) => {
		const nom = mapNomParoi(paroi);
		return nom && isNomCite(nom, description) ? [{ paroi, nom }] : [];
	});
	const matches = citations.filter(
		({ nom }) =>
			!citations.some((item) => item.nom !== nom && item.nom.includes(nom)),
	);
	return matches.length === 1 ? (matches[0]?.paroi ?? null) : null;
};

/**
 * Nom de la paroi, en tête de sa description (LICIEL) : « Mur 1 Nord - Mur en
 * blocs de béton... ». Le suffixe « (p1) » désigne la première partie d'une
 * paroi scindée, seule rattachée à ses ponts thermiques.
 */
const mapNomParoi = ({ value }: Paroi): string | null => {
	const { description } = value.donnee_entree;
	if (!description) return null;
	const [nom = ""] = normalizeDescription(description).split(" - ");
	return nom.replace(/ ?\(p1\)$/, "") || null;
};

/**
 * Nom délimité par un séparateur (`/`, `-`, parenthèse) ou une extrémité de la
 * description. Un tiret suivi d'un point cardinal n'est pas un séparateur
 * (« Mur Sud » n'est pas cité par « Mur Sud-Ouest »).
 */
const isNomCite = (nom: string, description: string): boolean => {
	for (
		let index = description.indexOf(nom);
		index >= 0;
		index = description.indexOf(nom, index + 1)
	) {
		const avant = description.slice(0, index);
		const apres = description.slice(index + nom.length);
		if (
			/(^|[/-] ?)$/.test(avant) &&
			/^ ?($|[/(]|-(?!(nord|sud|est|ouest)\b))/.test(apres)
		)
			return true;
	}
	return false;
};

const normalizeDescription = (value: string): string =>
	value.replaceAll("&apos;", "'").replace(/\s+/g, " ").trim().toLowerCase();

/** `reference_1`/`reference_2` inclut la référence de la paroi, ou l'inverse. */
const mapParReferenceApprochee = ({
	value,
	ctx,
	type,
}: MapperInput): Paroi | null =>
	findReference(
		extractReferences(value),
		fetchParois(type, ctx),
		(paroi) => paroi.value.donnee_entree.reference,
	);

/**
 * Seul plancher de son type, en l'absence de référence. Non applicable aux
 * autres parois : un pont thermique de menuiserie peut être porté par une
 * toiture.
 */
const mapParPlancherUnique = ({
	value,
	ctx,
	type,
}: MapperInput): Paroi | null => {
	const parois = fetchParois(type, ctx);
	return parois.length === 1 && extractReferences(value).length === 0
		? (parois[0] ?? null)
		: null;
};

/**
 * Mur porteur de l'ouverture (`reference_paroi`), le pont thermique pouvant ne
 * désigner que cette dernière.
 */
const mapParOuverture = ({ value, ctx, type }: MapperInput): Paroi | null => {
	const ouverture = findParoi(OUVERTURES, { value, ctx })?.value;
	if (!ouverture || !("reference_paroi" in ouverture.donnee_entree))
		return null;

	return findReference(
		[ouverture.donnee_entree.reference_paroi],
		fetchParois(type, ctx),
		(paroi) => paroi.value.donnee_entree.reference,
	);
};

/**
 * Mur de même type d'isolation que la valeur tabulée retenue.
 *
 * Plusieurs murs peuvent correspondre. Ils sont équivalents pour le calcul du
 * pont thermique, sauf ceux donnant sur une circulation, dont les ponts
 * thermiques sont négligés : ils ne sont retenus qu'à défaut.
 */
const mapParTableValeur = ({ value, ctx }: MapperInput): Paroi | null => {
	const type_isolation_mur = mapTypeIsolationMur(value);
	if (!type_isolation_mur) return null;

	const murs = ctx
		.mur_collection()
		.filter(
			(mur) => mur.donnee_entree.enum_type_isolation_id === type_isolation_mur,
		);
	const match = murs.find((mur) => !isCirculation(mur)) ?? murs[0];
	return match ? { kind: TypeParoi.mur, value: match } : null;
};

/** Mur donnant sur une circulation : pont thermique négligé (3CL-DPE 2021, §3.4). */
const isCirculation = (value: Mur): boolean => {
	switch (value.donnee_entree.enum_type_adjacence_id) {
		case "14":
		case "15":
		case "16":
			return true;
		default:
			return false;
	}
};

const mapTypeIsolationMur = (value: PontThermique): string | null => {
	switch (value.donnee_entree.tv_pont_thermique_id) {
		case 1:
		case 2:
		case 3:
		case 4:
		case 29:
		case 36:
		case 37:
		case 38:
		case 39:
		case 64:
		case 71:
		case 72:
		case 73:
		case 74:
		case 75:
		case 76:
			return "2";
		case 5:
		case 6:
		case 7:
		case 8:
		case 30:
		case 40:
		case 41:
		case 42:
		case 43:
		case 65:
		case 77:
		case 78:
		case 79:
		case 80:
		case 81:
		case 82:
		case 83:
		case 84:
		case 85:
		case 86:
		case 87:
		case 88:
			return "3";
		case 9:
		case 10:
		case 11:
		case 12:
		case 31:
		case 44:
		case 45:
		case 46:
		case 47:
		case 66:
		case 89:
		case 90:
		case 91:
		case 92:
		case 93:
		case 94:
		case 95:
		case 96:
		case 97:
		case 98:
		case 99:
		case 100:
			return "4";
		case 13:
		case 14:
		case 15:
		case 16:
		case 32:
		case 48:
		case 49:
		case 50:
		case 51:
		case 67:
		case 101:
			return "5";
		case 17:
		case 18:
		case 19:
		case 20:
		case 33:
		case 52:
		case 53:
		case 54:
		case 55:
		case 68:
		case 102:
		case 103:
		case 104:
		case 105:
		case 106:
		case 107:
		case 108:
		case 109:
		case 110:
		case 111:
		case 112:
		case 113:
			return "6";
		case 21:
		case 22:
		case 23:
		case 24:
		case 34:
		case 56:
		case 57:
		case 58:
		case 59:
		case 69:
		case 114:
		case 115:
		case 116:
		case 117:
		case 118:
		case 119:
		case 120:
		case 121:
		case 122:
		case 123:
		case 124:
		case 125:
			return "7";
		case 25:
		case 26:
		case 27:
		case 28:
		case 35:
		case 60:
		case 61:
		case 62:
		case 63:
		case 70:
		case 126:
		case 127:
		case 128:
		case 129:
		case 130:
		case 131:
		case 132:
		case 133:
		case 134:
		case 135:
		case 136:
		case 137:
			return "8";
		default:
			return null;
	}
};

const OUVERTURES: readonly TypeParoi[] = [TypeParoi.baie, TypeParoi.porte];
const PAROIS: readonly TypeParoi[] = Object.values(TypeParoi);

/** Stratégie d'identification d'une paroi désignée par un pont thermique. */
type ReferenceParoiMapper = {
	/** Types de parois que la stratégie sait identifier. */
	types: readonly TypeParoi[];
	mapper: (input: MapperInput) => Paroi | null;
};

/** Stratégies, par ordre de fiabilité décroissante. */
const referenceParoiMappers: readonly ReferenceParoiMapper[] = [
	{ types: PAROIS, mapper: mapParReference },
	{ types: PAROIS, mapper: mapParReferenceDescription },
	{ types: PAROIS, mapper: mapParDescription },
	{ types: PAROIS, mapper: mapParReferenceApprochee },
	{
		types: [TypeParoi.plancher_bas, TypeParoi.plancher_haut],
		mapper: mapParPlancherUnique,
	},
	{ types: [TypeParoi.mur], mapper: mapParOuverture },
	{ types: [TypeParoi.mur], mapper: mapParTableValeur },
];
