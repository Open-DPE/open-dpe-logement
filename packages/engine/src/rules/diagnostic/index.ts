import * as s from "@open-dpe-logement/schemas";
import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import { mergePerformances } from "../../mecanisms/index.js";

import { Etiquette, Methode } from "@open-dpe-logement/schemas/diagnostic";
import { ZoneClimatique } from "@open-dpe-logement/schemas/common";
import { type Totalise, type Performance } from "../../types.js";

const diagnostic = defineRule({
	titre: "Données du diagnostic calculées",
	evaluate: ({
		get,
	}: Context): {
		cef: Performance;
		cef_m2: number;
		cep: Performance;
		cep_m2: number;
		eges: Performance;
		eges_m2: number;
		etiquette_energie: Etiquette;
		etiquette_climat: Etiquette;
		methode: Methode;
		rp: number;
		sh: number;
		hsp: number;
	} => ({
		cef: get("diagnostic . cef"),
		cef_m2: get("diagnostic . cef . m²"),
		cep: get("diagnostic . cep"),
		cep_m2: get("diagnostic . cep . m²"),
		eges: get("diagnostic . eges"),
		eges_m2: get("diagnostic . eges . m²"),
		etiquette_energie: get("diagnostic . etiquette energie"),
		etiquette_climat: get("diagnostic . etiquette climat"),
		methode: get("diagnostic . methode"),
		rp: get("diagnostic . rp"),
		sh: get("diagnostic . sh"),
		hsp: get("diagnostic . hsp"),
	}),
});

const cef = defineRule({
	titre: "Consommations d'énergie finale",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§1"] },
	evaluate: ({ get }: Context): Performance =>
		mergePerformances(
			get("chauffage . cef"),
			get("ecs . cef"),
			get("refroidissement . cef"),
			get("eclairage . cef"),
			get("ventilation . cef"),
		),
});

const cef_m2 = defineRule({
	titre: "Consommations d'énergie finale par m²",
	unite: "kWh/m²/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Annexe 5"] },
	evaluate: ({ get }: Context): number => {
		const cef = get("diagnostic . cef").total;
		const sh = get("diagnostic . sh");
		return cef / sh;
	},
});

const cep = defineRule({
	titre: "Consommations d'énergie primaire",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§1"] },
	evaluate: ({ get }: Context): Performance =>
		mergePerformances(
			get("chauffage . cep"),
			get("ecs . cep"),
			get("refroidissement . cep"),
			get("eclairage . cep"),
			get("ventilation . cep"),
		),
});

const cep_m2 = defineRule({
	titre: "Consommations d'énergie primaire par m²",
	unite: "kWh/m²/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Annexe 5"] },
	evaluate: ({ get }: Context): number => {
		const cep = get("diagnostic . cep").total;
		const sh = get("diagnostic . sh");
		return cep / sh;
	},
});

const eges = defineRule({
	titre: "Émissions de gaz à effet de serre",
	unite: "kgCO2e/an",
	source: { texte: "3CL-DPE 2021", sections: ["§1"] },
	evaluate: ({ get }: Context): Performance =>
		mergePerformances(
			get("chauffage . eges"),
			get("ecs . eges"),
			get("refroidissement . eges"),
			get("eclairage . eges"),
			get("ventilation . eges"),
		),
});

const eges_m2 = defineRule({
	titre: "Émissions de gaz à effet de serre par m²",
	unite: "kgCO2e/m²/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Annexe 5"] },
	evaluate: ({ get }: Context): number => {
		const eges = get("diagnostic . eges").total;
		const sh = get("diagnostic . sh");
		return eges / sh;
	},
});

const etiquette_energie = defineRule({
	titre: "Étiquette énergie",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Annexe 5"] },
	evaluate: ({ get, situation }: Context): Etiquette => {
		const { altitude } = situation.batiment;
		const zone_climatique = get("climat . zone climatique");
		const cep = get("diagnostic . cep . m²");
		const eges = get("diagnostic . eges . m²");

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
	evaluate: ({ get, situation }: Context): Etiquette => {
		const { altitude } = situation.batiment;
		const zone_climatique = get("climat . zone climatique");
		const eges = get("diagnostic . eges . m²");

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
	evaluate: ({ situation }: Context): Methode => {
		switch (situation.batiment.type) {
			case s.batiment.TypeBatiment.maison:
				return Methode.maison;
			case s.batiment.TypeBatiment.immeuble:
				return situation.logement ? Methode.appartement : Methode.immeuble;
		}
	},
});

const rp = defineRule({
	titre: "Ratio de proratisation",
	evaluate: ({ situation }: Context): number => {
		const { batiment, logement } = situation;
		return logement
			? logement.surface_habitable / batiment.surface_habitable
			: 1;
	},
});

const sh = defineRule({
	titre: "Surface habitable de référence",
	unite: "m²",
	evaluate: ({ situation }: Context): number =>
		situation.logement
			? situation.logement.surface_habitable
			: situation.batiment.surface_habitable,
});

const hsp = defineRule({
	titre: "Hauteur sous plafond de référence",
	unite: "m",
	evaluate: ({ situation }: Context): number =>
		situation.logement
			? situation.logement.hauteur_sous_plafond
			: situation.batiment.hauteur_sous_plafond,
});

export default {
	diagnostic: diagnostic,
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
