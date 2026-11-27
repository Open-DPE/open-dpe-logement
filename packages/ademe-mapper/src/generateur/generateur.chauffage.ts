import type {
	Context,
	GenerateurChauffage,
	InstallationChauffage,
} from "../context.js";
import { createReference, invalide } from "../utils.js";
import { mapTypeDistributionEmetteur } from "../chauffage/chauffage.distribution.js";

import {
	TypeDistribution,
	isGenerateurChauffageDivise,
	isGenerateurChauffageHydraulique,
} from "@open-dpe-logement/schemas/chauffage/systeme";

import {
	type GenerateurChauffageDto,
	type ChaudiereCombustionDto,
	type ChaudiereElectriqueDto,
	type PoeleBouilleurDto,
	type GenerateurAirChaudCombustionDto,
	type GenerateurAirChaudElectriqueDto,
	type EmetteurElectriqueDto,
	type RadiateurGazDto,
	type PoeleOuInsertDto,
	type PacAerothermiqueDto,
	type PacClassiqueDto,
	type PacHybrideDto,
	type ReseauUrbainDto,
	type GenerateurInconnuDto,
	BienergieGenerateur,
	EnergieGenerateur,
	Label,
	ModeCombustion,
	TypeGenerateurChauffage,
} from "@open-dpe-logement/schemas/generateur";

type Input = {
	value: GenerateurChauffage;
	ctx: Context & { installation: InstallationChauffage };
};

/**
 * Utilisé pour assurer le lien entre un générateur et le système de chauffage associé
 */
export const mapReferenceGenerateur = ({ value, ctx }: Input): string =>
	createReference(
		"generateur",
		"chauffage",
		ctx.installation.index,
		value.index,
		value.donnee_entree.reference,
	);

type TypeGenerateurAdeme =
	GenerateurChauffage["donnee_entree"]["enum_type_generateur_ch_id"];

/**
 * Partie PAC d'une PAC hybride : enum_type_generateur_ch_id ∈ [145;147] ∪ [162;170]
 */
const PARTIES_PAC = [
	"145",
	"146",
	"147",
	"162",
	"163",
	"164",
	"165",
	"166",
	"167",
	"168",
	"169",
	"170",
] as const satisfies readonly TypeGenerateurAdeme[];

type PartiePac = (typeof PARTIES_PAC)[number];

const isPartiePac = (value: TypeGenerateurAdeme): value is PartiePac =>
	(PARTIES_PAC as readonly TypeGenerateurAdeme[]).includes(value);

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
 * Générateurs mappés. Une PAC hybride est portée par sa partie chaudière : sa
 * partie PAC n'est pas un générateur à part entière.
 */
export const supportsGenerateur = (
	value: TypeGenerateurAdeme,
): value is Exclude<TypeGenerateurAdeme, PartiePac> => !isPartiePac(value);

/** Générateur nécessairement associé à un réseau hydraulique. */
export const isGenerateurHydraulique = ({ value, ctx }: Input): boolean => {
	const generateur = mapGenerateurChauffage({ value, ctx });
	return (
		generateur !== null &&
		isGenerateurChauffageHydraulique(generateur) &&
		!isGenerateurChauffageDivise(generateur)
	);
};

/**
 * Autres systèmes à combustion (`enum_type_generateur_ch_id` ∈ [113;116]) :
 * générateur à air chaud si le réseau est aéraulique, chaudière sinon.
 */
const mapAutreCombustion = (
	{ value, ctx }: Input,
	energie: ChaudiereCombustionDto["energie"],
): GenerateurChauffageDto => {
	const aeraulique = ctx
		.emetteur_chauffage_collection(ctx.installation)
		.some(
			(emetteur) =>
				emetteur.donnee_entree.enum_lien_generateur_emetteur_id ===
					value.donnee_entree.enum_lien_generateur_emetteur_id &&
				mapTypeDistributionEmetteur(emetteur) === TypeDistribution.aeraulique,
		);

	return aeraulique
		? mapGenerateurAirChaudCombustion({ value, ctx }, energie)
		: mapChaudiereCombustion({ value, ctx }, energie);
};

