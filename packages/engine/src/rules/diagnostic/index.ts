import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import { mergePerformances } from "../../mecanisms/index.js";
import type { Performance } from "../../types.js";

import { Etiquette, Methode } from "@open-dpe-logement/schemas/diagnostic";
import { ZoneClimatique } from "@open-dpe-logement/schemas/common";
import { TypeBatiment } from "@open-dpe-logement/schemas/batiment";

const cef = defineRule({
	titre: "Consommations d'énergie finale",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§1"] },
	formule: ({ evalue }: Context): Performance =>
		mergePerformances(
			evalue("chauffage . cef"),
			evalue("ecs . cef"),
			evalue("refroidissement . cef"),
			evalue("eclairage . cef"),
			evalue("ventilation . cef"),
		),
});

const cef_m2 = defineRule({
	titre: "Consommations d'énergie finale par m²",
	unite: "kWh/m²/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Annexe 5"] },
	formule: ({ evalue }: Context): number => {
		const cef = evalue("diagnostic . cef").total;
		const sh = evalue("diagnostic . sh");
		return cef / sh;
	},
});

const cep = defineRule({
	titre: "Consommations d'énergie primaire",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§1"] },
	formule: ({ evalue }: Context): Performance =>
		mergePerformances(
			evalue("chauffage . cep"),
			evalue("ecs . cep"),
			evalue("refroidissement . cep"),
			evalue("eclairage . cep"),
			evalue("ventilation . cep"),
		),
});

const cep_m2 = defineRule({
	titre: "Consommations d'énergie primaire par m²",
	unite: "kWh/m²/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Annexe 5"] },
	formule: ({ evalue }: Context): number => {
		const cep = evalue("diagnostic . cep").total;
		const sh = evalue("diagnostic . sh");
		return cep / sh;
	},
});

const eges = defineRule({
	titre: "Émissions de gaz à effet de serre",
	unite: "kgCO2e/an",
	source: { texte: "3CL-DPE 2021", sections: ["§1"] },
	formule: ({ evalue }: Context): Performance =>
		mergePerformances(
			evalue("chauffage . eges"),
			evalue("ecs . eges"),
			evalue("refroidissement . eges"),
			evalue("eclairage . eges"),
			evalue("ventilation . eges"),
		),
});

const eges_m2 = defineRule({
	titre: "Émissions de gaz à effet de serre par m²",
	unite: "kgCO2e/m²/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Annexe 5"] },
	formule: ({ evalue }: Context): number => {
		const eges = evalue("diagnostic . eges").total;
		const sh = evalue("diagnostic . sh");
		return eges / sh;
	},
});

const etiquette_energie = defineRule({
	titre: "Étiquette énergie",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Annexe 5"] },
	formule: ({ evalue, situation }: Context): Etiquette => {
		const { altitude } = situation.batiment;
		const zone_climatique = evalue("climat . zone climatique");
		const cep = evalue("diagnostic . cep . m²");
		const eges = evalue("diagnostic . eges . m²");

		switch (true) {
			case cep < 70 && eges < 6:
				return Etiquette.A;
			case cep >= 70 && cep < 110 && eges < 11:
				return Etiquette.B;
			case eges >= 6 && eges < 11 && cep < 110:
				return Etiquette.B;
			case cep >= 110 && cep < 180 && eges < 30:
				return Etiquette.C;
			case eges >= 11 && eges < 30 && cep < 180:
				return Etiquette.C;
			case cep >= 180 && cep < 250 && eges < 50:
				return Etiquette.D;
			case eges >= 30 && eges < 50 && cep < 250:
				return Etiquette.D;
		}

		// Biens situés en zone climatique H1b, H1c et H2d et à une altitude supérieure à 800m
		if (
			altitude > 800 &&
			(zone_climatique === ZoneClimatique.H1b ||
				zone_climatique === ZoneClimatique.H1c ||
				zone_climatique === ZoneClimatique.H2d)
		) {
			switch (true) {
				case cep >= 250 && cep < 390 && eges < 80:
					return Etiquette.E;
				case eges >= 50 && eges < 80 && cep < 390:
					return Etiquette.E;
				case cep >= 390 && cep < 500 && eges < 110:
					return Etiquette.F;
				case eges >= 80 && eges < 110 && cep < 500:
					return Etiquette.F;
				default:
					return Etiquette.G;
			}
		}
		// Autres cas
		switch (true) {
			case cep >= 250 && cep < 330 && eges < 70:
				return Etiquette.E;
			case eges >= 50 && eges < 70 && cep < 330:
				return Etiquette.E;
			case cep >= 330 && cep < 420 && eges < 100:
				return Etiquette.F;
			case eges >= 70 && eges < 100 && cep < 420:
				return Etiquette.F;
			default:
				return Etiquette.G;
		}
	},
});

const etiquette_climat = defineRule({
	titre: "Étiquette climat",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Annexe 5"] },
	formule: ({ evalue, situation }: Context): Etiquette => {
		const { altitude } = situation.batiment;
		const zone_climatique = evalue("climat . zone climatique");
		const eges = evalue("diagnostic . eges . m²");

		if (eges < 6) return Etiquette.A;
		if (eges < 11) return Etiquette.B;
		if (eges < 30) return Etiquette.C;
		if (eges < 50) return Etiquette.D;

		// Biens situés en zone climatique H1b, H1c et H2d et à une altitude supérieure à 800m
		if (
			altitude > 800 &&
			(zone_climatique === ZoneClimatique.H1b ||
				zone_climatique === ZoneClimatique.H1c ||
				zone_climatique === ZoneClimatique.H2d)
		) {
			if (eges < 80) return Etiquette.E;
			if (eges < 110) return Etiquette.F;
			return Etiquette.G;
		}
		// Autres cas
		if (eges < 70) return Etiquette.E;
		if (eges < 100) return Etiquette.F;
		return Etiquette.G;
	},
});

const methode = defineRule({
	titre: "Méthode de calcul",
	formule: ({ situation }: Context): Methode => {
		switch (situation.batiment.type) {
			case TypeBatiment.maison:
				return Methode.maison;
			case TypeBatiment.immeuble:
				return situation.logement ? Methode.appartement : Methode.immeuble;
		}
	},
});

const rp = defineRule({
	titre: "Ratio de proratisation",
	formule: ({ situation }: Context): number => {
		const { batiment, logement } = situation;
		return logement
			? logement.surface_habitable / batiment.surface_habitable
			: 1;
	},
});

const sh = defineRule({
	titre: "Surface habitable de référence",
	unite: "m²",
	formule: ({ situation }: Context): number =>
		situation.logement
			? situation.logement.surface_habitable
			: situation.batiment.surface_habitable,
});

const hsp = defineRule({
	titre: "Hauteur sous plafond de référence",
	unite: "m",
	formule: ({ situation }: Context): number =>
		situation.logement
			? situation.logement.hauteur_sous_plafond
			: situation.batiment.hauteur_sous_plafond,
});

export default {
	"diagnostic . cef": cef,
	"diagnostic . cef . m²": cef_m2,
	"diagnostic . cep": cep,
	"diagnostic . cep . m²": cep_m2,
	"diagnostic . eges": eges,
	"diagnostic . eges . m²": eges_m2,
	"diagnostic . etiquette energie": etiquette_energie,
	"diagnostic . etiquette climat": etiquette_climat,
	"diagnostic . methode": methode,
	"diagnostic . rp": rp,
	"diagnostic . sh": sh,
	"diagnostic . hsp": hsp,
};
