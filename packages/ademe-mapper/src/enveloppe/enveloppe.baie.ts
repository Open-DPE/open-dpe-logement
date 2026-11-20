import { enveloppe } from "@open-dpe-logement/schemas";
import { createReference } from "../utils.js";

import type {
	Context,
	BaieVitree,
	BaieVitreeDoubleFenetre,
} from "../context.js";

import { mapPositionParoi, mapReferenceParoi } from "./enveloppe.paroi.js";

import { mapMasques } from "./enveloppe.masque.js";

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

const kind = "baie";

export const mapBaies = ({
	value,
	ctx,
}: BaieVitreeInput): enveloppe.baie.BaieSchema[] => {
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

export function mapBaie({ key, value, ctx }: Input): enveloppe.baie.BaieSchema {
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
		case enveloppe.baie.enums.type.brique_verre_pleine:
		case enveloppe.baie.enums.type.brique_verre_creuse:
			return {
				...base,
				type,
				vitrage: { type: enveloppe.paroi.enums.typeVitrage.brique_verre },
			};
		case enveloppe.baie.enums.type.polycarbonate:
			return {
				...base,
				type,
				vitrage: { type: enveloppe.paroi.enums.typeVitrage.polycarbonate },
			};
		case enveloppe.baie.enums.type.fenetre_battante:
		case enveloppe.baie.enums.type.fenetre_coulissante:
		case enveloppe.baie.enums.type.porte_fenetre_coulissante:
		case enveloppe.baie.enums.type.porte_fenetre_battante:
			return {
				...base,
				type,
				menuiserie: {
					materiau: mapMateriau(value),
					largeur_dormant: mapLargeurDormant(value),
					soubassement: mapSoubassement(value),
					joint: mapJoint(value),
					retour_isolation: mapRetourIsolation(value),
					rupteur_pont_thermique: mapRupteurPontThermique(value),
				},
				vitrage: mapVitrage(value),
			};
	}
}

