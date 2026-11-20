import { generateur } from "@open-dpe-logement/schemas";
import type {
	Context,
	GenerateurChauffage,
	InstallationChauffage,
} from "../context.js";
import { createReference } from "../utils.js";

type Input = {
	value: GenerateurChauffage;
	ctx: Context & { installation: InstallationChauffage };
};

/**
 * Utilisé pour assurer le lien entre un générateur et le système d'eau chaude sanitaire associé
 */
export const mapReferenceGenerateur = ({ value, ctx }: Input): string =>
	createReference(
		"generateur",
		"chauffage",
		ctx.installation.index,
		value.index,
		value.donnee_entree.reference,
	);

/**
 * Partie PAC d'une PAC Hybride. Correspond aux énumérations enum_type_generateur_ch_id ∈ [145;147] ∪ [162;170]
 */
export const isPacHybridePartiePac = (value: GenerateurChauffage): boolean => {
	switch (value.donnee_entree.enum_type_generateur_ch_id) {
		case "145":
		case "146":
		case "147":
		case "162":
		case "163":
		case "164":
		case "165":
		case "166":
		case "167":
		case "168":
		case "169":
		case "170":
			return true;
		default:
			return false;
	}
};

/**
 * Partie chaudière d'une PAC Hybride. Correspond aux énumérations enum_type_generateur_ch_id ∈ [148;161]
 */
export const isPacHybridePartieChaudiere = (
	value: GenerateurChauffage,
): boolean => {
	switch (value.donnee_entree.enum_type_generateur_ch_id) {
		case "148":
		case "149":
		case "150":
		case "151":
		case "152":
		case "153":
		case "154":
		case "155":
		case "156":
		case "157":
		case "158":
		case "159":
		case "160":
		case "161":
			return true;
		default:
			return false;
	}
};

/**
 * Liste des énumérations `enum_type_generateur_ch_id` supportées. Exclusions des parties PAC des PAC hybrides.
 */
type SupportTypeGenerateur = Exclude<
	GenerateurChauffage["donnee_entree"]["enum_type_generateur_ch_id"],
	| "145"
	| "146"
	| "147"
	| "162"
	| "163"
	| "164"
	| "165"
	| "166"
	| "167"
	| "168"
	| "169"
	| "170"
>;

export const supportsGenerateur = (
	value: GenerateurChauffage["donnee_entree"]["enum_type_generateur_ch_id"],
): value is SupportTypeGenerateur => {
	switch (value) {
		case "145":
		case "146":
		case "147":
		case "162":
		case "163":
		case "164":
		case "165":
		case "166":
		case "167":
		case "168":
		case "169":
		case "170":
			return false;
		default:
			return true;
	}
};