/**
 * Traitement des énumérations `enum_type_generateur_ch_id` hors méthode :
 * - `113 - autre système à combustion gaz` -> Combustion gaz
 * - `114 - autre système à combustion fioul` -> Combustion fioul
 * - `115 - autre système à combustion bois` -> Combustion bois
 * - `116 - autre système à combustion autres energies fossiles` -> Combustion charbon
 * - `117 - autre système thermodynamique électrique` -> Générateur invalide
 * - `118 - autre système thermodynamique gaz` -> Générateur invalide
 *
 * @see {mapAutreCombustion}
 */
export const mapGenerateurChauffage = ({
	value,
	ctx,
}: Input): GenerateurChauffageDto | null => {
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
			return mapPacClassique(
				{ value, ctx },
				TypeGenerateurChauffage.pac_air_eau,
			);
		case "8":
		case "9":
		case "10":
		case "11":
			return mapPacClassique(
				{ value, ctx },
				TypeGenerateurChauffage.pac_eau_eau,
			);
		case "12":
		case "13":
		case "14":
		case "15":
			return mapPacClassique(
				{ value, ctx },
				TypeGenerateurChauffage.pac_eau_glycolee_eau,
			);
		case "16":
		case "17":
		case "18":
		case "19":
			return mapPacClassique(
				{ value, ctx },
				TypeGenerateurChauffage.pac_geothermique,
			);
		case "20":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.cuisiniere,
				EnergieGenerateur.bois_buche,
			);
		case "21":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.foyer_ferme,
				EnergieGenerateur.bois_buche,
			);
		case "22":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.poele,
				EnergieGenerateur.bois_buche,
			);
		case "23":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.insert,
				EnergieGenerateur.bois_buche,
			);
		case "24":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.cuisiniere,
				EnergieGenerateur.bois_buche,
			);
		case "25":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.foyer_ferme,
				EnergieGenerateur.bois_buche,
			);
		case "26":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.poele,
				EnergieGenerateur.bois_buche,
			);
		case "27":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.insert,
				EnergieGenerateur.bois_buche,
			);
		case "28":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.cuisiniere,
				EnergieGenerateur.bois_buche,
			);
		case "29":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.foyer_ferme,
				EnergieGenerateur.bois_buche,
			);
		case "30":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.poele,
				EnergieGenerateur.bois_buche,
			);
		case "31":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.insert,
				EnergieGenerateur.bois_buche,
			);
		case "32":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.cuisiniere,
				EnergieGenerateur.bois_buche,
			);
		case "33":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.foyer_ferme,
				EnergieGenerateur.bois_buche,
			);
		case "34":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.poele,
				EnergieGenerateur.bois_buche,
			);
		case "35":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.insert,
				EnergieGenerateur.bois_buche,
			);
		case "36":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.cuisiniere,
				EnergieGenerateur.bois_buche,
			);
		case "37":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.foyer_ferme,
				EnergieGenerateur.bois_buche,
			);
		case "38":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.poele,
				EnergieGenerateur.bois_buche,
			);
		case "39":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.insert,
				EnergieGenerateur.bois_buche,
			);
		case "40":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.cuisiniere,
				EnergieGenerateur.bois_buche,
			);
		case "41":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.foyer_ferme,
				EnergieGenerateur.bois_buche,
			);
		case "42":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.poele,
				EnergieGenerateur.bois_buche,
			);
		case "43":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.insert,
				EnergieGenerateur.bois_buche,
			);
		case "44":
		case "45":
		case "46":
			return mapPoeleOuInsert(
				{ value, ctx },
				TypeGenerateurChauffage.poele,
				EnergieGenerateur.bois_granule,
			);
		case "47":
			switch (energie) {
				case EnergieGenerateur.electricite:
				case EnergieGenerateur.reseau_urbain:
					return mapPoeleOuInsert(
						{ value, ctx },
						TypeGenerateurChauffage.poele,
						EnergieGenerateur.charbon,
					);
				default:
					return mapPoeleOuInsert(
						{ value, ctx },
						TypeGenerateurChauffage.poele,
						energie ?? EnergieGenerateur.charbon,
					);
			}
		case "48":
		case "49":
			return mapPoeleBouilleur({ value, ctx }, EnergieGenerateur.bois_buche);
		case "50":
		case "51":
		case "52":
			switch (energie) {
				case EnergieGenerateur.electricite:
				case EnergieGenerateur.reseau_urbain:
					return mapGenerateurAirChaudElectrique({ value, ctx });
				default:
					return mapGenerateurAirChaudCombustion(
						{ value, ctx },
						energie ?? EnergieGenerateur.charbon,
					);
			}

		case "53":
		case "54":
			switch (energie) {
				case EnergieGenerateur.gaz_naturel:
				case EnergieGenerateur.gpl:
					return mapRadiateurGaz({ value, ctx }, energie);
				default:
					return mapRadiateurGaz({ value, ctx }, EnergieGenerateur.gaz_naturel);
			}

		case "55":
		case "56":
		case "57":
		case "58":
		case "59":
		case "60":
		case "61":
			return mapChaudiereCombustion(
				{ value, ctx },
				EnergieGenerateur.bois_buche,
			);
		case "62":
		case "63":
		case "64":
		case "65":
		case "66":
		case "67":
		case "68":
			return mapChaudiereCombustion(
				{ value, ctx },
				EnergieGenerateur.bois_plaquette,
			);
		case "69":
		case "70":
		case "71":
		case "72":
		case "73":
		case "74":
			return mapChaudiereCombustion(
				{ value, ctx },
				EnergieGenerateur.bois_granule,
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
			return mapChaudiereCombustion({ value, ctx }, EnergieGenerateur.fioul);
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
			return mapChaudiereCombustion(
				{ value, ctx },
				EnergieGenerateur.gaz_naturel,
			);
		case "98":
			return mapEmetteurElectrique(
				{ value, ctx },
				TypeGenerateurChauffage.convecteur_electrique,
			);
		case "99":
			return mapEmetteurElectrique(
				{ value, ctx },
				TypeGenerateurChauffage.panneau_rayonnant_electrique,
			);
		case "100":
		case "101":
			return mapEmetteurElectrique(
				{ value, ctx },
				TypeGenerateurChauffage.radiateur_electrique,
			);
		case "102":
		case "103":
			return mapEmetteurElectrique(
				{ value, ctx },
				TypeGenerateurChauffage.plancher_rayonnant_electrique,
			);
		case "104":
			return mapEmetteurElectrique(
				{ value, ctx },
				TypeGenerateurChauffage.radiateur_electrique_accumulation,
			);
		case "105":
			return mapEmetteurElectrique(
				{ value, ctx },
				TypeGenerateurChauffage.convecteur_bi_jonction,
			);
		case "106":
			return mapChaudiereElectrique({ value, ctx });
		case "107":
		case "108":
		case "142":
			return mapReseauUrbain({ value, ctx });
		case "109":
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
		case "112":
			return mapPacClassique(
				{ value, ctx },
				TypeGenerateurChauffage.pac_air_eau,
			);
		case "119":
			return mapGenerateurInconnu({ value, ctx });
		case "120":
		case "121":
		case "122":
		case "123":
		case "124":
		case "125":
		case "126":
		case "171":
			return mapChaudiereCombustion({ value, ctx }, EnergieGenerateur.charbon);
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
			return mapChaudiereCombustion({ value, ctx }, EnergieGenerateur.gpl);
		case "140":
		case "141":
			return mapPoeleBouilleur({ value, ctx }, EnergieGenerateur.bois_granule);
		case "148":
		case "149":
			return mapPacHybride({ value, ctx }, BienergieGenerateur.gaz_naturel);
		case "150":
		case "151":
			return mapPacHybride({ value, ctx }, BienergieGenerateur.fioul);
		case "152":
		case "153":
			return mapPacHybride({ value, ctx }, BienergieGenerateur.bois_granule);
		case "154":
		case "155":
		case "156":
			return mapPacHybride({ value, ctx }, BienergieGenerateur.bois_buche);
		case "157":
		case "158":
		case "159":
			return mapPacHybride({ value, ctx }, BienergieGenerateur.bois_plaquette);
		case "160":
		case "161":
			return mapPacHybride({ value, ctx }, BienergieGenerateur.gpl);
		case "113":
			return mapAutreCombustion(
				{ value, ctx },
				energie === EnergieGenerateur.gpl
					? EnergieGenerateur.gpl
					: EnergieGenerateur.gaz_naturel,
			);
		case "114":
			return mapAutreCombustion({ value, ctx }, EnergieGenerateur.fioul);
		case "115":
			switch (energie) {
				case EnergieGenerateur.bois_granule:
				case EnergieGenerateur.bois_plaquette:
					return mapAutreCombustion({ value, ctx }, energie);
				default:
					return mapAutreCombustion(
						{ value, ctx },
						EnergieGenerateur.bois_buche,
					);
			}
		case "116":
			return mapAutreCombustion({ value, ctx }, EnergieGenerateur.charbon);
		// Hors méthode
		case "117":
		case "118":
		// Énumération obsolète
		case "143":
		case "144":
			return mapPacClassique({ value, ctx }, invalide());
	}
};

