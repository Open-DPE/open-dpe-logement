import { generateur, chauffage } from "@open-dpe-logement/schemas";
import { defineTable } from "../table.js";
import { ZoneClimatique } from "@open-dpe-logement/schemas/common";

const scop = defineTable({
	titre: "Coefficient de performance énergétique des PAC geothermiques",
	reference: {
		texte: "Méthode 3CL-DPE 2021",
		section: "12.4.2 Pompe à Chaleur",
	},
	get: (q: Query): number =>
		SCOP[readZoneClimatique(q)][readTypePac(q)][readTypeEmetteur(q)][
			readAnneeInstallation(q)
		],
});

type Query = {
	zone_climatique: ZoneClimatique;
	type_pac:
		| typeof generateur.TypeGenerateur.pac_air_eau
		| typeof generateur.TypeGenerateur.pac_eau_eau
		| typeof generateur.TypeGenerateur.pac_eau_glycolee_eau
		| typeof generateur.TypeGenerateur.pac_geothermique;
	annee_installation: number;
	type_emetteur: chauffage.emetteur.TypeEmetteur;
};

const readZoneClimatique = (q: Query) => {
	switch (q.zone_climatique) {
		case ZoneClimatique.H1a:
		case ZoneClimatique.H1b:
		case ZoneClimatique.H1c:
		case ZoneClimatique.H2a:
		case ZoneClimatique.H2b:
		case ZoneClimatique.H2c:
		case ZoneClimatique.H2d:
			return "Zone H1 et H2";
		case ZoneClimatique.H3:
			return "Zone H3";
	}
};

const readTypePac = (q: Query) => {
	switch (q.type_pac) {
		case generateur.TypeGenerateur.pac_air_eau:
			return "PAC Air/Eau";
		case generateur.TypeGenerateur.pac_eau_eau:
			return "PAC Eau/Eau";
		case generateur.TypeGenerateur.pac_eau_glycolee_eau:
			return "PAC Eau glycolée/Eau";
		case generateur.TypeGenerateur.pac_geothermique:
			return "PAC Géothermie";
	}
};

const readTypeEmetteur = (q: Query) => {
	switch (q.type_emetteur) {
		case chauffage.emetteur.TypeEmetteur.plancher_chauffant:
		case chauffage.emetteur.TypeEmetteur.plafond_chauffant:
			return "Planchers / Plafonds";
		default:
			return "Autres";
	}
};

const readAnneeInstallation = (q: Query) => {
	if (q.annee_installation < 2008) return "Avant 2008";
	if (q.annee_installation <= 2014) return "2008-2014";
	if (q.annee_installation <= 2016) return "2015-2016";
	return "A partir de 2017";
};

const SCOP = {
	"Zone H1 et H2": {
		"PAC Air/Eau": {
			"Planchers / Plafonds": {
				"Avant 2008": 2.4,
				"2008-2014": 2.6,
				"2015-2016": 2.9,
				"A partir de 2017": 3.2,
			},
			Autres: {
				"Avant 2008": 2.2,
				"2008-2014": 2.4,
				"2015-2016": 2.6,
				"A partir de 2017": 2.8,
			},
		},
		"PAC Eau/Eau": {
			"Planchers / Plafonds": {
				"Avant 2008": 2.4,
				"2008-2014": 2.6,
				"2015-2016": 3,
				"A partir de 2017": 3.3,
			},
			Autres: {
				"Avant 2008": 2.2,
				"2008-2014": 2.4,
				"2015-2016": 2.7,
				"A partir de 2017": 3,
			},
		},
		"PAC Eau glycolée/Eau": {
			"Planchers / Plafonds": {
				"Avant 2008": 2.4,
				"2008-2014": 2.6,
				"2015-2016": 3,
				"A partir de 2017": 3.3,
			},
			Autres: {
				"Avant 2008": 2.2,
				"2008-2014": 2.4,
				"2015-2016": 2.7,
				"A partir de 2017": 3,
			},
		},
		"PAC Géothermie": {
			"Planchers / Plafonds": {
				"Avant 2008": 2.4,
				"2008-2014": 2.6,
				"2015-2016": 3,
				"A partir de 2017": 3.3,
			},
			Autres: {
				"Avant 2008": 2.2,
				"2008-2014": 2.4,
				"2015-2016": 2.7,
				"A partir de 2017": 3,
			},
		},
	},
	"Zone H3": {
		"PAC Air/Eau": {
			"Planchers / Plafonds": {
				"Avant 2008": 2.9,
				"2008-2014": 3.1,
				"2015-2016": 3.5,
				"A partir de 2017": 3.8,
			},
			Autres: {
				"Avant 2008": 2.5,
				"2008-2014": 2.8,
				"2015-2016": 3,
				"A partir de 2017": 3.2,
			},
		},
		"PAC Eau/Eau": {
			"Planchers / Plafonds": {
				"Avant 2008": 2.9,
				"2008-2014": 3.1,
				"2015-2016": 3.6,
				"A partir de 2017": 4,
			},
			Autres: {
				"Avant 2008": 2.5,
				"2008-2014": 2.8,
				"2015-2016": 3.1,
				"A partir de 2017": 3.5,
			},
		},
		"PAC Eau glycolée/Eau": {
			"Planchers / Plafonds": {
				"Avant 2008": 2.9,
				"2008-2014": 3.1,
				"2015-2016": 3.6,
				"A partir de 2017": 4,
			},
			Autres: {
				"Avant 2008": 2.5,
				"2008-2014": 2.8,
				"2015-2016": 3.1,
				"A partir de 2017": 3.5,
			},
		},
		"PAC Géothermie": {
			"Planchers / Plafonds": {
				"Avant 2008": 2.9,
				"2008-2014": 3.1,
				"2015-2016": 3.6,
				"A partir de 2017": 4,
			},
			Autres: {
				"Avant 2008": 2.5,
				"2008-2014": 2.8,
				"2015-2016": 3.1,
				"A partir de 2017": 3.5,
			},
		},
	},
};

export default scop;
