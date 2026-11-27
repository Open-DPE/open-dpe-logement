import { createReference } from "../utils.js";
import {
	mapPositionParoi,
	mapReferenceParoi,
	mapTypePoseParoi,
} from "./enveloppe.paroi.js";
import { mapMasques } from "./enveloppe.masque.js";

import type {
	Context,
	BaieVitree,
	BaieVitreeDoubleFenetre,
} from "../context.js";

import {
	MateriauMenuiserie,
	Orientation,
	TypeParoi,
	TypeVitrage,
} from "@open-dpe-logement/schemas/enveloppe/paroi";

import {
	type BaieDto,
	type FenetreDto,
	TypeBaie,
	TypeFermeture,
	TypeSurvitrage,
	NatureLameAir,
} from "@open-dpe-logement/schemas/enveloppe/baie";

type BaieVitreeInput = { value: BaieVitree; ctx: Context };

/**
 * Baie ou double fenêtre. `ctx.baie` : baie parente, portant la pose,
 * l'orientation, la fermeture et les masques (la baie elle-même hors double
 * fenêtre).
 */
type Input = {
	key: "baie" | "double-fenetre";
	value: BaieVitree | BaieVitreeDoubleFenetre;
	ctx: Context & { baie: BaieVitree };
};

const kind = TypeParoi.baie;

export const mapBaies = ({ value, ctx }: BaieVitreeInput): BaieDto[] => {
	const baie: Input = { key: "baie", value, ctx: { ...ctx, baie: value } };
	return "baie_vitree_double_fenetre" in value &&
		value.baie_vitree_double_fenetre
		? [
				mapBaie(baie),
				mapBaie({
					key: "double-fenetre",
					value: value.baie_vitree_double_fenetre,
					ctx: baie.ctx,
				}),
			]
		: [mapBaie(baie)];
};

export function mapBaie({ key, value, ctx }: Input): BaieDto {
	const reference =
		key === "double-fenetre"
			? mapReferenceDoubleFenetre(ctx.baie)
			: mapReferenceParoi({ kind, value: ctx.baie, ctx });
	const description =
		key === "double-fenetre"
			? "Double fenêtre"
			: (ctx.baie.donnee_entree.description ?? "Non renseigné");

	const base = {
		reference,
		description,
		protection_solaire: mapProtectionSolaire(ctx),
		type_fermeture: mapTypeFermeture(ctx.baie),
		annee_installation: null,
		sw: value.donnee_entree.sw_saisi || null,
		ug: value.donnee_entree.ug_saisi || null,
		uw: value.donnee_entree.uw_saisi || null,
		u:
			"ujn_saisi" in value.donnee_entree
				? value.donnee_entree.ujn_saisi || null
				: null,
		position: mapPosition({ key, value, ctx }),
		survitrage: mapSurvitrage(value),
	};

	const type = mapType(value);
	switch (type) {
		case TypeBaie.brique_verre_pleine:
		case TypeBaie.brique_verre_creuse:
			return {
				...base,
				type,
				vitrage: { type: TypeVitrage.brique_verre },
			};
		case TypeBaie.polycarbonate:
			return {
				...base,
				type,
				vitrage: { type: TypeVitrage.polycarbonate },
			};
		case TypeBaie.fenetre_battante:
		case TypeBaie.fenetre_coulissante:
		case TypeBaie.porte_fenetre_coulissante:
		case TypeBaie.porte_fenetre_battante:
			return {
				...base,
				type,
				menuiserie: {
					materiau: mapMateriau(value),
					largeur_dormant:
						"largeur_dormant" in value.donnee_entree &&
						value.donnee_entree.largeur_dormant
							? value.donnee_entree.largeur_dormant
							: null,
					joint:
						"presence_joint" in value.donnee_entree
							? (value.donnee_entree.presence_joint ?? null)
							: null,
					retour_isolation:
						"presence_retour_isolation" in value.donnee_entree
							? (value.donnee_entree.presence_retour_isolation ?? null)
							: null,
					soubassement: mapSoubassement(value),
					rupteur_pont_thermique: mapRupteurPontThermique(value),
				},
				vitrage: mapVitrage(value),
			};
	}
}

