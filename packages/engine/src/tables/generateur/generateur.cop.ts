import { generateur } from "@open-dpe-logement/schemas";
import { defineTable } from "../table.js";
import { ZoneClimatique } from "@open-dpe-logement/schemas/common";

const cop = defineTable({
	titre: "Coefficient de performance (COP)",
	reference: {
		texte: "Méthode 3CL-DPE 2021",
		section: "14.2 Chauffe-eau thermodynamique à accumulation",
	},
	get: (q: Query): number =>
		TABLE[readZoneClimatique(q)][readType(q)][readAnneeInstallation(q)],
});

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

const readType = (q: Query) => {
	switch (q.type_pac) {
		case generateur.TypeGenerateur.cet_air_ambiant:
		case generateur.TypeGenerateur.cet_air_exterieur:
			return "CET sur air extérieur ou ambiant";
		case generateur.TypeGenerateur.cet_air_extrait:
			return "CET sur air extrait";
		default:
			return "PAC double service";
	}
};

const readAnneeInstallation = (q: Query) => {
	if (q.annee_installation < 2010) return "Avant 2010";
	if (q.annee_installation <= 2014) return "2010-2014";
	return "A partir de 2015";
};

type Query = {
	zone_climatique: ZoneClimatique;
	type_pac:
		| generateur.PacGeothermique["type"]
		| generateur.ChauffeEauThermodynamique["type"];
	annee_installation: number;
};

const TABLE = {
	"Zone H1 et H2": {
		"CET sur air extérieur ou ambiant": {
			"Avant 2010": 2,
			"2010-2014": 2.2,
			"A partir de 2015": 2.5,
		},
		"CET sur air extrait": {
			"Avant 2010": 2.3,
			"2010-2014": 2.5,
			"A partir de 2015": 2.8,
		},
		"PAC double service": {
			"Avant 2010": 2,
			"2010-2014": 2.1,
			"A partir de 2015": 2.3,
		},
	},
	"Zone H3": {
		"CET sur air extérieur ou ambiant": {
			"Avant 2010": 2.3,
			"2010-2014": 2.5,
			"A partir de 2015": 2.8,
		},
		"CET sur air extrait": {
			"Avant 2010": 2.3,
			"2010-2014": 2.5,
			"A partir de 2015": 2.9,
		},
		"PAC double service": {
			"Avant 2010": 2.3,
			"2010-2014": 2.4,
			"A partir de 2015": 2.6,
		},
	},
};

export default cop;