export const mapGenerateurChauffage = ({
	value,
	ctx,
}: Input): generateur.GenerateurSchema | null => {
	const enum_type_generateur_ch_id =
		value.donnee_entree.enum_type_generateur_ch_id;
	if (!supportsGenerateur(enum_type_generateur_ch_id)) return null;

	const energie = mapEnergie(value);
	switch (enum_type_generateur_ch_id) {
		case "1":
		case "2":
		case "3":
			return mapPacAerothermique({ value, ctx });
		case "4":
		case "5":
		case "6":
		case "7":
			return mapPacClassique({ value, ctx }, generateur.enums.type.pac_air_eau);
		case "8":
		case "9":
		case "10":
		case "11":
			return mapPacClassique({ value, ctx }, generateur.enums.type.pac_eau_eau);
		case "12":
		case "13":
		case "14":
		case "15":
			return mapPacClassique(
				{ value, ctx },
				generateur.enums.type.pac_eau_glycolee_eau,
			);
		case "16":
		case "17":
		case "18":
		case "19":
			return mapPacClassique(
				{ value, ctx },
				generateur.enums.type.pac_geothermique,
			);
		case "20":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.cuisiniere,
				generateur.enums.energie.bois_buche,
			);
		case "21":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.foyer_ferme,
				generateur.enums.energie.bois_buche,
			);
		case "22":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.poele,
				generateur.enums.energie.bois_buche,
			);
		case "23":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.insert,
				generateur.enums.energie.bois_buche,
			);
		case "24":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.cuisiniere,
				generateur.enums.energie.bois_buche,
			);
		case "25":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.foyer_ferme,
				generateur.enums.energie.bois_buche,
			);
		case "26":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.poele,
				generateur.enums.energie.bois_buche,
			);
		case "27":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.insert,
				generateur.enums.energie.bois_buche,
			);
		case "28":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.cuisiniere,
				generateur.enums.energie.bois_buche,
			);
		case "29":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.foyer_ferme,
				generateur.enums.energie.bois_buche,
			);
		case "30":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.poele,
				generateur.enums.energie.bois_buche,
			);
		case "31":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.insert,
				generateur.enums.energie.bois_buche,
			);
		case "32":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.cuisiniere,
				generateur.enums.energie.bois_buche,
			);
		case "33":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.foyer_ferme,
				generateur.enums.energie.bois_buche,
			);
		case "34":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.poele,
				generateur.enums.energie.bois_buche,
			);
		case "35":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.insert,
				generateur.enums.energie.bois_buche,
			);
		case "36":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.cuisiniere,
				generateur.enums.energie.bois_buche,
			);
		case "37":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.foyer_ferme,
				generateur.enums.energie.bois_buche,
			);
		case "38":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.poele,
				generateur.enums.energie.bois_buche,
			);
		case "39":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.insert,
				generateur.enums.energie.bois_buche,
			);
		case "40":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.cuisiniere,
				generateur.enums.energie.bois_buche,
			);
		case "41":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.foyer_ferme,
				generateur.enums.energie.bois_buche,
			);
		case "42":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.poele,
				generateur.enums.energie.bois_buche,
			);
		case "43":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.insert,
				generateur.enums.energie.bois_buche,
			);
		case "44":
		case "45":
		case "46":
			return mapPoeleOuInsert(
				{ value, ctx },
				generateur.enums.type.poele,
				generateur.enums.energie.bois_granule,
			);
		case "47":
			switch (energie) {
				case generateur.enums.energie.electricite:
				case generateur.enums.energie.reseau_urbain:
					return mapPoeleOuInsert(
						{ value, ctx },
						generateur.enums.type.poele,
						generateur.enums.energie.charbon,
					);
				default:
					return mapPoeleOuInsert(
						{ value, ctx },
						generateur.enums.type.poele,
						energie,
					);
			}
		case "48":
		case "49":
			return mapPoeleBouilleur(
				{ value, ctx },
				generateur.enums.energie.bois_buche,
			);
		case "50":
		case "51":
		case "52":
			switch (energie) {
				case generateur.enums.energie.electricite:
				case generateur.enums.energie.reseau_urbain:
					return mapGenerateurAirChaudElectrique({ value, ctx });
				default:
					return mapGenerateurAirChaudCombustion({ value, ctx }, energie);
			}

		case "53":
		case "54":
			switch (energie) {
				case generateur.enums.energie.gaz_naturel:
				case generateur.enums.energie.gpl:
					return mapRadiateurGaz({ value, ctx }, energie);
				default:
					return mapRadiateurGaz(
						{ value, ctx },
						generateur.enums.energie.gaz_naturel,
					);
			}

		case "55":
		case "56":
		case "57":
		case "58":
		case "59":
		case "60":
		case "61":
			return mapChaudiereBois(
				{ value, ctx },
				generateur.enums.energie.bois_buche,
			);
		case "62":
		case "63":
		case "64":
		case "65":
		case "66":
		case "67":
		case "68":
			return mapChaudiereBois(
				{ value, ctx },
				generateur.enums.energie.bois_plaquette,
			);
		case "69":
		case "70":
		case "71":
		case "72":
		case "73":
		case "74":
			return mapChaudiereBois(
				{ value, ctx },
				generateur.enums.energie.bois_granule,
			);
		case "75":
		case "76":
		case "77":
		case "78":
		case "79":
		case "80":
		case "81":
		case "82":
		case "83":
		case "84":
		case "110":
			return mapChaudiereFioul({ value, ctx });
		case "85":
		case "86":
		case "87":
		case "88":
		case "89":
		case "90":
		case "91":
		case "92":
		case "93":
		case "94":
		case "95":
		case "96":
		case "97":
		case "111":
			return mapChaudiereGaz(
				{ value, ctx },
				generateur.enums.energie.gaz_naturel,
			);
		case "98":
			return mapEmetteurElectrique(
				{ value, ctx },
				generateur.enums.type.convecteur_electrique,
			);
		case "99":
			return mapEmetteurElectrique(
				{ value, ctx },
				generateur.enums.type.panneau_rayonnant_electrique,
			);
		case "100":
		case "101":
			return mapEmetteurElectrique(
				{ value, ctx },
				generateur.enums.type.radiateur_electrique,
			);
		case "102":
		case "103":
			return mapEmetteurElectrique(
				{ value, ctx },
				generateur.enums.type.plancher_rayonnant_electrique,
			);
		case "104":
			return mapEmetteurElectrique(
				{ value, ctx },
				generateur.enums.type.radiateur_electrique_accumulation,
			);
		case "105":
			return mapEmetteurElectrique(
				{ value, ctx },
				generateur.enums.type.convecteur_bi_jonction,
			);
		case "106":
			return mapChaudiereElectrique({ value, ctx });
		case "107":
		case "108":
		case "142":
			return mapReseauUrbain({ value, ctx });
		case "109":
			switch (energie) {
				case generateur.enums.energie.bois_buche:
				case generateur.enums.energie.bois_granule:
				case generateur.enums.energie.bois_plaquette:
					return mapChaudiereBois({ value, ctx }, energie);
				default:
					return mapChaudiereCharbon({ value, ctx });
			}
		case "112":
			return mapPacClassique({ value, ctx }, generateur.enums.type.pac_air_eau);
		case "119":
			return mapGenerateurCollectifInconnu({ value, ctx });
		case "120":
		case "121":
		case "122":
		case "123":
		case "124":
		case "125":
		case "126":
		case "171":
			return mapChaudiereCharbon({ value, ctx });
		case "127":
		case "128":
		case "129":
		case "130":
		case "131":
		case "132":
		case "133":
		case "134":
		case "135":
		case "136":
		case "137":
		case "138":
		case "139":
			return mapChaudiereGaz({ value, ctx }, generateur.enums.energie.gpl);
		case "140":
		case "141":
			return mapPoeleBouilleur(
				{ value, ctx },
				generateur.enums.energie.bois_granule,
			);
		case "148":
		case "149":
			return mapPacHybrideGaz(
				{ value, ctx },
				generateur.enums.bienergie.gaz_naturel,
			);
		case "150":
		case "151":
			return mapPacHybrideFioul({ value, ctx });
		case "152":
		case "153":
			return mapPacHybrideBois(
				{ value, ctx },
				generateur.enums.bienergie.bois_granule,
			);
		case "154":
		case "155":
		case "156":
			return mapPacHybrideBois(
				{ value, ctx },
				generateur.enums.bienergie.bois_buche,
			);
		case "157":
		case "158":
		case "159":
			return mapPacHybrideBois(
				{ value, ctx },
				generateur.enums.bienergie.bois_plaquette,
			);
		case "160":
		case "161":
			return mapPacHybrideGaz({ value, ctx }, generateur.enums.bienergie.gpl);
		// Hors méthode
		case "113":
		case "114":
		case "115":
		case "116":
		case "117":
		case "118":
		// Énumération obsolète
		case "143":
		case "144":
			return {
				...mapGenerateurBase({ value, ctx }),
				description: "Générateur invalide",
				type: enum_type_generateur_ch_id as generateur.TypeGenerateur,
			} as generateur.GenerateurSchema;
	}
};

