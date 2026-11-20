import * as s from "@open-dpe-logement/schemas";
import { defineTable } from "../table.js";

const t = defineTable({
	titre: "Coefficient de transparence",
	reference: {
		texte: "Méthode 3CL-DPE 2021",
		section: "6.3 Traitement des espaces tampons solarisés",
	},
	get: (q: Query): number => TABLE[readMenuiserie(q)][readVitrage(q)],
});

type Query = {
	materiau: s.enveloppe.paroi.MateriauMenuiserie;
	type_vitrage: Exclude<
		s.enveloppe.paroi.TypeVitrage,
		| typeof s.enveloppe.paroi.TypeVitrage.brique_verre
		| typeof s.enveloppe.paroi.TypeVitrage.polycarbonate
	>;
	rupteur_pont_thermique: boolean;
};

const readMenuiserie = (q: Query) => {
	switch (q.materiau) {
		case s.enveloppe.paroi.MateriauMenuiserie.bois:
		case s.enveloppe.paroi.MateriauMenuiserie.bois_metal:
			return "Bois / Bois métal";
		case s.enveloppe.paroi.MateriauMenuiserie.pvc:
			return "PVC";
		case s.enveloppe.paroi.MateriauMenuiserie.metal:
			return q.rupteur_pont_thermique
				? "Métal avec rupture de pont thermique"
				: "Métal";
	}
};

const readVitrage = (q: Query) => {
	switch (q.type_vitrage) {
		case s.enveloppe.paroi.TypeVitrage.simple_vitrage:
			return "Simple vitrage";
		case s.enveloppe.paroi.TypeVitrage.double_vitrage:
			return "Double vitrage";
		case s.enveloppe.paroi.TypeVitrage.double_vitrage_fe:
			return "Double vitrage peu émissif";
		case s.enveloppe.paroi.TypeVitrage.triple_vitrage:
			return "Triple vitrage";
		case s.enveloppe.paroi.TypeVitrage.triple_vitrage_fe:
			return "Triple vitrage peu émissif";
	}
};

const TABLE = {
	"Bois / Bois métal": {
		"Simple vitrage": 0.62,
		"Double vitrage": 0.55,
		"Double vitrage peu émissif": 0.48,
		"Triple vitrage": 0.49,
		"Triple vitrage peu émissif": 0.44,
	},
	PVC: {
		"Simple vitrage": 0.5,
		"Double vitrage": 0.45,
		"Double vitrage peu émissif": 0.39,
		"Triple vitrage": 0.4,
		"Triple vitrage peu émissif": 0.36,
	},
	"Métal avec rupture de pont thermique": {
		"Simple vitrage": 0.63,
		"Double vitrage": 0.56,
		"Double vitrage peu émissif": 0.48,
		"Triple vitrage": 0.5,
		"Triple vitrage peu émissif": 0.45,
	},
	Métal: {
		"Simple vitrage": 0.64,
		"Double vitrage": 0.58,
		"Double vitrage peu émissif": 0.5,
		"Triple vitrage": 0.52,
		"Triple vitrage peu émissif": 0.47,
	},
};

export default t;
