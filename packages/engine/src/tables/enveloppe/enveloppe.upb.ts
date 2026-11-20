import { defineTable } from "../table.js";
import { ZoneClimatique } from "@open-dpe-logement/schemas/common";

const upb = defineTable({
	titre: "Coefficient de transmission thermique du plancher bas",
	reference: {
		texte: "Méthode 3CL-DPE 2021",
		section: "3.2.2.1 Schéma du calcul de Upb",
	},
	get: (q: Query): number =>
		q.effet_joule
			? TABLE[readPeriode(q)][readZoneClimatique(q)]["Effet joule"]
			: TABLE[readPeriode(q)][readZoneClimatique(q)]["Autres"],
});

type Query = {
	zone_climatique: ZoneClimatique;
	effet_joule: boolean;
	annee_construction_isolation: number;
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
	"<= 1974": {
		H1: { "Effet joule": 2, Autres: 2 },
		H2: { "Effet joule": 2, Autres: 2 },
		H3: { "Effet joule": 2, Autres: 2 },
	},
	"1975 - 1977": {
		H1: { "Effet joule": 0.9, Autres: 0.9 },
		H2: { "Effet joule": 0.95, Autres: 0.95 },
		H3: { "Effet joule": 1, Autres: 1 },
	},
	"1978 - 1982": {
		H1: { "Effet joule": 0.8, Autres: 0.9 },
		H2: { "Effet joule": 0.84, Autres: 0.95 },
		H3: { "Effet joule": 0.89, Autres: 1 },
	},
	"1983 - 1988": {
		H1: { "Effet joule": 0.55, Autres: 0.8 },
		H2: { "Effet joule": 0.58, Autres: 0.74 },
		H3: { "Effet joule": 0.78, Autres: 0.89 },
	},
	"1989 - 2000": {
		H1: { "Effet joule": 0.55, Autres: 0.5 },
		H2: { "Effet joule": 0.58, Autres: 0.63 },
		H3: { "Effet joule": 0.5, Autres: 0.56 },
	},
	"2001 - 2005": {
		H1: { "Effet joule": 0.3, Autres: 0.3 },
		H2: { "Effet joule": 0.3, Autres: 0.3 },
		H3: { "Effet joule": 0.47, Autres: 0.47 },
	},
	"2006 - 2012": {
		H1: { "Effet joule": 0.27, Autres: 0.27 },
		H2: { "Effet joule": 0.27, Autres: 0.27 },
		H3: { "Effet joule": 0.4, Autres: 0.4 },
	},
	">= 2013": {
		H1: { "Effet joule": 0.23, Autres: 0.23 },
		H2: { "Effet joule": 0.23, Autres: 0.23 },
		H3: { "Effet joule": 0.25, Autres: 0.25 },
	},
};

export default upb;