const mapGenerateurBase = ({
	value,
	ctx,
}: Input): Omit<
	generateur.GenerateurSchema,
	"type" | "energie" | "bienergie" | "position" | "signaletique"
> => ({
	reference: mapReferenceGenerateur({ value, ctx }),
	description: value.donnee_entree.description ?? "Non renseigné",
	annee_installation: mapAnneeInstallation({ value, ctx }),
});

const mapPosition = ({ value, ctx }: Input) => ({
	generateur_collectif: mapGenerateurCollectif({ value, ctx }),
	generateur_multi_batiment: mapGenerateurMultiBatiment(value),
	position_volume_chauffe: value.donnee_entree.position_volume_chauffe ?? false,
});

const mapSignaletique = ({ value, ctx }: Input) => {
	const pacHybride = matchPacHybride({ value, ctx });
	return {
		seer: null,
		volume_stockage: null,
		ballon_vertical: null,
		cop: null,
		chaudiere_murale:
			null != value.donnee_intermediaire.pn &&
			value.donnee_intermediaire.pn < 18000,
		pn: mapPn(value),
		label: mapLabel(value),
		scop:
			mapScop({ value, ctx }) ||
			(pacHybride
				? mapScop({ ctx, value: { ...value, ...pacHybride } })
				: null),
		qp0: mapQP0(value),
		rpn: mapRpn(value),
		rpint: mapRpint(value),
		pveilleuse: mapPveilleuse(value),
		tfonc30: mapTfonc30(value),
		tfonc100: mapTfonc100(value),
		regulation: mapRegulation(value),
		ventouse: mapVentouse(value),
		mode_combustion: mapModeCombustion(value),
	};
};

