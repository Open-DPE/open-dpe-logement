import { enveloppe } from "@open-dpe-logement/schemas";
import type { Input, PontThermique } from "./types.js";
import { findReference, resolveId } from "../common.js";
import { MappingError } from "../errors.js";

type Props = {
	pontThermique: PontThermique;
	input: Input;
	path: PropertyKey[];
};

const enums = {
	type: enveloppe.pontThermique.TypeLiaison.enum,
};

export function mapPontThermique(
	props: Props,
): enveloppe.pontThermique.PontThermique {
	return {
		id: mapId(props.pontThermique),
		description: mapDescription(props.pontThermique),
		longueur: mapLongueur(props),
		kpt: mapKpt(props),
		liaison: mapLiaison(props),
	};
}

function mapId(props: PontThermique): string {
	return resolveId(props.donnee_entree.reference);
}

function mapDescription(props: PontThermique): string {
	return props.donnee_entree.description ?? "Non renseigné";
}

function mapLongueur(props: Props): number {
	return props.pontThermique.donnee_entree.l;
}

function mapKpt(props: Props): number | null {
	return props.pontThermique.donnee_entree.k_saisi || null;
}

function mapLiaison(props: Props): enveloppe.pontThermique.Liaison {
	switch (props.pontThermique.donnee_entree.enum_type_liaison_id) {
		case "1":
			return mapLiaisonPlancherBasMur(props, mapPlancherBasId(props));
		case "2":
			return mapLiaisonPlancherIntermediaireMur(props);
		case "3":
			return mapLiaisonPlancherHautMur(props, mapPlancherHautId(props));
		case "4":
			return mapLiaisonRefendMur(props);
		case "5": {
			const { type, ouverture_id } = mapReferenceOuverture(props);
			switch (type) {
				case "baie":
					return mapLiaisonBaieMur(props, ouverture_id);
				case "porte":
					return mapLiaisonPorteeMur(props, ouverture_id);
			}
		}
	}
}

function mapLiaisonBaieMur(
	props: Props,
	ouverture_id: enveloppe.pontThermique.LiaisonBaieMur["ouverture_id"],
): enveloppe.pontThermique.LiaisonBaieMur {
	return {
		type: enums.type.baie_mur,
		mur_id: mapMurId(props),
		plancher_id: null,
		ouverture_id,
		pont_thermique_partiel: false,
	};
}

function mapLiaisonPorteeMur(
	props: Props,
	ouverture_id: enveloppe.pontThermique.LiaisonPorteMur["ouverture_id"],
): enveloppe.pontThermique.LiaisonPorteMur {
	return {
		type: enums.type.porte_mur,
		mur_id: mapMurId(props),
		plancher_id: null,
		ouverture_id,
		pont_thermique_partiel: false,
	};
}

function mapLiaisonPlancherHautMur(
	props: Props,
	plancher_id: enveloppe.pontThermique.LiaisonPlancherHautMur["plancher_id"],
): enveloppe.pontThermique.LiaisonPlancherHautMur {
	return {
		type: enums.type.plancher_haut_mur,
		mur_id: mapMurId(props),
		plancher_id,
		ouverture_id: null,
		pont_thermique_partiel: false,
	};
}

function mapLiaisonPlancherBasMur(
	props: Props,
	plancher_id: enveloppe.pontThermique.LiaisonPlancherBasMur["plancher_id"],
): enveloppe.pontThermique.LiaisonPlancherBasMur {
	return {
		type: enums.type.plancher_bas_mur,
		mur_id: mapMurId(props),
		plancher_id,
		ouverture_id: null,
		pont_thermique_partiel: false,
	};
}
function mapLiaisonPlancherIntermediaireMur(
	props: Props,
): enveloppe.pontThermique.LiaisonPlancherIntermediaireMur {
	return {
		type: enveloppe.pontThermique.TypeLiaison.enum.plancher_intermediaire_mur,
		mur_id: mapMurId(props),
		plancher_id: null,
		ouverture_id: null,
		pont_thermique_partiel: mapPontThermiquePartiel(props),
	};
}

function mapLiaisonRefendMur(
	props: Props,
): enveloppe.pontThermique.LiaisonRefendMur {
	return {
		type: enveloppe.pontThermique.TypeLiaison.enum.refend_mur,
		mur_id: mapMurId(props),
		plancher_id: null,
		ouverture_id: null,
		pont_thermique_partiel: mapPontThermiquePartiel(props),
	};
}

function mapMurId(props: Props): string {
	return (
		mapReference(
			props.pontThermique,
			props.input.logement.enveloppe.mur_collection.map(
				(mur) => mur.donnee_entree.reference,
			),
		) ??
		mapMurIdViaOuverture(props) ??
		mapMurIdViaDescription(props) ??
		mapMurIdViaTableValeur(props) ??
		invalidReference(props)
	);
}

/**
 * Repli pour les liaisons baie_mur/porte_mur (type "5") : contrairement aux
 * autres types de liaison, `reference_1`/`reference_2` du pont thermique ne
 * référencent jamais le mur directement — seulement l'ouverture (ex.
 * "fen0"/"porte0", cf. `mapBaieId`/`mapPorteId`). Le mur associé se résout
 * transitivement via `reference_paroi` de cette ouverture, le même champ que
 * `paroi_id` de la baie/porte elle-même (voir
 * `enveloppe/paroi/position.ts::mapParoiId`) — constaté sur le corpus réel,
 * voir `claude/rapport-correctifs-known-failures.md` §4.
 */
