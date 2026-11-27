import { TypeBatiment } from "@open-dpe-logement/schemas/batiment";
import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import { mergePerformances } from "../../mecanisms/index.js";
import type { Performance } from "../../types.js";

const cef = defineRule({
	titre: "Consommations d'énergie finale",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	formule: ({ evalue, situation }: Context): Performance =>
		mergePerformances(
			...situation.ventilation.installations.map((item) =>
				evalue("ventilation . installation . cef", item),
			),
		),
});

const cep = defineRule({
	titre: "Consommations d'énergie primaire",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	formule: ({ evalue, situation }: Context): Performance =>
		mergePerformances(
			...situation.ventilation.installations.map((item) =>
				evalue("ventilation . installation . cep", item),
			),
		),
});

const eges = defineRule({
	titre: "Émissions de gaz à effet de serre",
	unite: "kgCO2e/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	formule: ({ evalue, situation }: Context): Performance =>
		mergePerformances(
			...situation.ventilation.installations.map((item) =>
				evalue("ventilation . installation . eges", item),
			),
		),
});

const caux = defineRule({
	titre: "Consommation des auxiliaires de ventilation",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§5"] },
	formule: ({ evalue, situation }: Context): number =>
		situation.ventilation.installations.reduce(
			(acc, i) => acc + evalue("ventilation . installation . caux", i),
			0,
		),
});

const dr = defineRule({
	titre: "Déperditions thermiques par renouvellement d'air",
	unite: "W/K",
	source: { texte: "3CL-DPE 2021", sections: ["§4"] },
	formule: ({ evalue }: Context): number =>
		evalue("ventilation . hperm") + evalue("ventilation . hvent"),
});

const hvent = defineRule({
	titre: "Déperditions thermiques dues aux systèmes de ventilation",
	unite: "W/K",
	source: { texte: "3CL-DPE 2021", sections: ["§4"] },
	formule: ({ evalue }: Context): number => {
		const sh = evalue("diagnostic . sh");
		const qvarep_conv = evalue("ventilation . qvarep conv");
		return 0.34 * sh * qvarep_conv;
	},
});

const hperm = defineRule({
	titre: "Déperditions thermiques par renouvellement d'air due au vent",
	unite: "W/K",
	source: { texte: "3CL-DPE 2021", sections: ["§4"] },
	formule: ({ evalue }: Context): number => {
		const qvinf = evalue("ventilation . qvinf");
		return 0.34 * qvinf;
	},
});

const qvinf = defineRule({
	titre: "Débit d'air dû aux infiltrations liées au vent",
	unite: "m³/h",
	source: { texte: "3CL-DPE 2021", sections: ["§4"] },
	formule: ({ evalue, situation }: Context): number => {
		const sh = evalue("diagnostic . sh");
		const hsp = evalue("diagnostic . hsp");
		const qvarep_conv = evalue("ventilation . qvarep conv");
		const qvasouf_conv = evalue("ventilation . qvasouf conv");
		const n50 = evalue("ventilation . n50");
		const { exposition_multiple } = situation.enveloppe;
		const e = exposition_multiple ? 0.07 : 0.02;
		const f = exposition_multiple ? 15 : 20;
		return (
			(hsp * sh * n50 * e) /
			(1 + (f / e) * ((qvasouf_conv - qvarep_conv) / (hsp * n50)) ** 2)
		);
	},
});

const n50 = defineRule({
	titre: "Renouvellement d'air sous 50 Pascals",
	unite: "h⁻¹",
	source: { texte: "3CL-DPE 2021", sections: ["§4"] },
	formule: ({ evalue }: Context): number => {
		const sh = evalue("diagnostic . sh");
		const hsp = evalue("diagnostic . hsp");
		const q4pa = evalue("ventilation . q4pa");
		return hsp && sh ? q4pa / ((4 / 50) ** (2 / 3) * hsp * sh) : 0;
	},
});

const q4pa = defineRule({
	titre: "Perméabilité de la zone sous 4Pa",
	unite: "m³/h",
	source: { texte: "3CL-DPE 2021", sections: ["§4"] },
	formule: ({ evalue }: Context): number => {
		const sh = evalue("diagnostic . sh");
		const q4pa_env = evalue("ventilation . q4pa env");
		const smea_conv = evalue("ventilation . smea conv");
		return 0.45 * smea_conv * sh + q4pa_env;
	},
});

const q4pa_env = defineRule({
	titre: "Perméabilité de l'enveloppe",
	unite: "m³/h",
	source: { texte: "3CL-DPE 2021", sections: ["§4"] },
	formule: ({ evalue }: Context): number => {
		const { total, plancher_bas } = evalue("enveloppe . sdep");
		const sdep = total - plancher_bas;
		const q4pa_conv = evalue("ventilation . q4pa conv");
		return q4pa_conv * sdep;
	},
});

