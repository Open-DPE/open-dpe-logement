import {
	type Diagnostic,
	type DiagnosticDto,
	chauffage,
	enveloppe,
	generateur,
	parseDiagnostic,
	serializeDiagnostic,
} from "@open-dpe-logement/client";

type Geste = (data: DiagnosticDto) => DiagnosticDto;

/**
 * Applique des gestes à un diagnostic et retourne le diagnostic projeté.
 *
 * Les gestes s'appliquent au format d'échange (`DiagnosticDto`), dont les
 * entités ne sont liées que par leurs références : `parseDiagnostic` valide
 * ensuite le résultat et lie les entités. Un geste incompatible avec le
 * diagnostic lève donc une `ValidationError`.
 *
 * Les identifiants inconnus du catalogue sont ignorés.
 */
export const appliqueGestes = (
	diagnostic: Diagnostic,
	gestes: readonly string[],
): Diagnostic =>
	parseDiagnostic(
		gestes.reduce(
			(data, id) => GESTES[id]?.(data) ?? data,
			serializeDiagnostic(diagnostic),
		),
	);

// --- Enveloppe ---

const isolation = (epaisseur: number, resistance_thermique: number) => ({
	etat: true,
	type: enveloppe.paroi.TypeIsolation.ite,
	epaisseur,
	resistance_thermique,
	annee_installation: null,
});

const isolationMurs: Geste = (data) => ({
	...data,
	enveloppe: {
		...data.enveloppe,
		murs: data.enveloppe.murs.map((mur) => ({
			...mur,
			isolation: isolation(250, 5.5),
		})),
	},
});

const isolationPlanchersBas: Geste = (data) => ({
	...data,
	enveloppe: {
		...data.enveloppe,
		planchers_bas: data.enveloppe.planchers_bas.map((plancher) => ({
			...plancher,
			isolation: isolation(200, 4.5),
		})),
	},
});

const isolationPlanchersHauts: Geste = (data) => ({
	...data,
	enveloppe: {
		...data.enveloppe,
		planchers_hauts: data.enveloppe.planchers_hauts.map((plancher) => ({
			...plancher,
			isolation: isolation(300, 7.5),
		})),
	},
});

const isolationBaies: Geste = (data) => ({
	...data,
	enveloppe: {
		...data.enveloppe,
		baies: data.enveloppe.baies.map((baie) => ({
			...baie,
			type: enveloppe.baie.TypeBaie.fenetre_battante,
			uw: 1.2,
			sw: null,
			survitrage: null,
			vitrage: {
				type: enveloppe.paroi.TypeVitrage.double_vitrage_fe,
				nature_lame: enveloppe.baie.NatureLameAir.argon,
				epaisseur_lame: 12,
			},
			menuiserie: {
				materiau: enveloppe.paroi.MateriauMenuiserie.pvc,
				largeur_dormant: 10,
				soubassement: false,
				joint: true,
				retour_isolation: true,
				rupteur_pont_thermique: true,
			},
		})),
	},
});

const isolationPortes: Geste = (data) => ({
	...data,
	enveloppe: {
		...data.enveloppe,
		portes: data.enveloppe.portes.map((porte) => ({
			...porte,
			isolation: true,
			u: 1.2,
			menuiserie: { largeur_dormant: 10, joint: true, retour_isolation: true },
		})),
	},
});

const protectionSolaire: Geste = (data) => ({
	...data,
	enveloppe: {
		...data.enveloppe,
		baies: data.enveloppe.baies.map((baie) => ({
			...baie,
			type_fermeture: enveloppe.baie.TypeFermeture.fermeture_isolee_sans_ajours,
			presence_protection_solaire: true,
		})),
	},
});

// --- Équipements ---

/** Position commune aux générateurs ajoutés : individuel, en volume chauffé. */
const position = {
	generateur_collectif: false,
	generateur_multi_batiment: false,
	position_volume_chauffe: true,
} as const;

/**
 * Retire les générateurs qu'aucun système (chauffage, ECS, refroidissement)
 * ne référence plus, après remplacement.
 */
const retireGenerateursOrphelins: Geste = (data) => {
	const references = new Set([
		...data.chauffage.installations.flatMap((i) =>
			i.systemes.map((s) => s.reference_generateur),
		),
		...data.ecs.installations.flatMap((i) =>
			i.systemes.map((s) => s.reference_generateur),
		),
		...data.refroidissement.installations.flatMap((i) =>
			i.systemes.map((s) => s.reference_generateur),
		),
	]);
	return {
		...data,
		generateurs: data.generateurs.filter((g) => references.has(g.reference)),
	};
};

/**
 * Remplace le générateur de chaque système de chauffage par une PAC : air/eau
 * pour un réseau hydraulique, air/air sinon. Les cascades, qui portent sur les
 * générateurs remplacés, sont retirées.
 *
 * Le réseau existant est conservé : la chaleur reste distribuée par l'eau
 * (hydraulique) ou l'air (aéraulique), pas par le fluide frigorigène, qui ne
 * dépasse pas le module intérieur de la PAC. `fluide_frigorigene` vaut donc
 * `false` : les pertes du réseau (Rd, 3CL-DPE 2021 §12.2) restent comptées.
 */
