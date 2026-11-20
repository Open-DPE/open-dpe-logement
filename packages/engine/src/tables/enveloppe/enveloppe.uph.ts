import * as s from "@open-dpe-logement/schemas";
import { defineTable } from "../table.js";
import { ZoneClimatique } from "@open-dpe-logement/schemas/common";

const uph = defineTable({
	titre: "Coefficient de transmission thermique du plancher haut",
	reference: {
		texte: "Méthode 3CL-DPE 2021",
		section: "3.2.3 Calcul des Uplancher haut (Uph)",
	},
	get: (q: Query): number =>
		q.effet_joule
			? TABLE[readCategorie(q)][readPeriode(q)][readZoneClimatique(q)][
					"Effet joule"
				]
			: TABLE[readCategorie(q)][readPeriode(q)][readZoneClimatique(q)][
					"Autres"
				],
});

type Query = {
	configuration: s.enveloppe.plancherHaut.Configuration;
	local_non_chauffe: s.enveloppe.localNonChauffe.TypeLocalNonChauffe | null;
	zone_climatique: ZoneClimatique;
	effet_joule: boolean;
	annee_construction_isolation: number;
};

const readCategorie = (q: Query) => {
	if (!q.local_non_chauffe) {
		switch (q.configuration) {
			case s.enveloppe.plancherHaut.Configuration.rampants:
				return "Combles";
			default:
				return "Terrasse";
		}
	}
	switch (q.local_non_chauffe) {
		case s.enveloppe.localNonChauffe.TypeLocalNonChauffe
			.comble_tres_faiblement_ventile:
		case s.enveloppe.localNonChauffe.TypeLocalNonChauffe
			.comble_faiblement_ventile:
		case s.enveloppe.localNonChauffe.TypeLocalNonChauffe
			.comble_fortement_ventile:
			return "Combles";
		default:
			return "Terrasse";
	}
};

const readZoneClimatique = (q: Query) => {
	switch (q.zone_climatique) {
		case ZoneClimatique.H1a:
		case ZoneClimatique.H1b:
		case ZoneClimatique.H1c:
			return "H1";
		case ZoneClimatique.H2a:
		case ZoneClimatique.H2b:
		case ZoneClimatique.H2c:
		case ZoneClimatique.H2d:
			return "H2";
		case ZoneClimatique.H3:
			return "H3";
	}
};

const readPeriode = (q: Query) => {
	const { annee_construction_isolation } = q;
	if (annee_construction_isolation <= 1974) return "<= 1974";
	if (annee_construction_isolation <= 1977) return "1975 - 1977";
	if (annee_construction_isolation <= 1982) return "1978 - 1982";
	if (annee_construction_isolation <= 1988) return "1983 - 1988";
	if (annee_construction_isolation <= 2000) return "1989 - 2000";
	if (annee_construction_isolation <= 2005) return "2001 - 2005";
	if (annee_construction_isolation <= 2012) return "2006 - 2012";
	else return ">= 2013";
};

const TABLE = {
	Combles: {
		"<= 1974": {
			H1: { "Effet joule": 2.5, Autres: 2.5 },
			H2: { "Effet joule": 2.5, Autres: 2.5 },
			H3: { "Effet joule": 2.5, Autres: 2.5 },
		},
		"1975 - 1977": {
			H1: { "Effet joule": 0.5, Autres: 0.5 },
			H2: { "Effet joule": 0.53, Autres: 0.53 },
			H3: { "Effet joule": 0.56, Autres: 0.56 },
		},
		"1978 - 1982": {
			H1: { "Effet joule": 0.4, Autres: 0.5 },
			H2: { "Effet joule": 0.42, Autres: 0.53 },
			H3: { "Effet joule": 0.44, Autres: 0.56 },
		},
		"1983 - 1988": {
			H1: { "Effet joule": 0.3, Autres: 0.3 },
			H2: { "Effet joule": 0.32, Autres: 0.32 },
			H3: { "Effet joule": 0.33, Autres: 0.33 },
		},
		"1989 - 2000": {
			H1: { "Effet joule": 0.25, Autres: 0.25 },
			H2: { "Effet joule": 0.26, Autres: 0.26 },
			H3: { "Effet joule": 0.3, Autres: 0.3 },
		},
		"2001 - 2005": {
			H1: { "Effet joule": 0.23, Autres: 0.23 },
			H2: { "Effet joule": 0.23, Autres: 0.23 },
			H3: { "Effet joule": 0.3, Autres: 0.3 },
		},
		"2006 - 2012": {
			H1: { "Effet joule": 0.2, Autres: 0.2 },
			H2: { "Effet joule": 0.2, Autres: 0.2 },
			H3: { "Effet joule": 0.25, Autres: 0.25 },
		},
		">= 2013": {
			H1: { "Effet joule": 0.14, Autres: 0.14 },
			H2: { "Effet joule": 0.14, Autres: 0.14 },
			H3: { "Effet joule": 0.14, Autres: 0.14 },
		},
	},
	Terrasse: {
		"<= 1974": {
			H1: { "Effet joule": 2.5, Autres: 2.5 },
			H2: { "Effet joule": 2.5, Autres: 2.5 },
			H3: { "Effet joule": 2.5, Autres: 2.5 },
		},
		"1975 - 1977": {
			H1: { "Effet joule": 0.75, Autres: 0.75 },
			H2: { "Effet joule": 0.79, Autres: 0.79 },
			H3: { "Effet joule": 0.83, Autres: 0.83 },
		},
		"1978 - 1982": {
			H1: { "Effet joule": 0.7, Autres: 0.75 },
			H2: { "Effet joule": 0.74, Autres: 0.79 },
			H3: { "Effet joule": 0.78, Autres: 0.83 },
		},
		"1983 - 1988": {
			H1: { "Effet joule": 0.4, Autres: 0.55 },
			H2: { "Effet joule": 0.42, Autres: 0.58 },
			H3: { "Effet joule": 0.44, Autres: 0.61 },
		},
		"1989 - 2000": {
			H1: { "Effet joule": 0.35, Autres: 0.4 },
			H2: { "Effet joule": 0.37, Autres: 0.42 },
			H3: { "Effet joule": 0.39, Autres: 0.44 },
		},
		"2001 - 2005": {
			H1: { "Effet joule": 0.3, Autres: 0.3 },
			H2: { "Effet joule": 0.3, Autres: 0.3 },
			H3: { "Effet joule": 0.3, Autres: 0.3 },
		},
		"2006 - 2012": {
			H1: { "Effet joule": 0.27, Autres: 0.27 },
			H2: { "Effet joule": 0.27, Autres: 0.27 },
			H3: { "Effet joule": 0.27, Autres: 0.27 },
		},
		">= 2013": {
			H1: { "Effet joule": 0.14, Autres: 0.14 },
			H2: { "Effet joule": 0.14, Autres: 0.14 },
			H3: { "Effet joule": 0.14, Autres: 0.14 },
		},
	},
};

export default uph;
