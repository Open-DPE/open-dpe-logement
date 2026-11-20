import { generateur } from "@open-dpe-logement/schemas";
import type { Context, GenerateurEcs, InstallationEcs } from "../context.js";
import { createReference } from "../utils.js";

type Input = {
	value: GenerateurEcs;
	ctx: Context & { installation: InstallationEcs };
};

/**
 * Utilisé pour assurer le lien entre un générateur et le système d'eau chaude sanitaire associé
 */
export const mapReferenceGenerateur = ({ value, ctx }: Input): string =>
	createReference(
		"generateur",
		"ecs",
		ctx.installation.index,
		value.index,
		value.donnee_entree.reference,
	);

/**
 * Traitement des énumérations `enum_type_generateur_ecs_id` hors méthode :
 * - `78 - autre système à combustion gaz` -> Chaudière gaz
 * - `79 - autre système à combustion fioul` -> Chaudière fioul
 * - `80 - autre système à combustion bois` -> Chaudière bois
 * - `81 - autre système à combustion autres energies fossiles (charbon,pétrole etc…)` -> Chaudière charbon
 * - `82 - autre système thermodynamique électrique` -> Générateur invalide
 * - `83 - autre système thermodynamique gaz` -> Générateur invalide
 */
export const mapGenerateurEcs = ({
	value,
	ctx,
}: Input): generateur.GenerateurSchema => {
	const energie = mapEnergie(value);
	switch (value.donnee_entree.enum_type_generateur_ecs_id) {
		case "1":
		case "2":
		case "3":
			return mapChauffeEauThermodynamique(
				{ value, ctx },
				generateur.enums.type.cet_air_ambiant,
			);
		case "4":
		case "5":
		case "6":
			return mapChauffeEauThermodynamique(
				{ value, ctx },
				generateur.enums.type.cet_air_exterieur,
			);
		case "7":
		case "8":
		case "9":
			return mapChauffeEauThermodynamique(
				{ value, ctx },
				generateur.enums.type.cet_air_extrait,
			);
		case "10":
		case "11":
		case "12":
			return mapPacClassique({ value, ctx }, generateur.enums.type.pac_air_eau);
		case "13":
		case "14":
			return mapPoeleBouilleur(
				{ value, ctx },
				generateur.enums.energie.bois_buche,
			);
		case "15":
		case "16":
		case "17":
		case "18":
		case "19":
		case "20":
		case "21":
		case "74":
			return mapChaudiereBois(
				{ value, ctx },
				generateur.enums.energie.bois_buche,
			);
		case "22":
		case "23":
		case "24":
		case "25":
		case "26":
		case "27":
		case "28":
			return mapChaudiereBois(
				{ value, ctx },
				generateur.enums.energie.bois_plaquette,
			);
		case "29":
		case "30":
		case "31":
		case "32":
		case "33":
		case "34":
			return mapChaudiereBois(
				{ value, ctx },
				generateur.enums.energie.bois_granule,
			);
		case "35":
		case "36":
		case "37":
		case "38":
		case "39":
		case "40":
		case "41":
		case "42":
		case "43":
		case "44":
		case "75":
		case "79":
			return mapChaudiereFioul({ value, ctx });
		case "45":
		case "46":
		case "47":
		case "48":
		case "49":
		case "50":
		case "51":
		case "52":
		case "53":
		case "54":
		case "55":
		case "56":
		case "57":
		case "76":
		case "78":
			return mapChaudiereGaz(
				{ value, ctx },
				generateur.enums.energie.gaz_naturel,
			);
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
			return mapChauffeEauGaz(
				{ value, ctx },
				generateur.enums.energie.gaz_naturel,
			);
		case "68":
		case "69":
		case "70":
		case "71":
		case "117":
			return mapChauffeEauElectrique({ value, ctx });
		case "72":
		case "73":
		case "119":
			return mapReseauUrbain({ value, ctx });
		case "77":
			return mapPacClassique({ value, ctx }, generateur.enums.type.pac_air_eau);

		case "84":
			return mapGenerateurCollectifInconnu({ value, ctx });
		case "81":
		case "85":
		case "86":
		case "87":
		case "88":
		case "89":
		case "90":
		case "91":
		case "134":
			return mapChaudiereCharbon({ value, ctx });
		case "92":
		case "93":
		case "94":
		case "95":
		case "96":
		case "97":
		case "98":
		case "99":
		case "100":
		case "101":
		case "102":
		case "103":
		case "104":
			return mapChaudiereGaz({ value, ctx }, generateur.enums.energie.gpl);
		case "105":
		case "106":
		case "107":
		case "108":
		case "109":
		case "110":
		case "111":
		case "112":
		case "113":
		case "114":
			return mapChauffeEauGaz({ value, ctx }, generateur.enums.energie.gpl);
		case "115":
		case "116":
			return mapPoeleBouilleur(
				{ value, ctx },
				generateur.enums.energie.bois_granule,
			);
		case "118":
			return mapChaudiereElectrique({ value, ctx });
		case "120":
		case "121":
			return mapPacHybrideGaz(
				{ value, ctx },
				generateur.enums.type.pac_air_eau,
				generateur.enums.bienergie.gaz_naturel,
			);
		case "122":
		case "123":
			return mapPacHybrideFioul(
				{ value, ctx },
				generateur.enums.type.pac_air_eau,
			);
		case "124":
		case "125":
			return mapPacHybrideBois(
				{ value, ctx },
				generateur.enums.type.pac_air_eau,
				generateur.enums.bienergie.bois_granule,
			);
		case "126":
		case "127":
		case "128":
			return mapPacHybrideBois(
				{ value, ctx },
				generateur.enums.type.pac_air_eau,
				generateur.enums.bienergie.bois_buche,
			);
		case "129":
		case "130":
		case "131":
			return mapPacHybrideBois(
				{ value, ctx },
				generateur.enums.type.pac_air_eau,
				generateur.enums.bienergie.bois_plaquette,
			);
		case "132":
		case "133":
			return mapPacHybrideGaz(
				{ value, ctx },
				generateur.enums.type.pac_air_eau,
				generateur.enums.bienergie.gpl,
			);

		case "80": {
			switch (energie) {
				case generateur.enums.energie.bois_buche:
				case generateur.enums.energie.bois_granule:
				case generateur.enums.energie.bois_plaquette:
					return mapChaudiereBois({ value, ctx }, energie);
				default:
					return mapChaudiereCharbon({ value, ctx });
			}
		}
		case "82":
		case "83":
			return {
				...mapGenerateurBase({ value, ctx }),
				type: "hors_methode" as generateur.TypeGenerateur,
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

const mapSignaletique = (value: GenerateurEcs) => ({
	seer: null,
	scop: null,
	regulation: null,
	rpint: null,
	tfonc30: null,
	tfonc100: null,
	chaudiere_murale:
		null != value.donnee_intermediaire.pn &&
		value.donnee_intermediaire.pn < 18000,
	pn: mapPn(value),
	volume_stockage: mapVolumeStockage(value),
	ballon_vertical: mapBallonVertical(value),
	label: mapLabel(value),
	mode_combustion: mapModeCombustion(value),
	ventouse: mapVentouse(value),
	pveilleuse: mapPveilleuse(value),
	qp0: mapQP0(value),
	rpn: mapRpn(value),
	cop: mapCop(value),
});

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
	} = mapSignaletique(value);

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
	} = mapSignaletique(value);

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
	} = mapSignaletique(value);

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
	} = mapSignaletique(value);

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
	const { pn } = mapSignaletique(value);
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
		mapSignaletique(value);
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