const q4pa_conv = defineRule({
	titre: "Débit d'air conventionnel à 4 Pa",
	unite: "m³/(h.m²)",
	source: { texte: "3CL-DPE 2021", sections: ["§4"] },
	formule: ({ evalue, situation }: Context): number => {
		const { type: type_batiment, annee_construction } = situation.batiment;
		if (situation.enveloppe.q4pa_conv) return situation.enveloppe.q4pa_conv;

		const sdep = evalue("enveloppe . sdep");
		const sdep_isolee = evalue("enveloppe . sdep . isolee");
		const presence_joints = evalue("ventilation . presence joints");

		const isolation_murs_plafonds =
			sdep_isolee.mur > sdep.mur / 2 ||
			sdep_isolee.plancher_haut > sdep.plancher_haut / 2;

		switch (type_batiment) {
			case TypeBatiment.maison: {
				switch (true) {
					case annee_construction < 1948:
						if (isolation_murs_plafonds) return 2;
						if (presence_joints) return 2.5;
						return 3.3;
					case annee_construction <= 1974:
						return isolation_murs_plafonds ? 1.9 : 2.2;
					case annee_construction <= 2005:
						return 1.9;
					case annee_construction <= 2012:
						return 1.3;
					default:
						return 0.6;
				}
			}
			case TypeBatiment.immeuble: {
				switch (true) {
					case annee_construction < 1948:
						if (isolation_murs_plafonds) return 2;
						if (presence_joints) return 2.5;
						return 4.6;
					case annee_construction <= 1974:
						return isolation_murs_plafonds ? 1.9 : 2;
					case annee_construction <= 2012:
						return 1.5;
					default:
						return 1;
				}
			}
		}
	},
});

const smea_conv = defineRule({
	titre: "Somme moyenne des modules d'entrée d'air sous 20 Pa",
	unite: "m³/(h.m²)",
	source: { texte: "3CL-DPE 2021", sections: ["§4"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/56" },
	],
	formule: ({ evalue, situation }: Context): number =>
		situation.ventilation.installations
			.map((item) => ({
				val: evalue("ventilation . installation . smea conv", item),
				rdim: evalue("ventilation . installation . rdim", item),
			}))
			.reduce((acc, { val, rdim }) => acc + val * rdim, 0),
});

const qvarep_conv = defineRule({
	titre: "Débit volumique moyen conventionnel à reprendre",
	unite: "m³/(h.m²)",
	source: { texte: "3CL-DPE 2021", sections: ["§4"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/56" },
	],
	formule: ({ evalue, situation }: Context): number =>
		situation.ventilation.installations
			.map((item) => ({
				val: evalue("ventilation . installation . qvarep conv", item),
				rdim: evalue("ventilation . installation . rdim", item),
			}))
			.reduce((acc, { val, rdim }) => acc + val * rdim, 0),
});

const qvasouf_conv = defineRule({
	titre: "Débit volumique moyen conventionnel à souffler",
	unite: "m³/(h.m²)",
	source: { texte: "3CL-DPE 2021", sections: ["§4"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/56" },
	],
	formule: ({ evalue, situation }: Context): number =>
		situation.ventilation.installations
			.map((item) => ({
				val: evalue("ventilation . installation . qvasouf conv", item),
				rdim: evalue("ventilation . installation . rdim", item),
			}))
			.reduce((acc, { val, rdim }) => acc + val * rdim, 0),
});

const presence_joints = defineRule({
	titre: "Présence majoritaire de joints au niveau des menuiseries",
	source: { texte: "3CL-DPE 2021", sections: ["§4"] },
	formule: ({ situation }: Context): boolean => {
		const surface =
			situation.enveloppe.baies.reduce(
				(acc, { position }) => acc + position.surface,
				0,
			) +
			situation.enveloppe.portes.reduce(
				(acc, { position }) => acc + position.surface,
				0,
			);
		const surfaceAvecJoint =
			situation.enveloppe.baies
				.filter((item) => "menuiserie" in item && item.menuiserie.joint)
				.reduce((acc, { position }) => acc + position.surface, 0) +
			situation.enveloppe.portes
				.filter((item) => item.menuiserie.joint)
				.reduce((acc, { position }) => acc + position.surface, 0);

		return surface ? surfaceAvecJoint > surface / 2 : false;
	},
});

const surface = defineRule({
	titre: "Surface totale des installations de ventilation",
	unite: "m²",
	source: { texte: "3CL-DPE 2021", sections: ["§17.2.1.2"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/56" },
	],
	formule: ({ situation }: Context): number =>
		situation.ventilation.installations.reduce(
			(acc, { surface }) => acc + surface,
			0,
		),
});

export default {
	"ventilation . cef": cef,
	"ventilation . cep": cep,
	"ventilation . eges": eges,
	"ventilation . caux": caux,
	"ventilation . dr": dr,
	"ventilation . hvent": hvent,
	"ventilation . hperm": hperm,
	"ventilation . qvinf": qvinf,
	"ventilation . n50": n50,
	"ventilation . q4pa": q4pa,
	"ventilation . q4pa conv": q4pa_conv,
	"ventilation . q4pa env": q4pa_env,
	"ventilation . smea conv": smea_conv,
	"ventilation . qvarep conv": qvarep_conv,
	"ventilation . qvasouf conv": qvasouf_conv,
	"ventilation . presence joints": presence_joints,
	"ventilation . surface": surface,
};