const mapChaudiereGaz = (
	{ value, ctx }: Input,
	energie: generateur.ChaudiereGazSchema["energie"],
): generateur.ChaudiereGazSchema => {
	const {
		pn,
		chaudiere_murale,
		mode_combustion,
		ventouse,
		regulation,
		rpn,
		rpint,
		qp0,
		pveilleuse,
		tfonc30,
		tfonc100,
	} = mapSignaletique({ value, ctx });

	return {
		...mapGenerateurBase({ value, ctx }),
		type: generateur.enums.type.chaudiere,
		energie,
		position: mapPosition({ value, ctx }),
		signaletique: {
			pn,
			chaudiere_murale,
			mode_combustion,
			ventouse,
			regulation,
			rpn,
			rpint,
			qp0,
			pveilleuse,
			tfonc30,
			tfonc100,
		},
	};
};

const mapChaudiereFioul = ({
	value,
	ctx,
}: Input): generateur.ChaudiereFioulSchema => {
	const {
		pn,
		chaudiere_murale,
		mode_combustion,
		ventouse,
		regulation,
		rpn,
		rpint,
		qp0,
		pveilleuse,
		tfonc30,
		tfonc100,
	} = mapSignaletique({ value, ctx });

	return {
		...mapGenerateurBase({ value, ctx }),
		type: generateur.enums.type.chaudiere,
		energie: generateur.enums.energie.fioul,
		position: mapPosition({ value, ctx }),
		signaletique: {
			pn,
			chaudiere_murale,
			mode_combustion,
			ventouse,
			regulation,
			rpn,
			rpint,
			qp0,
			pveilleuse,
			tfonc30,
			tfonc100,
		},
	};
};

const mapChaudiereBois = (
	{ value, ctx }: Input,
	energie: generateur.ChaudiereBoisSchema["energie"],
): generateur.ChaudiereBoisSchema => {
	const {
		pn,
		mode_combustion,
		ventouse,
		regulation,
		rpn,
		rpint,
		qp0,
		pveilleuse,
	} = mapSignaletique({ value, ctx });

	return {
		...mapGenerateurBase({ value, ctx }),
		type: generateur.enums.type.chaudiere,
		energie,
		position: mapPosition({ value, ctx }),
		signaletique: {
			pn,
			mode_combustion,
			ventouse,
			regulation,
			rpn,
			rpint,
			qp0,
			pveilleuse,
		},
	};
};

const mapChaudiereCharbon = ({
	value,
	ctx,
}: Input): generateur.ChaudiereCharbonSchema => {
	const {
		pn,
		mode_combustion,
		ventouse,
		regulation,
		rpn,
		rpint,
		qp0,
		pveilleuse,
	} = mapSignaletique({ value, ctx });

	return {
		...mapGenerateurBase({ value, ctx }),
		type: generateur.enums.type.chaudiere,
		energie: generateur.enums.energie.charbon,
		position: mapPosition({ value, ctx }),
		signaletique: {
			pn,
			mode_combustion,
			ventouse,
			regulation,
			rpn,
			rpint,
			qp0,
			pveilleuse,
		},
	};
};

const mapChaudiereElectrique = ({
	value,
	ctx,
}: Input): generateur.ChaudiereElectriqueSchema => {
	const { pn } = mapSignaletique({ value, ctx });
	return {
		...mapGenerateurBase({ value, ctx }),
		type: generateur.enums.type.chaudiere,
		energie: generateur.enums.energie.electricite,
		position: mapPosition({ value, ctx }),
		signaletique: {
			pn,
		},
	};
};

const mapPoeleBouilleur = (
	{ value, ctx }: Input,
	energie: generateur.PoeleBouilleurSchema["energie"],
): generateur.PoeleBouilleurSchema => {
	const { position_volume_chauffe } = mapPosition({ value, ctx });
	const { pn, mode_combustion, rpn, rpint, qp0, pveilleuse, ventouse } =
		mapSignaletique({
			value,
			ctx,
		});
	return {
		...mapGenerateurBase({ value, ctx }),
		type: generateur.enums.type.poele_bouilleur,
		energie,
		position: {
			generateur_collectif: false,
			generateur_multi_batiment: false,
			position_volume_chauffe,
		},
		signaletique: {
			pn,
			mode_combustion,
			rpn,
			rpint,
			qp0,
			pveilleuse,
			ventouse,
		},
	};
};