const mapGenerateurBase = ({
	value,
	ctx,
}: Input): Omit<
	GenerateurChauffageDto,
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
		cop: null,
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

const mapChaudiereCombustion = (
	{ value, ctx }: Input,
	energie: ChaudiereCombustionDto["energie"],
): ChaudiereCombustionDto => ({
	...mapGenerateurBase({ value, ctx }),
	type: TypeGenerateurChauffage.chaudiere,
	energie,
	position: mapPosition({ value, ctx }),
	signaletique: mapSignaletique({ value, ctx }),
	stockage: null,
});

const mapChaudiereElectrique = ({
	value,
	ctx,
}: Input): ChaudiereElectriqueDto => ({
	...mapGenerateurBase({ value, ctx }),
	type: TypeGenerateurChauffage.chaudiere,
	energie: EnergieGenerateur.electricite,
	position: mapPosition({ value, ctx }),
	signaletique: mapSignaletique({ value, ctx }),
	stockage: null,
});

const mapPoeleBouilleur = (
	{ value, ctx }: Input,
	energie: PoeleBouilleurDto["energie"],
): PoeleBouilleurDto => ({
	...mapGenerateurBase({ value, ctx }),
	type: TypeGenerateurChauffage.poele_bouilleur,
	energie,
	position: {
		...mapPosition({ value, ctx }),
		generateur_collectif: false,
		generateur_multi_batiment: false,
	},
	signaletique: mapSignaletique({ value, ctx }),
	stockage: null,
});