function mapMurIdViaOuverture(props: Props): string | null {
	const ouvertures = [
		...props.input.logement.enveloppe.baie_vitree_collection,
		...props.input.logement.enveloppe.porte_collection,
	];
	const ouvertureReferences = ouvertures.map(
		(ouverture) => ouverture.donnee_entree.reference,
	);
	const needles = [
		props.pontThermique.donnee_entree.reference_1,
		props.pontThermique.donnee_entree.reference_2,
	].filter(
		(needle): needle is string => needle !== null && needle !== undefined,
	);

	for (const needle of needles) {
		const matchedOuvertureRef = findReference(needle, ouvertureReferences);
		if (!matchedOuvertureRef) continue;

		const ouverture = ouvertures.find(
			(candidate) => candidate.donnee_entree.reference === matchedOuvertureRef,
		);
		if (!ouverture?.donnee_entree.reference_paroi) continue;

		const murReferences = props.input.logement.enveloppe.mur_collection.map(
			(mur) => mur.donnee_entree.reference,
		);
		const matchedMurRef = findReference(
			ouverture.donnee_entree.reference_paroi,
			murReferences,
		);
		if (matchedMurRef) return resolveId(matchedMurRef);
	}

	return null;
}

/**
 * Repli pour les références manquantes de murs via leur description.
 */
function mapMurIdViaDescription(props: Props): string | null {
	function normalize(value: string): string {
		return value.replace(/\s+/g, "").toLowerCase();
	}
	const reference_1 = props.pontThermique.donnee_entree.reference_1
		? normalize(props.pontThermique.donnee_entree.reference_1)
		: null;
	const reference_2 = props.pontThermique.donnee_entree.reference_2
		? normalize(props.pontThermique.donnee_entree.reference_2)
		: null;

	const matches = props.input.logement.enveloppe.mur_collection
		.filter(
			(mur) =>
				mur.donnee_entree.description &&
				(normalize(mur.donnee_entree.description) === reference_1 ||
					normalize(mur.donnee_entree.description) === reference_2),
		)
		.map((mur) => resolveId(mur.donnee_entree.reference));

	return matches.length === 1 ? (matches[0] ?? null) : null;
}

function mapMurIdViaTableValeur(props: Props): string | null {
	const type_isolation_mur = mapTypeIsolationMur(props);
	if (!type_isolation_mur) return null;
	const match = props.input.logement.enveloppe.mur_collection.find(
		(mur) => mur.donnee_entree.enum_type_isolation_id === type_isolation_mur,
	);
	return match ? resolveId(match.donnee_entree.reference) : null;
}

function mapTypeIsolationMur(props: Props): string | null {
	switch (props.pontThermique.donnee_entree.tv_pont_thermique_id) {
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
}

function mapPlancherBasId(props: Props): string {
	return (
		mapReference(
			props.pontThermique,
			props.input.logement.enveloppe.plancher_bas_collection.map(
				(plancher) => plancher.donnee_entree.reference,
			),
		) ?? invalidReference(props)
	);
}

function mapPlancherHautId(props: Props): string {
	return (
		mapReference(
			props.pontThermique,
			props.input.logement.enveloppe.plancher_haut_collection.map(
				(plancher) => plancher.donnee_entree.reference,
			),
		) ?? invalidReference(props)
	);
}

function mapReferenceOuverture(props: Props): {
	type: "baie" | "porte";
	ouverture_id: string;
} {
	let ouverture_id: string | null = mapReference(
		props.pontThermique,
		props.input.logement.enveloppe.baie_vitree_collection.map(
			(baie) => baie.donnee_entree.reference,
		),
	);
	if (ouverture_id) return { type: "baie", ouverture_id };

	ouverture_id = mapReference(
		props.pontThermique,
		props.input.logement.enveloppe.porte_collection.map(
			(porte) => porte.donnee_entree.reference,
		),
	);
	if (ouverture_id) return { type: "porte", ouverture_id };

	return invalidReference(props);
}

function mapPontThermiquePartiel(props: Props): boolean {
	switch (props.pontThermique.donnee_entree.enum_type_liaison_id) {
		case "2":
		case "4":
			return (
				props.pontThermique.donnee_entree.pourcentage_valeur_pont_thermique < 1
			);
		default:
			return false;
	}
}

function mapReference(
	pontThermique: PontThermique,
	haystack: string[],
): string | null {
	const needles = [
		pontThermique.donnee_entree.reference_1,
		pontThermique.donnee_entree.reference_2,
	].filter((needle) => needle !== null && needle !== undefined);

	for (const needle of needles) {
		const match = findReference(needle, haystack);
		if (match) return resolveId(match);
	}
	return null;
}

/** Paroi liée au pont thermique introuvable : donnée source incompatible. */
function invalidReference(props: Props): never {
	throw new MappingError(
		[...props.path, "donnee_entree"],
		"Paroi référencée par le pont thermique introuvable",
	);
}
