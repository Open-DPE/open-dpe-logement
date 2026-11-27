import type { Context, GenerateurEcs, InstallationEcs } from "../context.js";
import { createReference, invalide } from "../utils.js";

import {
	type GenerateurEcsDto,
	type ChauffeEauThermodynamiqueDto,
	type ChauffeEauElectriqueDto,
	type ChauffeEauGazDto,
	type ChaudiereCombustionDto,
	type ChaudiereElectriqueDto,
	type PoeleBouilleurDto,
	type PacClassiqueDto,
	type PacHybrideDto,
	type ReseauUrbainDto,
	type GenerateurInconnuDto,
	BienergieGenerateur,
	EnergieGenerateur,
	Label,
	ModeCombustion,
	TypeGenerateurEcs,
} from "@open-dpe-logement/schemas/generateur";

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
export const mapGenerateurEcs = ({ value, ctx }: Input): GenerateurEcsDto => {
	const energie = mapEnergie(value);
	switch (value.donnee_entree.enum_type_generateur_ecs_id) {
		case "1":
		case "2":
		case "3":
			return mapChauffeEauThermodynamique(
				{ value, ctx },
				TypeGenerateurEcs.cet_air_ambiant,
			);
		case "4":
		case "5":
		case "6":
			return mapChauffeEauThermodynamique(
				{ value, ctx },
				TypeGenerateurEcs.cet_air_exterieur,
			);
		case "7":
		case "8":
		case "9":
			return mapChauffeEauThermodynamique(
				{ value, ctx },
				TypeGenerateurEcs.cet_air_extrait,
			);
		case "10":
		case "11":
		case "12":
			return mapPacClassique({ value, ctx }, TypeGenerateurEcs.pac_air_eau);
		case "13":
		case "14":
			return mapPoeleBouilleur({ value, ctx }, EnergieGenerateur.bois_buche);
		case "15":
		case "16":
		case "17":
		case "18":
		case "19":
		case "20":
		case "21":
		case "74":
			return mapChaudiereCombustion(
				{ value, ctx },
				EnergieGenerateur.bois_buche,
			);
		case "22":
		case "23":
		case "24":
		case "25":
		case "26":
		case "27":
		case "28":
			return mapChaudiereCombustion(
				{ value, ctx },
				EnergieGenerateur.bois_plaquette,
			);
		case "29":
		case "30":
		case "31":
		case "32":
		case "33":
		case "34":
			return mapChaudiereCombustion(
				{ value, ctx },
				EnergieGenerateur.bois_granule,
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
			return mapChaudiereCombustion({ value, ctx }, EnergieGenerateur.fioul);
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
			return mapChaudiereCombustion(
				{ value, ctx },
				EnergieGenerateur.gaz_naturel,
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
			return mapChauffeEauGaz({ value, ctx }, EnergieGenerateur.gaz_naturel);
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
			return mapPacClassique({ value, ctx }, TypeGenerateurEcs.pac_air_eau);
		case "84":
			return mapGenerateurInconnu({ value, ctx });
		case "81":
		case "85":
		case "86":
		case "87":
		case "88":
		case "89":
		case "90":
		case "91":
		case "134":
			return mapChaudiereCombustion({ value, ctx }, EnergieGenerateur.charbon);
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
			return mapChaudiereCombustion({ value, ctx }, EnergieGenerateur.gpl);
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
			return mapChauffeEauGaz({ value, ctx }, EnergieGenerateur.gpl);
		case "115":
		case "116":
			return mapPoeleBouilleur({ value, ctx }, EnergieGenerateur.bois_granule);
		case "118":
			return mapChaudiereElectrique({ value, ctx });
		case "120":
		case "121":
			return mapPacHybride(
				{ value, ctx },
				TypeGenerateurEcs.pac_air_eau,
				BienergieGenerateur.gaz_naturel,
			);
		case "122":
		case "123":
			return mapPacHybride(
				{ value, ctx },
				TypeGenerateurEcs.pac_air_eau,
				BienergieGenerateur.fioul,
			);
		case "124":
		case "125":
			return mapPacHybride(
				{ value, ctx },
				TypeGenerateurEcs.pac_air_eau,
				BienergieGenerateur.bois_granule,
			);
		case "126":
		case "127":
		case "128":
			return mapPacHybride(
				{ value, ctx },
				TypeGenerateurEcs.pac_air_eau,
				BienergieGenerateur.bois_buche,
			);
		case "129":
		case "130":
		case "131":
			return mapPacHybride(
				{ value, ctx },
				TypeGenerateurEcs.pac_air_eau,
				BienergieGenerateur.bois_plaquette,
			);
		case "132":
		case "133":
			return mapPacHybride(
				{ value, ctx },
				TypeGenerateurEcs.pac_air_eau,
				BienergieGenerateur.gpl,
			);

		case "80": {
			switch (energie) {
				case EnergieGenerateur.bois_buche:
				case EnergieGenerateur.bois_granule:
				case EnergieGenerateur.bois_plaquette:
					return mapChaudiereCombustion({ value, ctx }, energie);
				default:
					return mapChaudiereCombustion(
						{ value, ctx },
						EnergieGenerateur.charbon,
					);
			}
		}
		case "82":
		case "83":
			return mapPacClassique({ value, ctx }, invalide());
	}
};

const mapGenerateurBase = ({ value, ctx }: Input) => ({
	reference: mapReferenceGenerateur({ value, ctx }),
	description: value.donnee_entree.description ?? "Non renseigné",
	annee_installation: mapAnneeInstallation({ value, ctx }),
	position: mapPosition({ value, ctx }),
	stockage: mapStockage(value),
	signaletique: mapSignaletique(value),
});

const mapPosition = ({ value, ctx }: Input) => ({
	generateur_collectif: mapGenerateurCollectif({ value, ctx }),
	generateur_multi_batiment: mapGenerateurMultiBatiment(value),
	position_volume_chauffe: value.donnee_entree.position_volume_chauffe ?? false,
});

const mapStockage = (val: GenerateurEcs) => {
	const volume = val.donnee_entree.volume_stockage ?? 0;
	if (!volume) return null;
	switch (val.donnee_entree.enum_type_stockage_ecs_id) {
		case "2":
			return {
				volume,
				position_volume_chauffe:
					val.donnee_entree.position_volume_chauffe_stockage ||
					val.donnee_entree.position_volume_chauffe ||
					false,
			};
		case "3":
			return {
				volume,
				position_volume_chauffe:
					val.donnee_entree.position_volume_chauffe || false,
			};
		default:
			return null;
	}
};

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
	label: mapLabel(value),
	mode_combustion: mapModeCombustion(value),
	ventouse: mapVentouse(value),
	pveilleuse: mapPveilleuse(value),
	qp0: mapQP0(value),
	rpn: mapRpn(value),
	cop: mapCop(value),
});

