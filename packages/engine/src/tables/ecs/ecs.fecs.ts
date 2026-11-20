import { batiment, ecs } from "@open-dpe-logement/schemas";
import { defineTable } from "../table.js";
import { ZoneClimatique } from "@open-dpe-logement/schemas/common";

const fecs = defineTable({
	titre: "Facteurs de couverture solaire",
	reference: {
		texte: "Méthode 3CL-DPE 2021",
		section: "18.4 Facteur de couverture solaire",
	},
	get: (q: {
		zone_climatique: ZoneClimatique;
		type_batiment: batiment.TypeBatiment;
		anciennete: number;
		usage: ecs.installation.UsageSolaire;
	}): number => {
		switch (q.type_batiment) {
			case batiment.TypeBatiment.maison:
				switch (q.usage) {
					case ecs.installation.UsageSolaire.ecs:
						return q.anciennete <= 5
							? TABLE["Maison"]["ECS solaire seule ≤ 5 ans"][q.zone_climatique]
							: TABLE["Maison"]["ECS solaire seule > 5 ans"][q.zone_climatique];
					case ecs.installation.UsageSolaire.chauffage_ecs:
						return TABLE["Maison"]["Chauffage + ECS solaire"][
							q.zone_climatique
						];
				}
			case batiment.TypeBatiment.immeuble:
				return q.anciennete <= 5
					? TABLE["Immeuble collectif"]["ECS solaire seule ≤ 5 ans"][
							q.zone_climatique
						]
					: TABLE["Immeuble collectif"]["ECS solaire seule > 5 ans"][
							q.zone_climatique
						];
		}
	},
});

const TABLE = {
	Maison: {
		"ECS solaire seule > 5 ans": {
			H1a: 0.49,
			H1b: 0.5,
			H1c: 0.53,
			H2a: 0.51,
			H2b: 0.54,
			H2c: 0.58,
			H2d: 0.61,
			H3: 0.64,
		},
		"ECS solaire seule ≤ 5 ans": {
			H1a: 0.63,
			H1b: 0.64,
			H1c: 0.68,
			H2a: 0.66,
			H2b: 0.69,
			H2c: 0.74,
			H2d: 0.77,
			H3: 0.8,
		},
		"Chauffage + ECS solaire": {
			H1a: 0.87,
			H1b: 0.88,
			H1c: 0.9,
			H2a: 0.9,
			H2b: 0.91,
			H2c: 0.95,
			H2d: 0.96,
			H3: 0.98,
		},
	},
	"Immeuble collectif": {
		"ECS solaire seule > 5 ans": {
			H1a: 0.26,
			H1b: 0.27,
			H1c: 0.31,
			H2a: 0.28,
			H2b: 0.32,
			H2c: 0.35,
			H2d: 0.38,
			H3: 0.4,
		},
		"ECS solaire seule ≤ 5 ans": {
			H1a: 0.38,
			H1b: 0.4,
			H1c: 0.45,
			H2a: 0.41,
			H2b: 0.46,
			H2c: 0.5,
			H2d: 0.56,
			H3: 0.58,
		},
	},
};

export default fecs;