const chauffageGeste: Geste = (data) => {
	const pacAirAir: generateur.PacAerothermiqueDto = {
		reference: "geste:chauffage:pac-air-air",
		description: "Pompe à chaleur air/air",
		type: generateur.TypeGenerateur.pac_air_air,
		energie: generateur.EnergieGenerateur.electricite,
		annee_installation: null,
		signaletique: { scop: 3.5, pn: null, seer: null },
		position,
	};

	const pacAirEau: generateur.PacClassiqueDto = {
		reference: "geste:chauffage:pac-air-eau",
		description: "Pompe à chaleur air/eau",
		type: generateur.TypeGenerateur.pac_air_eau,
		energie: generateur.EnergieGenerateur.electricite,
		bienergie: null,
		annee_installation: null,
		signaletique: { scop: 3.5, pn: null, cop: null, seer: null },
		stockage: null,
		position,
	};

	const utilises = new Set<string>();

	const installations = data.chauffage.installations.map((installation) => ({
		...installation,
		systemes: installation.systemes.map(
			(systeme): chauffage.systeme.SystemeDto => {
				if (chauffage.systeme.isSystemeHydraulique(systeme)) {
					utilises.add(pacAirEau.reference);
					return {
						...systeme,
						reference_generateur: pacAirEau.reference,
						reseau: {
							...systeme.reseau,
							fluide_frigorigene: false,
							isolation: true,
						},
					};
				}
				utilises.add(pacAirAir.reference);
				if (chauffage.systeme.isSystemeAeraulique(systeme)) {
					return {
						...systeme,
						reference_generateur: pacAirAir.reference,
						reseau: {
							...systeme.reseau,
							fluide_frigorigene: false,
							isolation: true,
						},
					};
				}
				return { ...systeme, reference_generateur: pacAirAir.reference };
			},
		),
	}));

	return retireGenerateursOrphelins({
		...data,
		generateurs: [
			...data.generateurs,
			...[pacAirEau, pacAirAir].filter((g) => utilises.has(g.reference)),
		],
		chauffage: { ...data.chauffage, cascades: [], installations },
	});
};

/** Remplace le générateur de chaque système d'ECS par un chauffe-eau thermodynamique. */
const ecsGeste: Geste = (data) => {
	const cet: generateur.ChauffeEauThermodynamiqueDto = {
		reference: "geste:ecs:cet",
		description: "Chauffe-eau thermodynamique",
		type: generateur.TypeGenerateur.cet_air_exterieur,
		energie: generateur.EnergieGenerateur.electricite,
		annee_installation: null,
		stockage: { volume: 200, position_volume_chauffe: true },
		position,
		signaletique: { cop: 3, pn: null },
	};

	return retireGenerateursOrphelins({
		...data,
		generateurs: [...data.generateurs, cet],
		ecs: {
			...data.ecs,
			installations: data.ecs.installations.map((installation) => ({
				...installation,
				systemes: installation.systemes.map((systeme) => ({
					...systeme,
					reference_generateur: cet.reference,
					reseau: { ...systeme.reseau, isolation: true },
				})),
			})),
		},
	});
};

/** Remplace le refroidissement existant par une PAC air/air. */
const refroidissementGeste: Geste = (data) => {
	const pac: generateur.PacAerothermiqueDto = {
		reference: "geste:refroidissement:pac-air-air",
		description: "Pompe à chaleur air/air",
		type: generateur.TypeGenerateur.pac_air_air,
		energie: generateur.EnergieGenerateur.electricite,
		annee_installation: null,
		signaletique: { pn: null, scop: null, seer: 7.5 },
		position,
	};

	return retireGenerateursOrphelins({
		...data,
		generateurs: [...data.generateurs, pac],
		refroidissement: {
			...data.refroidissement,
			installations: [
				{
					reference: "geste:refroidissement",
					description: "Installation de refroidissement",
					surface: data.batiment.surface_habitable,
					systemes: [
						{
							reference: "geste:refroidissement",
							description: "Système de refroidissement",
							reference_generateur: pac.reference,
						},
					],
				},
			],
		},
	});
};

/** Remplace la ventilation existante par une VMC double flux. */
const ventilationGeste: Geste = (data) => ({
	...data,
	ventilation: {
		...data.ventilation,
		installations: [
			{
				reference: "geste:ventilation",
				description: "VMC double flux",
				surface: data.batiment.surface_habitable,
				type: "vmc_double_flux",
				echangeur_thermique: true,
				installation_collective: false,
				annee_installation: new Date(data.date_visite).getFullYear(),
			},
		],
	},
});

/**
 * Installation photovoltaïque de 3 kWc : 9 modules de 1,6 m² (surface par
 * module retenue par `ademe-mapper`).
 */
const productionGeste: Geste = (data) => ({
	...data,
	production: {
		...data.production,
		panneaux_photovoltaiques: [
			{
				reference: "geste:production",
				description: "Panneaux photovoltaïques",
				orientation: "sud_est",
				inclinaison: 30,
				modules: 9,
				surface: 14.4,
				installation_collective: false,
			},
		],
	},
});

/** Gestes du catalogue (`data/gestes.yaml`), par identifiant. */
const GESTES: Record<string, Geste> = {
	"isolation-murs": isolationMurs,
	"isolation-planchers-bas": isolationPlanchersBas,
	"isolation-planchers-hauts": isolationPlanchersHauts,
	"isolation-baies": isolationBaies,
	"isolation-portes": isolationPortes,
	"protection-solaire": protectionSolaire,
	chauffage: chauffageGeste,
	ecs: ecsGeste,
	refroidissement: refroidissementGeste,
	ventilation: ventilationGeste,
	production: productionGeste,
};