const mapChauffeEauGaz = (
	{ value, ctx }: Input,
	energie: generateur.ChauffeEauGazSchema["energie"],
): generateur.ChauffeEauGazSchema => {
	const { position_volume_chauffe } = mapPosition({ value, ctx });
	const {
		pn,
		volume_stockage,
		mode_combustion,
		ventouse,
		rpn,
		qp0,
		pveilleuse,
	} = mapSignaletique(value);

	return {
		...mapGenerateurBase({ value, ctx }),
		type: generateur.enums.type.chauffe_eau,
		energie,
		position: {
			generateur_collectif: false,
			generateur_multi_batiment: false,
			position_volume_chauffe,
		},
		signaletique: {
			pn,
			volume_stockage,
			ventouse,
			rpn,
			qp0,
			pveilleuse,
			mode_combustion:
				mode_combustion !== generateur.enums.modeCombustion.basse_temperature
					? mode_combustion
					: null,
		},
	};
};

const mapChauffeEauElectrique = ({
	value,
	ctx,
}: Input): generateur.ChauffeEauElectriqueSchema => {
	const { position_volume_chauffe } = mapPosition({ value, ctx });
	const { pn, volume_stockage, label, ballon_vertical } =
		mapSignaletique(value);

	return {
		...mapGenerateurBase({ value, ctx }),
		type: generateur.enums.type.chauffe_eau,
		energie: generateur.enums.energie.electricite,
		position: {
			generateur_collectif: false,
			generateur_multi_batiment: false,
			position_volume_chauffe,
		},
		signaletique: {
			pn,
			volume_stockage,
			label,
			ballon_vertical,
		},
	};
};

