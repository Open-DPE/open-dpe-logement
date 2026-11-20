import { enveloppe } from "@open-dpe-logement/schemas";
import type { Context, PontThermique } from "../context.js";
import { createReference, findReference } from "../utils.js";
import { type Paroi, mapReferenceParoi } from "./enveloppe.paroi.js";

type Input = { value: PontThermique; ctx: Context };

export const mapPontThermique = ({
	value,
	ctx,
}: Input): enveloppe.pontThermique.PontThermiqueSchema => {
	const base = {
		reference: createReference(
			"pont-thermique",
			value.index,
			value.donnee_entree.reference,
		),
		description: value.donnee_entree.description ?? "Non renseigné",
		longueur: value.donnee_entree.l,
		kpt: value.donnee_entree.k_saisi || null,
		reference_mur: mapReferenceMur({ value, ctx }),
	};

	const referenceInvalide = "reference-invalide";

	switch (value.donnee_entree.enum_type_liaison_id) {
		case "1":
			return {
				...base,
				type: enveloppe.pontThermique.enums.type.plancher_bas_mur,
				reference_paroi:
					mapReferencePlancherBas({ value, ctx }) ?? referenceInvalide,
			};
		case "2":
			return {
				...base,
				type: enveloppe.pontThermique.enums.type.plancher_intermediaire_mur,
				pont_thermique_partiel: mapPontThermiquePartiel(value),
			};
		case "3":
			return {
				...base,
				type: enveloppe.pontThermique.enums.type.plancher_haut_mur,
				reference_paroi:
					mapReferencePlancherHaut({ value, ctx }) ?? referenceInvalide,
			};
		case "4":
			return {
				...base,
				type: enveloppe.pontThermique.enums.type.refend_mur,
				pont_thermique_partiel: mapPontThermiquePartiel(value),
			};
		case "5": {
			// Le type de liaison découle de l'ouverture effectivement retenue :
			// baie en priorité, porte à défaut.
			const referenceBaie = mapReferenceBaie({ value, ctx });
			if (referenceBaie)
				return {
					...base,
					type: enveloppe.pontThermique.enums.type.baie_mur,
					reference_paroi: referenceBaie,
				};

			const referencePorte = mapReferencePorte({ value, ctx });
			if (referencePorte)
				return {
					...base,
					type: enveloppe.pontThermique.enums.type.porte_mur,
					reference_paroi: referencePorte,
				};

			// Ouverture non identifiable : donnée source incompatible, rejetée
			// par la validation finale (référence inexistante).
			return {
				...base,
				type: enveloppe.pontThermique.enums.type.baie_mur,
				reference_paroi: referenceInvalide,
			};
		}
	}
};

const mapPontThermiquePartiel = (value: PontThermique): boolean =>
	null != value.donnee_entree.pourcentage_valeur_pont_thermique &&
	value.donnee_entree.pourcentage_valeur_pont_thermique < 1;

const mapReferenceMur = ({ value, ctx }: Input): string => {
	return (
		matchParoi(
			{ value, ctx },
			ctx.mur_collection().map((value) => ({ kind: "mur", value })),
		) ??
		mapReferenceMurViaOuverture({ value, ctx }) ??
		mapReferenceMurViaTableValeur({ value, ctx }) ??
		"reference-invalide"
	);
};

/**
 * Repli pour les liaisons baie_mur/porte_mur (type "5") : `reference_1`/`reference_2`
 * peuvent ne pas référencer le mur directement mais seulement l'ouverture associée.
 * Le mur se résout alors transitivement : ouverture (par sa `reference`), puis
 * mur porteur (par le `reference_paroi` de l'ouverture).
 */
const mapReferenceMurViaOuverture = ({ value, ctx }: Input): string | null => {
	const ouverture = findReference(
		extractReferences(value),
		[...ctx.baie_vitree_collection(), ...ctx.porte_collection()],
		(item) => item.donnee_entree.reference,
	);
	if (!ouverture) return null;

	const mur = findReference(
		[ouverture.donnee_entree.reference_paroi],
		ctx.mur_collection(),
		(item) => item.donnee_entree.reference,
	);
	return mur ? mapReferenceParoi({ kind: "mur", value: mur, ctx: ctx }) : null;
};

const mapReferenceMurViaTableValeur = ({
	value,
	ctx,
}: Input): string | null => {
	const type_isolation_mur = mapTypeIsolationMur(value);
	if (!type_isolation_mur) return null;
	const match = ctx
		.mur_collection()
		.find(
			(mur) => mur.donnee_entree.enum_type_isolation_id === type_isolation_mur,
		);
	return match
		? mapReferenceParoi({ kind: "mur", value: match, ctx: ctx })
		: null;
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

const mapReferencePlancherBas = ({ value, ctx }: Input): string | null =>
	matchParoi(
		{ value, ctx },
		ctx
			.plancher_bas_collection()
			.map((value) => ({ kind: "plancher-bas", value })),
	);

const mapReferencePlancherHaut = ({ value, ctx }: Input): string | null =>
	matchParoi(
		{ value, ctx },
		ctx
			.plancher_haut_collection()
			.map((value) => ({ kind: "plancher-haut", value })),
	);

const mapReferenceBaie = ({ value, ctx }: Input): string | null =>
	matchParoi(
		{ value, ctx },
		ctx.baie_vitree_collection().map((value) => ({ kind: "baie", value })),
	);

const mapReferencePorte = ({ value, ctx }: Input): string | null =>
	matchParoi(
		{ value, ctx },
		ctx.porte_collection().map((value) => ({ kind: "porte", value })),
	);

/**
 * Paroi désignée par `reference_1`/`reference_2` : par référence (cf.
 * `findReference`), à défaut par description.
 */
const matchParoi = (
	{ value, ctx }: Input,
	collection: Paroi[],
): string | null => {
	const references = extractReferences(value);
	const match =
		findReference(
			references,
			collection,
			(paroi) => paroi.value.donnee_entree.reference,
		) ?? matchParoiByDescription(references, collection);

	return match ? mapReferenceParoi({ ...match, ctx: ctx }) : null;
};

/**
 * Repli : certaines saisies désignent la paroi par sa description plutôt que
 * par sa référence. Égalité stricte après normalisation des deux côtés,
 * retenue uniquement si une seule paroi correspond.
 */
const matchParoiByDescription = (
	references: string[],
	collection: Paroi[],
): Paroi | null => {
	const normalize = (value: string): string =>
		value.replace(/s+/g, "").toLowerCase();
	const needles = references.map(normalize);

	const matches = collection.filter(({ value }) => {
		const { description } = value.donnee_entree;
		return !!description && needles.includes(normalize(description));
	});
	return matches.length === 1 ? (matches[0] ?? null) : null;
};

const extractReferences = (value: PontThermique): string[] => {
	return [
		value.donnee_entree.reference_1,
		value.donnee_entree.reference_2,
	].filter((reference) => reference !== null && reference !== undefined);
};