const mapType = (value: Input["value"]): TypeBaie => {
	switch (value.donnee_entree.enum_type_baie_id) {
		case "1":
			return TypeBaie.brique_verre_pleine;
		case "2":
			return TypeBaie.brique_verre_creuse;
		case "3":
			return TypeBaie.polycarbonate;
		case "4":
			return TypeBaie.fenetre_battante;
		case "5":
			return TypeBaie.fenetre_coulissante;
		case "6":
			return TypeBaie.porte_fenetre_coulissante;
		case "7":
		case "8":
			return TypeBaie.porte_fenetre_battante;
	}
};

const mapProtectionSolaire = (ctx: Input["ctx"]): boolean => {
	const { baie } = ctx;
	if (
		"presence_protection_solaire_hors_fermeture" in baie.donnee_entree &&
		null != baie.donnee_entree.presence_protection_solaire_hors_fermeture
	) {
		return baie.donnee_entree.presence_protection_solaire_hors_fermeture;
	}
	return (
		ctx.data.logement.sortie.confort_ete?.protection_solaire_exterieure ?? false
	);
};

const mapTypeFermeture = (baie: BaieVitree): TypeFermeture => {
	switch (baie.donnee_entree.enum_type_fermeture_id) {
		case "1":
			return TypeFermeture.sans_fermeture;
		case "2":
			return TypeFermeture.volet_battant_avec_ajours_fixes;
		case "3":
			return TypeFermeture.fermeture_sans_ajours;
		case "4":
			return TypeFermeture.volets_roulants_pvc_bois_epaisseur_lte_12mm;
		case "5":
			return TypeFermeture.volet_battant_pvc_bois_epaisseur_lte_22mm;
		case "6":
			return TypeFermeture.volets_roulants_pvc_bois_epaisseur_gt_12mm;
		case "7":
			return TypeFermeture.volet_battant_pvc_bois_epaisseur_gt_22mm;
		case "8":
			return TypeFermeture.fermeture_isolee_sans_ajours;
	}
};

const mapPosition = ({ key, value, ctx }: Input): BaieDto["position"] => {
	const orientation = mapOrientation({ value, ctx });
	const position = {
		...mapPositionParoi({ kind, value: ctx.baie, ctx }),
		surface: ctx.baie.donnee_entree.surface_totale_baie,
		inclinaison: mapInclinaison({ value, ctx }),
		reference_baie: mapReferenceBaie({ key, value, ctx }),
		type_pose: mapTypePoseParoi(value),
		orientation,
		masques: mapMasques({ value: ctx.baie, ctx }),
	};
	return orientation === Orientation.horizontale
		? { ...position, orientation, inclinaison: 0 }
		: { ...position, orientation };
};

const mapReferenceDoubleFenetre = (baie: BaieVitree): string =>
	createReference("double-fenetre", baie.index, baie.donnee_entree.reference);

/**
 * Double fenêtre : référence de la baie parente. Baie : référence de sa
 * double fenêtre, `null` sans double fenêtre.
 */
const mapReferenceBaie = ({ key, value, ctx }: Input): string | null => {
	if (key === "double-fenetre")
		return mapReferenceParoi({ kind, value: ctx.baie, ctx });

	if ("baie_vitree_double_fenetre" in value && value.baie_vitree_double_fenetre)
		return mapReferenceDoubleFenetre(ctx.baie);

	return null;
};

/**
 * Baie horizontale si l'inclinaison OU l'orientation source l'indique : le
 * XML ADEME peut associer une inclinaison horizontale à une orientation
 * cardinale (corpus réel), incohérence que le modèle rejette.
 */
const isHorizontale = ({ value, ctx }: Omit<Input, "key">): boolean =>
	value.donnee_entree.enum_inclinaison_vitrage_id === "4" ||
	ctx.baie.donnee_entree.enum_orientation_id === "5";