const mapChaudiereCombustion = (
	{ value, ctx }: Input,
	energie: ChaudiereCombustionDto["energie"],
): ChaudiereCombustionDto => {
	return {
		...mapGenerateurBase({ value, ctx }),
		type: TypeGenerateurEcs.chaudiere,
		energie,
	};
};

const mapChaudiereElectrique = ({
	value,
	ctx,
}: Input): ChaudiereElectriqueDto => ({
	...mapGenerateurBase({ value, ctx }),
	type: TypeGenerateurEcs.chaudiere,
	energie: EnergieGenerateur.electricite,
});

const mapPoeleBouilleur = (
	{ value, ctx }: Input,
	energie: PoeleBouilleurDto["energie"],
): PoeleBouilleurDto => ({
	...mapGenerateurBase({ value, ctx }),
	type: TypeGenerateurEcs.poele_bouilleur,
	energie,
	position: {
		...mapPosition({ value, ctx }),
		generateur_collectif: false,
		generateur_multi_batiment: false,
	},
});

const mapChauffeEauGaz = (
	{ value, ctx }: Input,
	energie: ChauffeEauGazDto["energie"],
): ChauffeEauGazDto => {
	const signaletique = mapSignaletique(value);
	return {
		...mapGenerateurBase({ value, ctx }),
		type: TypeGenerateurEcs.chauffe_eau,
		energie,
		position: {
			...mapPosition({ value, ctx }),
			generateur_collectif: false,
			generateur_multi_batiment: false,
		},
		signaletique: {
			...signaletique,
			mode_combustion:
				signaletique.mode_combustion !== ModeCombustion.basse_temperature
					? signaletique.mode_combustion
					: null,
		},
	};
};

const mapChauffeEauElectrique = ({
	value,
	ctx,
}: Input): ChauffeEauElectriqueDto => {
	const base = mapGenerateurBase({ value, ctx });
	return {
		...base,
		type: TypeGenerateurEcs.chauffe_eau,
		energie: EnergieGenerateur.electricite,
		position: {
			...base.position,
			generateur_collectif: false,
			generateur_multi_batiment: false,
		},
		stockage: base.stockage
			? {
					...base.stockage,
					ballon_vertical: mapBallonVertical(value),
				}
			: null,
	};
};

const mapChauffeEauThermodynamique = (
	{ value, ctx }: Input,
	type: ChauffeEauThermodynamiqueDto["type"],
): ChauffeEauThermodynamiqueDto => ({
	...mapGenerateurBase({ value, ctx }),
	type,
	energie: EnergieGenerateur.electricite,
	position: {
		...mapPosition({ value, ctx }),
		generateur_collectif: false,
		generateur_multi_batiment: false,
	},
});