const mapPoeleOuInsert = (
	{ value, ctx }: Input,
	type: PoeleOuInsertDto["type"],
	energie: PoeleOuInsertDto["energie"],
): PoeleOuInsertDto => {
	const signaletique = mapSignaletique({ value, ctx });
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
			...signaletique,
			label:
				signaletique.label === Label.flamme_verte ? signaletique.label : null,
		},
	};
};

const mapGenerateurAirChaudCombustion = (
	{ value, ctx }: Input,
	energie: GenerateurAirChaudCombustionDto["energie"],
): GenerateurAirChaudCombustionDto => ({
	...mapGenerateurBase({ value, ctx }),
	type: TypeGenerateurChauffage.generateur_air_chaud,
	energie,
	position: mapPosition({ value, ctx }),
	signaletique: mapSignaletique({ value, ctx }),
});

const mapGenerateurAirChaudElectrique = ({
	value,
	ctx,
}: Input): GenerateurAirChaudElectriqueDto => ({
	...mapGenerateurBase({ value, ctx }),
	type: TypeGenerateurChauffage.generateur_air_chaud,
	energie: EnergieGenerateur.electricite,
	position: mapPosition({ value, ctx }),
	signaletique: mapSignaletique({ value, ctx }),
});

const mapRadiateurGaz = (
	{ value, ctx }: Input,
	energie: RadiateurGazDto["energie"],
): RadiateurGazDto => {
	const signaletique = mapSignaletique({ value, ctx });
	return {
		...mapGenerateurBase({ value, ctx }),
		type: TypeGenerateurChauffage.radiateur_gaz,
		energie,
		position: {
			generateur_collectif: false,
			generateur_multi_batiment: false,
			position_volume_chauffe: true,
		},
		signaletique: {
			...signaletique,
			label:
				signaletique.label === Label.flamme_verte ? Label.flamme_verte : null,
		},
	};
};