const mapPoeleOuInsert = (
	{ value, ctx }: Input,
	type: generateur.PoeleOuInsertSchema["type"],
	energie: generateur.PoeleOuInsertSchema["energie"],
): generateur.PoeleOuInsertSchema => {
	const { pn, label } = mapSignaletique({ value, ctx });
	return {
		...mapGenerateurBase({ value, ctx }),
		type,
		energie,
		position: {
			generateur_collectif: false,
			generateur_multi_batiment: false,
			position_volume_chauffe: true,
		},
		signaletique: {
			pn,
			label: label === generateur.enums.label.flamme_verte ? label : null,
		},
	};
};

const mapGenerateurAirChaudCombustion = (
	{ value, ctx }: Input,
	energie: generateur.GenerateurAirChaudCombustionSchema["energie"],
): generateur.GenerateurAirChaudCombustionSchema => {
	const { pn, rpn, rpint, qp0, mode_combustion, ventouse } = mapSignaletique({
		value,
		ctx,
	});
	return {
		...mapGenerateurBase({ value, ctx }),
		type: generateur.enums.type.generateur_air_chaud,
		energie,
		position: mapPosition({ value, ctx }),
		signaletique: {
			pn,
			rpn,
			rpint,
			qp0,
			mode_combustion,
			ventouse,
		},
	};
};

const mapGenerateurAirChaudElectrique = ({
	value,
	ctx,
}: Input): generateur.GenerateurAirChaudElectriqueSchema => {
	const { pn } = mapSignaletique({ value, ctx });
	return {
		...mapGenerateurBase({ value, ctx }),
		type: generateur.enums.type.generateur_air_chaud,
		energie: generateur.enums.energie.electricite,
		position: mapPosition({ value, ctx }),
		signaletique: { pn },
	};
};

const mapRadiateurGaz = (
	{ value, ctx }: Input,
	energie: generateur.RadiateurGazSchema["energie"],
): generateur.RadiateurGazSchema => {
	const { pn, label, rpn } = mapSignaletique({ value, ctx });
	return {
		...mapGenerateurBase({ value, ctx }),
		type: generateur.enums.type.radiateur_gaz,
		energie,
		position: {
			generateur_collectif: false,
			generateur_multi_batiment: false,
			position_volume_chauffe: true,
		},
		signaletique: {
			pn,
			rpn,
			label:
				label === generateur.enums.label.flamme_verte
					? generateur.enums.label.flamme_verte
					: null,
		},
	};
};

const mapEmetteurElectrique = (
	{ value, ctx }: Input,
	type: generateur.EmetteurElectriqueSchema["type"],
): generateur.EmetteurElectriqueSchema => {
	const { pn, label } = mapSignaletique({ value, ctx });
	return {
		...mapGenerateurBase({ value, ctx }),
		type,
		energie: generateur.enums.energie.electricite,
		position: {
			generateur_collectif: false,
			generateur_multi_batiment: false,
			position_volume_chauffe: true,
		},
		signaletique: {
			pn,
			label: label === generateur.enums.label.nf_performance ? label : null,
		},
	};
};

const mapPacAerothermique = ({
	value,
	ctx,
}: Input): generateur.PacAerothermiqueSchema => {
	const { pn, scop, seer } = mapSignaletique({ value, ctx });
	return {
		...mapGenerateurBase({ value, ctx }),
		type: generateur.enums.type.pac_air_air,
		energie: generateur.enums.energie.electricite,
		position: mapPosition({ value, ctx }),
		signaletique: { pn, scop, seer },
	};
};

const mapPacClassique = (
	{ value, ctx }: Input,
	type: generateur.PacClassique["type"],
): generateur.PacClassique => {
	const { pn, scop, cop, seer } = mapSignaletique({ value, ctx });
	return {
		...mapGenerateurBase({ value, ctx }),
		type,
		energie: generateur.enums.energie.electricite,
		bienergie: null,
		position: mapPosition({ value, ctx }),
		signaletique: {
			pn,
			scop,
			cop,
			seer,
		},
	};
};

const mapPacHybrideGaz = (
	{ value, ctx }: Input,
	bienergie: generateur.PacHybrideGazSchema["bienergie"],
): generateur.PacHybrideGazSchema => {
	const {
		pn,
		mode_combustion,
		ventouse,
		regulation,
		rpn,
		rpint,
		qp0,
		pveilleuse,
		tfonc30,
		tfonc100,
		cop,
		scop,
		seer,
	} = mapSignaletique({ value, ctx });

	return {
		...mapGenerateurBase({ value, ctx }),
		type: mapTypePacHybride({ value, ctx }),
		energie: generateur.enums.energie.electricite,
		bienergie,
		position: mapPosition({ value, ctx }),
		signaletique: {
			pn,
			mode_combustion,
			ventouse,
			regulation,
			rpn,
			rpint,
			qp0,
			pveilleuse,
			tfonc30,
			tfonc100,
			cop,
			scop,
			seer,
		},
	};
};