const mapChauffeEauThermodynamique = (
	{ value, ctx }: Input,
	type: generateur.ChauffeEauThermodynamiqueSchema["type"],
): generateur.ChauffeEauThermodynamiqueSchema => {
	const { position_volume_chauffe } = mapPosition({ value, ctx });
	const { pn, volume_stockage, cop } = mapSignaletique(value);
	return {
		...mapGenerateurBase({ value, ctx }),
		type,
		energie: generateur.enums.energie.electricite,
		position: {
			generateur_collectif: false,
			generateur_multi_batiment: false,
			position_volume_chauffe,
		},
		signaletique: { pn, volume_stockage, cop },
	};
};

const mapPacClassique = (
	{ value, ctx }: Input,
	type: generateur.PacClassiqueSchema["type"],
): generateur.PacClassiqueSchema => {
	const { pn, scop, cop, seer } = mapSignaletique(value);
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
	type: generateur.PacHybrideGazSchema["type"],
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
	} = mapSignaletique(value);

	return {
		...mapGenerateurBase({ value, ctx }),
		type,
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

const mapPacHybrideFioul = (
	{ value, ctx }: Input,
	type: generateur.PacHybrideFioulSchema["type"],
): generateur.PacHybrideFioulSchema => {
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
	} = mapSignaletique(value);

	return {
		...mapGenerateurBase({ value, ctx }),
		type,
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
	type: generateur.PacHybrideBoisSchema["type"],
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
	} = mapSignaletique(value);

	return {
		...mapGenerateurBase({ value, ctx }),
		type,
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

const mapEnergie = (value: GenerateurEcs): generateur.EnergieGenerateur => {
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
};

const mapAnneeInstallation = ({ value, ctx }: Input): number | null => {
	const { annee_construction } = ctx;

	switch (value.donnee_entree.enum_type_generateur_ecs_id) {
		case "35":
			return Math.max(annee_construction, 1969);
		case "36":
			return Math.max(annee_construction, 1975);
		case "15":
		case "22":
		case "29":
		case "85":
			return Math.max(annee_construction, 1977);
		case "63":
		case "110":
			return Math.max(annee_construction, 1979);
		case "37":
		case "45":
		case "92":
		case "46":
		case "54":
		case "93":
		case "101":
			return Math.max(annee_construction, 1980);
		case "58":
		case "64":
		case "105":
		case "111":
			return Math.max(annee_construction, 1989);
		case "38":
		case "47":
		case "94":
			return Math.max(annee_construction, 1990);
		case "16":
		case "23":
		case "30":
		case "86":
			return Math.max(annee_construction, 1994);
		case "48":
		case "51":
		case "55":
		case "59":
		case "61":
		case "65":
		case "95":
		case "98":
		case "102":
		case "106":
		case "108":
		case "112":
			return Math.max(annee_construction, 2000);
		case "17":
		case "24":
		case "31":
		case "87":
			return Math.max(annee_construction, 2003);
		case "1":
		case "4":
		case "7":
		case "10":
			return Math.max(annee_construction, 2009);
		case "13":
		case "115":
			return Math.max(annee_construction, 2011);
		case "18":
		case "25":
		case "32":
		case "88":
			return Math.max(annee_construction, 2012);
		case "2":
		case "5":
		case "8":
		case "11":
			return Math.max(annee_construction, 2014);
		case "39":
		case "41":
		case "43":
		case "49":
		case "52":
		case "56":
		case "66":
		case "96":
		case "99":
		case "103":
		case "113":
			return Math.max(annee_construction, 2015);
		case "19":
		case "26":
		case "89":
			return Math.max(annee_construction, 2017);
		case "20":
		case "27":
		case "33":
		case "90":
			return Math.max(annee_construction, 2019);
		default:
			return null;
	}
};

const mapGenerateurMultiBatiment = (value: GenerateurEcs): boolean => {
	switch (value.donnee_entree.enum_type_generateur_ecs_id) {
		case "74":
		case "75":
		case "76":
		case "77":
		case "134":
			return true;
		default:
			return false;
	}
};

const mapGenerateurCollectif = ({ value, ctx }: Input): boolean => {
	switch (ctx.installation.donnee_entree.enum_type_installation_id) {
		case "2":
		case "3":
		case "4":
			return true;
		default:
			return mapGenerateurMultiBatiment(value);
	}
};

const mapPn = (value: GenerateurEcs): number | null => {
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

const mapVolumeStockage = (value: GenerateurEcs): number => {
	switch (value.donnee_entree.enum_type_stockage_ecs_id) {
		case "1":
		case "2":
			return 0;
		default:
			return value.donnee_entree.volume_stockage ?? 0;
	}
};

const mapBallonVertical = (value: GenerateurEcs): boolean => {
	switch (value.donnee_entree.enum_type_generateur_ecs_id) {
		case "68":
			return false;
		case "69":
		case "70":
		case "71":
		case "117":
			return true;
		default:
			return true;
	}
};

const mapLabel = (value: GenerateurEcs): generateur.LabelEcs | null => {
	switch (value.donnee_entree.enum_type_generateur_ecs_id) {
		case "70":
			return generateur.enums.label.ne_performance_b;
		case "71":
			return generateur.enums.label.ne_performance_c;
		default:
			return null;
	}
};

const mapModeCombustion = (
	value: GenerateurEcs,
): generateur.ModeCombustion | null => {
	switch (value.donnee_entree.enum_type_generateur_ecs_id) {
		case "15":
		case "16":
		case "17":
		case "18":
		case "19":
		case "20":
		case "21":
		case "22":
		case "23":
		case "24":
		case "25":
		case "26":
		case "27":
		case "28":
		case "29":
		case "30":
		case "31":
		case "32":
		case "33":
		case "34":
		case "35":
		case "36":
		case "37":
		case "38":
		case "39":
		case "40":
		case "45":
		case "46":
		case "47":
		case "48":
		case "49":
		case "50":
		case "58":
		case "59":
		case "60":
		case "63":
		case "64":
		case "65":
		case "66":
		case "67":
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
		case "105":
		case "106":
		case "107":
		case "110":
		case "111":
		case "112":
		case "113":
		case "114":
		case "115":
		case "116":
		case "124":
		case "125":
		case "126":
		case "127":
		case "128":
		case "129":
		case "130":
		case "131":
			return generateur.enums.modeCombustion.standard;
		case "41":
		case "42":
		case "51":
		case "52":
		case "53":
		case "98":
		case "99":
		case "100":
			return generateur.enums.modeCombustion.basse_temperature;
		case "43":
		case "44":
		case "54":
		case "55":
		case "56":
		case "57":
		case "61":
		case "62":
		case "101":
		case "102":
		case "103":
		case "104":
		case "108":
		case "109":
		case "120":
		case "121":
		case "122":
		case "123":
		case "132":
		case "133":
			return generateur.enums.modeCombustion.condensation;
		default:
			return null;
	}
};

const mapVentouse = (value: GenerateurEcs): boolean | null =>
	value.donnee_entree.presence_ventouse ?? null;

const mapQP0 = (value: GenerateurEcs): number | null => {
	switch (value.donnee_entree.enum_methode_saisie_carac_sys_id) {
		case "4":
		case "5":
			return value.donnee_intermediaire.qp0 ?? null;
		default:
			return null;
	}
};

/**
 * @note Saisie à partir de la plaque signalétique ou d'une documentation technique non couverte par le modèle ADEME.
 */
const mapPveilleuse = (value: GenerateurEcs): number | null =>
	value.donnee_entree.enum_methode_saisie_carac_sys_id === "5"
		? value.donnee_intermediaire.pveilleuse || null
		: null;

const mapRpn = (value: GenerateurEcs): number | null => {
	switch (value.donnee_entree.enum_methode_saisie_carac_sys_id) {
		case "3":
		case "4":
		case "5":
			return value.donnee_intermediaire.rpn ?? null;
		default:
			return null;
	}
};

const mapCop = (value: GenerateurEcs): number | null =>
	value.donnee_entree.enum_methode_saisie_carac_sys_id === "6"
		? (value.donnee_intermediaire.cop ?? null)
		: null;