const mapEmetteurElectrique = (
	{ value, ctx }: Input,
	type: EmetteurElectriqueDto["type"],
): EmetteurElectriqueDto => {
	const signaletique = mapSignaletique({ value, ctx });
	return {
		...mapGenerateurBase({ value, ctx }),
		type,
		energie: EnergieGenerateur.electricite,
		position: {
			generateur_collectif: false,
			generateur_multi_batiment: false,
			position_volume_chauffe: true,
		},
		signaletique: {
			...signaletique,
			label:
				signaletique.label === Label.nf_performance ? signaletique.label : null,
		},
	};
};

const mapPacAerothermique = ({ value, ctx }: Input): PacAerothermiqueDto => ({
	...mapGenerateurBase({ value, ctx }),
	type: TypeGenerateurChauffage.pac_air_air,
	energie: EnergieGenerateur.electricite,
	position: mapPosition({ value, ctx }),
	signaletique: mapSignaletique({ value, ctx }),
});

const mapPacClassique = (
	{ value, ctx }: Input,
	type: PacClassiqueDto["type"],
): PacClassiqueDto => ({
	...mapGenerateurBase({ value, ctx }),
	type,
	energie: EnergieGenerateur.electricite,
	bienergie: null,
	position: mapPosition({ value, ctx }),
	signaletique: mapSignaletique({ value, ctx }),
	stockage: null,
});

const mapPacHybride = (
	{ value, ctx }: Input,
	bienergie: PacHybrideDto["bienergie"],
): PacHybrideDto => ({
	...mapGenerateurBase({ value, ctx }),
	type: mapTypePacHybride({ value, ctx }),
	energie: EnergieGenerateur.electricite,
	bienergie,
	position: mapPosition({ value, ctx }),
	signaletique: mapSignaletique({ value, ctx }),
	stockage: null,
});

const mapReseauUrbain = ({ value, ctx }: Input): ReseauUrbainDto => ({
	...mapGenerateurBase({ value, ctx }),
	type: TypeGenerateurChauffage.reseau_urbain,
	energie: EnergieGenerateur.reseau_urbain,
	stockage: null,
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
	stockage: null,
	position: {
		generateur_multi_batiment: true,
		generateur_collectif: true,
		position_volume_chauffe: false,
	},
	signaletique: mapSignaletique({ value, ctx }),
});