const mapPacHybrideFioul = ({
	value,
	ctx,
}: Input): generateur.PacHybrideFioulSchema => {
	const {
		pn,
		mode_combustion,
		ventouse,
		regulation,
		rpn,
		rpint,
		qp0,
		pveilleuse,
		tfonc30,
		tfonc100,
		cop,
		scop,
		seer,
	} = mapSignaletique({ value, ctx });

	return {
		...mapGenerateurBase({ value, ctx }),
		type: mapTypePacHybride({ value, ctx }),
		energie: generateur.enums.energie.electricite,
		bienergie: generateur.enums.energie.fioul,
		position: mapPosition({ value, ctx }),
		signaletique: {
			pn,
			mode_combustion,
			ventouse,
			regulation,
			rpn,
			rpint,
			qp0,
			pveilleuse,
			tfonc30,
			tfonc100,
			cop,
			scop,
			seer,
		},
	};
};

const mapPacHybrideBois = (
	{ value, ctx }: Input,
	bienergie: generateur.PacHybrideBoisSchema["bienergie"],
): generateur.PacHybrideBoisSchema => {
	const {
		pn,
		mode_combustion,
		ventouse,
		regulation,
		rpn,
		rpint,
		qp0,
		pveilleuse,
		cop,
		scop,
		seer,
	} = mapSignaletique({ value, ctx });

	return {
		...mapGenerateurBase({ value, ctx }),
		type: mapTypePacHybride({ value, ctx }),
		energie: generateur.enums.energie.electricite,
		bienergie,
		position: mapPosition({ value, ctx }),
		signaletique: {
			pn,
			mode_combustion,
			ventouse,
			regulation,
			rpn,
			rpint,
			qp0,
			pveilleuse,
			cop,
			scop,
			seer,
		},
	};
};

const mapReseauUrbain = ({
	value,
	ctx,
}: Input): generateur.ReseauUrbainSchema => ({
	...mapGenerateurBase({ value, ctx }),
	type: generateur.enums.type.reseau_urbain,
	energie: generateur.enums.energie.reseau_urbain,
	position: {
		generateur_collectif: true,
		generateur_multi_batiment: true,
		position_volume_chauffe: false,
		reseau_urbain_id: value.donnee_entree.identifiant_reseau_chaleur ?? null,
	},
});

const mapGenerateurCollectifInconnu = ({
	value,
	ctx,
}: Input): generateur.GenerateurCollectifInconnuSchema => ({
	...mapGenerateurBase({ value, ctx }),
	type: null,
	energie: null,
	position: {
		generateur_multi_batiment: true,
		generateur_collectif: true,
		position_volume_chauffe: false,
	},
});

const mapTypePacHybride = ({
	value,
	ctx,
}: Input): generateur.PacHybrideSchema["type"] => {
	const pacHybride = matchPacHybride({ value, ctx });
	const defaultType = generateur.enums.type.pac_air_eau;

	// valeur par défaut
	if (!pacHybride) return defaultType;

	switch (pacHybride.donnee_entree.enum_type_generateur_ch_id) {
		case "145":
		case "146":
		case "147":
			return generateur.enums.type.pac_air_eau;
		case "162":
		case "163":
		case "164":
			return generateur.enums.type.pac_eau_eau;
		case "165":
		case "166":
		case "167":
			return generateur.enums.type.pac_eau_glycolee_eau;
		case "168":
		case "169":
		case "170":
			return generateur.enums.type.pac_geothermique;
		default:
			return defaultType;
	}
};

function mapEnergie(value: GenerateurChauffage): generateur.EnergieGenerateur {
	switch (value.donnee_entree.enum_type_energie_id) {
		case "1":
		case "12":
			return generateur.enums.energie.electricite;
		case "2":
			return generateur.enums.energie.gaz_naturel;
		case "3":
			return generateur.enums.energie.fioul;
		case "4":
			return generateur.enums.energie.bois_buche;
		case "5":
			return generateur.enums.energie.bois_granule;
		case "6":
		case "7":
			return generateur.enums.energie.bois_plaquette;
		case "8":
		case "15":
			return generateur.enums.energie.reseau_urbain;
		case "9":
		case "10":
		case "13":
			return generateur.enums.energie.gpl;
		case "11":
		case "14":
			return generateur.enums.energie.charbon;
	}
}