const mapInclinaison = ({ value, ctx }: Omit<Input, "key">): number => {
	if (isHorizontale({ value, ctx })) return 0;

	switch (value.donnee_entree.enum_inclinaison_vitrage_id) {
		case "1":
			return 15;
		case "2":
			return 50;
		case "3":
			return 90;
		case "4":
			return 0;
	}
};

const mapOrientation = ({ value, ctx }: Omit<Input, "key">): Orientation => {
	if (isHorizontale({ value, ctx })) return Orientation.horizontale;

	switch (ctx.baie.donnee_entree.enum_orientation_id) {
		case "1":
			return Orientation.sud;
		case "2":
			return Orientation.nord;
		case "3":
			return Orientation.est;
		case "4":
			return Orientation.ouest;
		case "5":
			return Orientation.horizontale;
	}
};

const mapMateriau = (value: Input["value"]): MateriauMenuiserie | null => {
	switch (value.donnee_entree.enum_type_materiaux_menuiserie_id) {
		case "1":
		case "2":
			return null;
		case "3":
			return MateriauMenuiserie.bois;
		case "4":
			return MateriauMenuiserie.bois_metal;
		case "5":
			return MateriauMenuiserie.pvc;
		case "6":
		case "7":
			return MateriauMenuiserie.metal;
	}
};

const mapSoubassement = (value: Input["value"]): boolean => {
	switch (value.donnee_entree.enum_type_baie_id) {
		case "8":
			return true;
		default:
			return false;
	}
};

const mapRupteurPontThermique = (value: Input["value"]): boolean | null => {
	switch (value.donnee_entree.enum_type_materiaux_menuiserie_id) {
		case "6":
			return true;
		case "7":
			return false;
		default:
			return null;
	}
};

/**
 * Vitrage d'une fenêtre ou porte-fenêtre (brique de verre et polycarbonate
 * exclus : types de baie à part entière).
 */
const mapVitrage = (value: Input["value"]): FenetreDto["vitrage"] => {
	const nature_lame = mapNatureLameVitrage(value);
	const epaisseur_lame = mapEpaisseurLameVitrage(value);
	switch (value.donnee_entree.enum_type_vitrage_id) {
		case "2":
			return value.donnee_entree.vitrage_vir
				? {
						type: TypeVitrage.double_vitrage_fe,
						nature_lame,
						epaisseur_lame,
					}
				: {
						type: TypeVitrage.double_vitrage,
						nature_lame,
						epaisseur_lame,
					};
		case "3":
			return value.donnee_entree.vitrage_vir
				? {
						type: TypeVitrage.triple_vitrage_fe,
						nature_lame,
						epaisseur_lame,
					}
				: {
						type: TypeVitrage.triple_vitrage,
						nature_lame,
						epaisseur_lame,
					};
		default:
			return { type: TypeVitrage.simple_vitrage };
	}
};

const mapNatureLameVitrage = (value: Input["value"]): NatureLameAir | null => {
	switch (value.donnee_entree.enum_type_gaz_lame_id) {
		case "1":
			return NatureLameAir.air;
		case "2":
			return NatureLameAir.argon;
		default:
			return null;
	}
};

const mapEpaisseurLameVitrage = (value: Input["value"]): number | null => {
	switch (value.donnee_entree.enum_type_vitrage_id) {
		case "2":
		case "3":
			return value.donnee_entree.epaisseur_lame || null;
		default:
			return null;
	}
};

const mapSurvitrage = (value: Input["value"]): BaieDto["survitrage"] => {
	switch (value.donnee_entree.enum_type_vitrage_id) {
		case "4":
			return {
				type: value.donnee_entree.vitrage_vir
					? TypeSurvitrage.survitrage_fe
					: TypeSurvitrage.survitrage_simple,
				epaisseur_lame: value.donnee_entree.epaisseur_lame || null,
			};
		default:
			return null;
	}
};