const mapTypePacHybride = ({ value, ctx }: Input): PacHybrideDto["type"] => {
	const pacHybride = matchPacHybride({ value, ctx });

	// valeur par défaut
	if (!pacHybride) return TypeGenerateurChauffage.pac_air_eau;

	switch (pacHybride.donnee_entree.enum_type_generateur_ch_id) {
		case "145":
		case "146":
		case "147":
			return TypeGenerateurChauffage.pac_air_eau;
		case "162":
		case "163":
		case "164":
			return TypeGenerateurChauffage.pac_eau_eau;
		case "165":
		case "166":
		case "167":
			return TypeGenerateurChauffage.pac_eau_glycolee_eau;
		case "168":
		case "169":
		case "170":
			return TypeGenerateurChauffage.pac_geothermique;
		default:
			return TypeGenerateurChauffage.pac_air_eau;
	}
};

function mapEnergie(
	value: GenerateurChauffage,
): GenerateurChauffageDto["energie"] {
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
}

/**
 * Les énumérations `enum_type_generateur_ch_id` correspondant à une période
 * d'installation "Avant xxx" sont ignorées.
 */
const mapAnneeInstallation = ({ value, ctx }: Input): number | null => {
	const { annee_construction } = ctx;
	switch (value.donnee_entree.enum_type_generateur_ch_id) {
		case "76":
			return Math.max(annee_construction, 1975);
		case "77":
			return Math.max(annee_construction, 1980);
		case "86":
		case "94":
		case "128":
		case "136":
			return Math.max(annee_construction, 1985);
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
		case "28":
		case "29":
		case "30":
		case "31":
			return Math.max(annee_construction, 2005);
		case "32":
		case "33":
		case "34":
		case "35":
		case "51":
		case "52":
		case "54":
			return Math.max(annee_construction, 2006);
		case "49":
		case "58":
		case "65":
		case "72":
		case "123":
		case "141":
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
		case "3":
		case "6":
		case "10":
		case "14":
		case "18":
		case "84":
		case "80":
		case "82":
		case "90":
		case "93":
		case "97":
		case "132":
		case "135":
		case "139":
		case "146":
		case "149":
		case "151":
		case "161":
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
		case "7":
		case "11":
		case "15":
		case "19":
		case "40":
		case "41":
		case "42":
		case "43":
		case "147":
		case "164":
		case "167":
		case "170":
			return Math.max(annee_construction, 2018);
		case "45":
		case "60":
		case "67":
		case "73":
		case "125":
		case "152":
		case "155":
		case "158":
			return Math.max(annee_construction, 2019);
		case "46":
		case "61":
		case "68":
		case "74":
		case "126":
		case "153":
		case "156":
		case "159":
			return Math.max(annee_construction, 2020);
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
): ModeCombustion | null => {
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
			return ModeCombustion.standard;
		case "81":
		case "82":
		case "91":
		case "92":
		case "93":
		case "133":
		case "134":
		case "135":
			return ModeCombustion.basse_temperature;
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
			return ModeCombustion.condensation;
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
): Extract<
	Label,
	typeof Label.nf_performance | typeof Label.flamme_verte
> | null => {
	switch (value.donnee_entree.enum_type_generateur_ch_id) {
		case "98":
		case "99":
		case "100":
			return Label.nf_performance;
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
			return Label.flamme_verte;
		default:
			return null;
	}
};

const mapRegulation = (value: GenerateurChauffage): boolean | null =>
	value.donnee_entree.presence_regulation_combustion ?? null;

const mapVentouse = (value: GenerateurChauffage): boolean | null =>
	value.donnee_entree.presence_ventouse ?? null;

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
 * Partie PAC associée à la partie chaudière d'une PAC hybride
 */
const matchPacHybride = ({ value, ctx }: Input): GenerateurChauffage | null => {
	if (!isPacHybridePartieChaudiere(value)) return null;
	return (
		ctx.installation.generateur_chauffage_collection
			.map((item, index) => ({ ...item, index }))
			.find(
				(item) =>
					isPartiePac(item.donnee_entree.enum_type_generateur_ch_id) &&
					item.donnee_entree.enum_lien_generateur_emetteur_id ===
						value.donnee_entree.enum_lien_generateur_emetteur_id,
			) ?? null
	);
};