const mapAnneeInstallation = ({ value, ctx }: Input): number | null => {
	const { annee_construction } = ctx;
	switch (value.donnee_entree.enum_type_generateur_ch_id) {
		case "75":
			return Math.max(annee_construction, 1969);
		case "76":
			return Math.max(annee_construction, 1975);
		case "55":
		case "62":
		case "69":
		case "120":
			return Math.max(annee_construction, 1977);
		case "77":
		case "85":
		case "127":
			return Math.max(annee_construction, 1980);
		case "86":
		case "94":
		case "128":
		case "136":
			return Math.max(annee_construction, 1985);
		case "20":
		case "21":
		case "22":
		case "23":
			return Math.max(annee_construction, 1989);
		case "78":
		case "87":
		case "129":
			return Math.max(annee_construction, 1990);
		case "56":
		case "63":
		case "70":
		case "121":
			return Math.max(annee_construction, 1994);
		case "88":
		case "91":
		case "95":
		case "130":
		case "133":
		case "137":
			return Math.max(annee_construction, 2000);
		case "57":
		case "64":
		case "71":
		case "122":
			return Math.max(annee_construction, 2003);
		case "24":
		case "25":
		case "26":
		case "27":
			return Math.max(annee_construction, 2004);
		case "50":
		case "53":
			return Math.max(annee_construction, 2005);
		case "32":
		case "33":
		case "34":
		case "35":
			return Math.max(annee_construction, 2006);
		case "1":
		case "4":
		case "8":
		case "12":
		case "16":
			return Math.max(annee_construction, 2007);
		case "44":
		case "48":
		case "140":
			return Math.max(annee_construction, 2011);
		case "58":
		case "65":
		case "72":
		case "123":
			return Math.max(annee_construction, 2012);
		case "2":
		case "5":
		case "9":
		case "13":
		case "17":
		case "145":
		case "162":
		case "165":
		case "168":
			return Math.max(annee_construction, 2014);
		case "79":
		case "81":
		case "83":
		case "89":
		case "92":
		case "96":
		case "131":
		case "134":
		case "138":
		case "148":
		case "150":
		case "160":
			return Math.max(annee_construction, 2015);
		case "6":
		case "10":
		case "14":
		case "18":
		case "146":
		case "163":
		case "166":
		case "169":
			return Math.max(annee_construction, 2016);
		case "36":
		case "37":
		case "38":
		case "39":
		case "59":
		case "66":
		case "124":
		case "154":
		case "157":
			return Math.max(annee_construction, 2017);
		case "45":
		case "60":
		case "67":
		case "73":
		case "125":
		case "152":
		case "155":
		case "158":
			return Math.max(annee_construction, 2019);
		default:
			return null;
	}
};

const mapGenerateurCollectif = ({ value, ctx }: Input): boolean => {
	if (value.donnee_entree.enum_lien_generateur_emetteur_id !== "1")
		return false;

	switch (ctx.installation.donnee_entree.enum_type_installation_id) {
		case "2":
		case "3":
		case "4":
			return true;
		default:
			return mapGenerateurMultiBatiment(value);
	}
};

const mapGenerateurMultiBatiment = (value: GenerateurChauffage): boolean => {
	switch (value.donnee_entree.enum_type_generateur_ch_id) {
		case "109":
		case "110":
		case "111":
		case "112":
		case "171":
			return true;
		default:
			return false;
	}
};

const mapModeCombustion = (
	value: GenerateurChauffage,
): generateur.ModeCombustion | null => {
	switch (value.donnee_entree.enum_type_generateur_ch_id) {
		case "50":
		case "51":
		case "55":
		case "56":
		case "57":
		case "58":
		case "59":
		case "60":
		case "61":
		case "62":
		case "63":
		case "64":
		case "65":
		case "66":
		case "67":
		case "68":
		case "69":
		case "70":
		case "71":
		case "72":
		case "73":
		case "74":
		case "75":
		case "76":
		case "77":
		case "78":
		case "79":
		case "80":
		case "85":
		case "86":
		case "87":
		case "88":
		case "89":
		case "90":
		case "109":
		case "110":
		case "111":
		case "112":
		case "113":
		case "114":
		case "115":
		case "116":
		case "119":
		case "120":
		case "121":
		case "122":
		case "123":
		case "124":
		case "125":
		case "126":
		case "127":
		case "128":
		case "129":
		case "130":
		case "131":
		case "132":
		case "140":
		case "141":
		case "152":
		case "153":
		case "154":
		case "155":
		case "156":
		case "157":
		case "158":
		case "159":
		case "171":
			return generateur.enums.modeCombustion.standard;
		case "81":
		case "82":
		case "91":
		case "92":
		case "93":
		case "133":
		case "134":
		case "135":
			return generateur.enums.modeCombustion.basse_temperature;
		case "52":
		case "83":
		case "84":
		case "94":
		case "95":
		case "96":
		case "97":
		case "136":
		case "137":
		case "138":
		case "139":
		case "148":
		case "149":
		case "150":
		case "151":
		case "160":
		case "161":
			return generateur.enums.modeCombustion.condensation;
		default:
			return null;
	}
};

