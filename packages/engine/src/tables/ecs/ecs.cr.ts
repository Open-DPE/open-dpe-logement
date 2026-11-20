import { generateur } from "@open-dpe-logement/schemas";
import { defineTable } from "../table.js";

const cr = defineTable({
	titre: "Coefficient de perte des ballons de stockage électrique",
	reference: {
		texte: "Méthode 3CL-DPE 2021",
		section: "11.6.2 Pertes des ballons électriques",
	},
	get: (q: Query): number =>
		q.ballon_vertical
			? TABLE["Chauffe-eau vertical"][readLabel(q)][readVolume(q)]
			: TABLE["Chauffe-eau horizontal"][readVolume(q)],
});

type Query = {
	ballon_vertical: boolean;
	label: generateur.LabelEcs | false;
	volume: number;
};

const readVolume = (q: Query) => {
	if (q.volume <= 100) return "Volume ≤ 100";
	if (q.volume <= 200) return "100 < Volume ≤ 200";
	if (q.volume <= 300) return "200 < Volume ≤ 300";
	return "Volume > 300";
};

const readLabel = (q: Query) => {
	switch (q.label) {
		case generateur.Label.ne_performance_b:
			return "Catégorie B ou 2 étoiles";
		case generateur.Label.ne_performance_c:
			return "Catégorie C ou 3 étoiles";
		default:
			return "Autres ou inconnue";
	}
};

const TABLE = {
	"Chauffe-eau horizontal": {
		"Volume ≤ 100": 0.39,
		"100 < Volume ≤ 200": 0.33,
		"200 < Volume ≤ 300": 0.3,
		"Volume > 300": 0.3,
	},
	"Chauffe-eau vertical": {
		"Catégorie B ou 2 étoiles": {
			"Volume ≤ 100": 0.27,
			"100 < Volume ≤ 200": 0.22,
			"200 < Volume ≤ 300": 0.2,
			"Volume > 300": 0.18,
		},
		"Catégorie C ou 3 étoiles": {
			"Volume ≤ 100": 0.25,
			"100 < Volume ≤ 200": 0.2,
			"200 < Volume ≤ 300": 0.18,
			"Volume > 300": 0.16,
		},
		"Autres ou inconnue": {
			"Volume ≤ 100": 0.32,
			"100 < Volume ≤ 200": 0.23,
			"200 < Volume ≤ 300": 0.22,
			"Volume > 300": 0.22,
		},
	},
};

export default cr;