const mapPacClassique = (
	{ value, ctx }: Input,
	type: PacClassiqueDto["type"],
): PacClassiqueDto => ({
	...mapGenerateurBase({ value, ctx }),
	type,
	energie: EnergieGenerateur.electricite,
	bienergie: null,
});

const mapPacHybride = (
	{ value, ctx }: Input,
	type: PacHybrideDto["type"],
	bienergie: PacHybrideDto["bienergie"],
): PacHybrideDto => ({
	...mapGenerateurBase({ value, ctx }),
	type,
	energie: EnergieGenerateur.electricite,
	bienergie,
});

const mapReseauUrbain = ({ value, ctx }: Input): ReseauUrbainDto => ({
	...mapGenerateurBase({ value, ctx }),
	type: TypeGenerateurEcs.reseau_urbain,
	energie: EnergieGenerateur.reseau_urbain,
	position: {
		generateur_collectif: true,
		generateur_multi_batiment: true,
		position_volume_chauffe: false,
		reseau_urbain_id: value.donnee_entree.identifiant_reseau_chaleur ?? null,
	},
});

const mapGenerateurInconnu = ({ value, ctx }: Input): GenerateurInconnuDto => ({
	...mapGenerateurBase({ value, ctx }),
	type: null,
	energie: null,
	position: {
		generateur_multi_batiment: true,
		generateur_collectif: true,
		position_volume_chauffe: false,
	},
});

const mapEnergie = (value: GenerateurEcs): EnergieGenerateur => {
	switch (value.donnee_entree.enum_type_energie_id) {
		case "1":
		case "12":
			return EnergieGenerateur.electricite;
		case "2":
			return EnergieGenerateur.gaz_naturel;
		case "3":
			return EnergieGenerateur.fioul;
		case "4":
			return EnergieGenerateur.bois_buche;
		case "5":
			return EnergieGenerateur.bois_granule;
		case "6":
		case "7":
			return EnergieGenerateur.bois_plaquette;
		case "8":
		case "15":
			return EnergieGenerateur.reseau_urbain;
		case "9":
		case "10":
		case "13":
			return EnergieGenerateur.gpl;
		case "11":
		case "14":
			return EnergieGenerateur.charbon;
	}
};

/**
 * Les énumérations `enum_type_generateur_ecs_id` correspondant à une période
 * d'installation "Avant xxx" sont ignorées.
 */
const mapAnneeInstallation = ({ value, ctx }: Input): number | null => {
	const { annee_construction } = ctx;
	switch (value.donnee_entree.enum_type_generateur_ecs_id) {
		case "36":
			return Math.max(annee_construction, 1975);
		case "37":
			return Math.max(annee_construction, 1980);
		case "46":
		case "54":
		case "93":
		case "101":
			return Math.max(annee_construction, 1985);
		case "64":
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
		case "60":
		case "62":
		case "107":
		case "109":
			return Math.max(annee_construction, 2001);
		case "17":
		case "24":
		case "31":
		case "87":
			return Math.max(annee_construction, 2003);
		case "14":
		case "18":
		case "25":
		case "32":
		case "88":
		case "116":
			return Math.max(annee_construction, 2012);
		case "2":
		case "5":
		case "8":
		case "11":
			return Math.max(annee_construction, 2014);
		case "3":
		case "6":
		case "9":
		case "12":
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
		case "120":
		case "122":
		case "132":
			return Math.max(annee_construction, 2015);
		case "40":
		case "42":
		case "44":
		case "50":
		case "53":
		case "57":
		case "67":
		case "97":
		case "100":
		case "104":
		case "114":
		case "121":
		case "123":
		case "133":
			return Math.max(annee_construction, 2016);
		case "19":
		case "26":
		case "89":
		case "126":
		case "129":
			return Math.max(annee_construction, 2017);
		case "20":
		case "27":
		case "33":
		case "90":
		case "124":
		case "127":
		case "130":
			return Math.max(annee_construction, 2019);
		case "21":
		case "28":
		case "34":
		case "91":
		case "128":
		case "131":
			return Math.max(annee_construction, 2020);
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

const mapLabel = (
	value: GenerateurEcs,
): Extract<
	Label,
	typeof Label.ne_performance_b | typeof Label.ne_performance_c
> | null => {
	switch (value.donnee_entree.enum_type_generateur_ecs_id) {
		case "70":
			return Label.ne_performance_b;
		case "71":
			return Label.ne_performance_c;
		default:
			return null;
	}
};

const mapModeCombustion = (value: GenerateurEcs): ModeCombustion | null => {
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
			return ModeCombustion.standard;
		case "41":
		case "42":
		case "51":
		case "52":
		case "53":
		case "98":
		case "99":
		case "100":
			return ModeCombustion.basse_temperature;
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
			return ModeCombustion.condensation;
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