const mapPn = (value: GenerateurChauffage): number | null => {
	switch (value.donnee_entree.enum_methode_saisie_carac_sys_id) {
		case "2":
		case "3":
		case "4":
		case "5":
			return value.donnee_intermediaire.pn
				? value.donnee_intermediaire.pn / 1000
				: null;
		default:
			return null;
	}
};

const mapLabel = (
	value: GenerateurChauffage,
): generateur.LabelChauffage | null => {
	switch (value.donnee_entree.enum_type_generateur_ch_id) {
		case "98":
		case "99":
		case "100":
			return generateur.enums.label.nf_performance;
		case "32":
		case "33":
		case "34":
		case "35":
		case "36":
		case "37":
		case "38":
		case "39":
		case "40":
		case "41":
		case "42":
		case "43":
		case "45":
		case "46":
			return generateur.enums.label.flamme_verte;
		default:
			return null;
	}
};

const mapRegulation = (value: GenerateurChauffage): boolean | null =>
	value.donnee_entree.presence_regulation_combustion ?? null;

const mapVentouse = (value: GenerateurChauffage): boolean | null =>
	value.donnee_entree.presence_ventouse ?? null;

const mapRpint = (value: GenerateurChauffage): number | null => {
	switch (value.donnee_entree.enum_methode_saisie_carac_sys_id) {
		case "3":
		case "4":
		case "5":
			return value.donnee_intermediaire.rpint || null;
		default:
			return null;
	}
};

const mapRpn = (value: GenerateurChauffage): number | null => {
	switch (value.donnee_entree.enum_methode_saisie_carac_sys_id) {
		case "3":
		case "4":
		case "5":
			return value.donnee_intermediaire.rpn || null;
		default:
			return null;
	}
};

const mapQP0 = (value: GenerateurChauffage): number | null => {
	switch (value.donnee_entree.enum_methode_saisie_carac_sys_id) {
		case "4":
		case "5":
			return value.donnee_intermediaire.qp0 || null;
		default:
			return null;
	}
};

const mapScop = ({ value }: Input): number | null =>
	value.donnee_entree.enum_methode_saisie_carac_sys_id === "6"
		? value.donnee_intermediaire.scop || null
		: null;

/**
 * Saisie à partir de la plaque signalétique ou d'une documentation technique non couverte par le modèle ADEME.
 */
const mapPveilleuse = (value: GenerateurChauffage): number | null =>
	value.donnee_entree.enum_methode_saisie_carac_sys_id === "5"
		? value.donnee_intermediaire.pveilleuse || null
		: null;

const mapTfonc30 = (value: GenerateurChauffage): number | null =>
	value.donnee_entree.enum_methode_saisie_carac_sys_id === "5"
		? value.donnee_intermediaire.temp_fonc_30 || null
		: null;

const mapTfonc100 = (value: GenerateurChauffage): number | null =>
	value.donnee_entree.enum_methode_saisie_carac_sys_id === "5"
		? value.donnee_intermediaire.temp_fonc_100 || null
		: null;

/**
 * Retourne un générateur associé parmi enum_type_generateur_ch_id ∈ [148;161]
 */
const matchPacHybride = ({ value, ctx }: Input): GenerateurChauffage | null => {
	if (!isPacHybridePartieChaudiere(value)) return null;
	return (
		ctx.installation.generateur_chauffage_collection
			.map((item, index) => ({ ...item, index }))
			.find(
				(item) =>
					isPacHybridePartiePac(item) &&
					item.donnee_entree.enum_lien_generateur_emetteur_id ===
						value.donnee_entree.enum_lien_generateur_emetteur_id,
			) ?? null
	);
};