const mapType = (value: Input["value"]): enveloppe.baie.TypeBaie => {
	switch (value.donnee_entree.enum_type_baie_id) {
		case "1":
			return enveloppe.baie.enums.type.brique_verre_pleine;
		case "2":
			return enveloppe.baie.enums.type.brique_verre_creuse;
		case "3":
			return enveloppe.baie.enums.type.polycarbonate;
		case "4":
			return enveloppe.baie.enums.type.fenetre_battante;
		case "5":
			return enveloppe.baie.enums.type.fenetre_coulissante;
		case "6":
			return enveloppe.baie.enums.type.porte_fenetre_coulissante;
		case "7":
		case "8":
			return enveloppe.baie.enums.type.porte_fenetre_battante;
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

const mapTypeFermeture = (baie: BaieVitree): enveloppe.baie.TypeFermeture => {
	switch (baie.donnee_entree.enum_type_fermeture_id) {
		case "1":
			return enveloppe.baie.enums.typeFermeture.sans_fermeture;
		case "2":
			return enveloppe.baie.enums.typeFermeture.volet_battant_avec_ajours_fixes;
		case "3":
			return enveloppe.baie.enums.typeFermeture.fermeture_sans_ajours;
		case "4":
			return enveloppe.baie.enums.typeFermeture
				.volets_roulants_pvc_bois_epaisseur_lte_12mm;
		case "5":
			return enveloppe.baie.enums.typeFermeture
				.volet_battant_pvc_bois_epaisseur_lte_22mm;
		case "6":
			return enveloppe.baie.enums.typeFermeture
				.volets_roulants_pvc_bois_epaisseur_gt_12mm;
		case "7":
			return enveloppe.baie.enums.typeFermeture
				.volet_battant_pvc_bois_epaisseur_gt_22mm;
		case "8":
			return enveloppe.baie.enums.typeFermeture.fermeture_isolee_sans_ajours;
	}
};

const mapPosition = ({
	key,
	value,
	ctx,
}: Input): enveloppe.baie.PositionSchema => {
	const orientation = mapOrientation({ value, ctx });
	const position = {
		...mapPositionParoi({ kind, value: ctx.baie, ctx }),
		surface: ctx.baie.donnee_entree.surface_totale_baie,
		inclinaison: mapInclinaison({ value, ctx }),
		reference_baie: mapReferenceBaie({ key, value, ctx }),
		type_pose: mapTypePose(value),
		orientation,
		masques: mapMasques({ value: ctx.baie, ctx }),
	};
	return orientation === enveloppe.paroi.enums.orientation.horizontale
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

const mapTypePose = (value: Input["value"]): enveloppe.paroi.TypePose => {
	switch (value.donnee_entree.enum_type_pose_id) {
		case "1":
			return enveloppe.paroi.enums.typePose.nu_exterieur;
		case "2":
			return enveloppe.paroi.enums.typePose.nu_interieur;
		case "3":
			return enveloppe.paroi.enums.typePose.tunnel;
		default:
			return enveloppe.paroi.enums.typePose.nu_interieur;
	}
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

const mapOrientation = ({
	value,
	ctx,
}: Omit<Input, "key">): enveloppe.paroi.Orientation => {
	if (isHorizontale({ value, ctx }))
		return enveloppe.paroi.enums.orientation.horizontale;

	switch (ctx.baie.donnee_entree.enum_orientation_id) {
		case "1":
			return enveloppe.paroi.enums.orientation.sud;
		case "2":
			return enveloppe.paroi.enums.orientation.nord;
		case "3":
			return enveloppe.paroi.enums.orientation.est;
		case "4":
			return enveloppe.paroi.enums.orientation.ouest;
		case "5":
			return enveloppe.paroi.enums.orientation.horizontale;
	}
};

const mapMateriau = (
	value: Input["value"],
): enveloppe.paroi.MateriauMenuiserie | null => {
	switch (value.donnee_entree.enum_type_materiaux_menuiserie_id) {
		case "1":
		case "2":
			return null;
		case "3":
			return enveloppe.paroi.enums.materiauMenuiserie.bois;
		case "4":
			return enveloppe.paroi.enums.materiauMenuiserie.bois_metal;
		case "5":
			return enveloppe.paroi.enums.materiauMenuiserie.pvc;
		case "6":
		case "7":
			return enveloppe.paroi.enums.materiauMenuiserie.metal;
	}
};

const mapLargeurDormant = (value: Input["value"]): number | null =>
	"largeur_dormant" in value.donnee_entree &&
	value.donnee_entree.largeur_dormant
		? value.donnee_entree.largeur_dormant * 10
		: null;

const mapSoubassement = (value: Input["value"]): boolean => {
	switch (value.donnee_entree.enum_type_baie_id) {
		case "8":
			return true;
		default:
			return false;
	}
};

const mapJoint = (value: Input["value"]): boolean | null =>
	"presence_joint" in value.donnee_entree
		? (value.donnee_entree.presence_joint ?? null)
		: null;

const mapRetourIsolation = (value: Input["value"]): boolean | null =>
	"presence_retour_isolation" in value.donnee_entree
		? (value.donnee_entree.presence_retour_isolation ?? null)
		: null;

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
const mapVitrage = (
	value: Input["value"],
):
	enveloppe.baie.VitrageSimpleSchema | enveloppe.baie.VitrageComplexeSchema => {
	const nature_lame = mapNatureLameVitrage(value);
	const epaisseur_lame = mapEpaisseurLameVitrage(value);
	switch (value.donnee_entree.enum_type_vitrage_id) {
		case "2":
			return value.donnee_entree.vitrage_vir
				? {
						type: enveloppe.paroi.enums.typeVitrage.double_vitrage_fe,
						nature_lame,
						epaisseur_lame,
					}
				: {
						type: enveloppe.paroi.enums.typeVitrage.double_vitrage,
						nature_lame,
						epaisseur_lame,
					};
		case "3":
			return value.donnee_entree.vitrage_vir
				? {
						type: enveloppe.paroi.enums.typeVitrage.triple_vitrage_fe,
						nature_lame,
						epaisseur_lame,
					}
				: {
						type: enveloppe.paroi.enums.typeVitrage.triple_vitrage,
						nature_lame,
						epaisseur_lame,
					};
		default:
			return { type: enveloppe.paroi.enums.typeVitrage.simple_vitrage };
	}
};

const mapNatureLameVitrage = (
	value: Input["value"],
): enveloppe.baie.NatureLameAir | null => {
	switch (value.donnee_entree.enum_type_gaz_lame_id) {
		case "1":
			return enveloppe.baie.enums.natureLameAir.air;
		case "2":
			return enveloppe.baie.enums.natureLameAir.argon;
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

const mapSurvitrage = (
	value: Input["value"],
): enveloppe.baie.SurvitrageSchema | null =>
	hasSurvitrage(value)
		? {
				type: mapTypeSurvitrage(value),
				epaisseur_lame: mapEpaisseurSurvitrage(value),
			}
		: null;

const hasSurvitrage = (value: Input["value"]): boolean => {
	switch (value.donnee_entree.enum_type_vitrage_id) {
		case "4":
			return true;
		default:
			return false;
	}
};

const mapTypeSurvitrage = (
	value: Input["value"],
): enveloppe.baie.TypeSurvitrage | null =>
	hasSurvitrage(value)
		? value.donnee_entree.vitrage_vir
			? enveloppe.baie.enums.typeSurvitrage.survitrage_fe
			: enveloppe.baie.enums.typeSurvitrage.survitrage_simple
		: null;

const mapEpaisseurSurvitrage = (value: Input["value"]): number | null =>
	hasSurvitrage(value) ? value.donnee_entree.epaisseur_lame || null : null;
