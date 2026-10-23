import type { Context, Rule } from "../core.js";
import { ValeurForfaitaireError } from "../errors.js";
import { common, enveloppe, Mois, type ParMois } from "./common.js";

import {
	sommeDeChaqueMois,
	valeurForfaitaireParMois,
} from "../mecanisms/index.js";

function zone_climatique(ctx: Context): common.ZoneClimatique {
	const code_insee = ctx.situation.batiment.adresse.code_insee;
	const code_departement = code_insee.slice(0, 2);
	switch (code_departement) {
		case "02":
		case "14":
		case "27":
		case "28":
		case "59":
		case "60":
		case "61":
		case "62":
		case "75":
		case "76":
		case "77":
		case "78":
		case "80":
		case "91":
		case "92":
		case "93":
		case "94":
		case "95":
			return common.ZoneClimatique.enum.H1a;
		case "08":
		case "10":
		case "45":
		case "51":
		case "52":
		case "54":
		case "55":
		case "57":
		case "58":
		case "67":
		case "68":
		case "70":
		case "88":
		case "89":
		case "90":
			return common.ZoneClimatique.enum.H1b;
		case "01":
		case "03":
		case "05":
		case "15":
		case "19":
		case "21":
		case "23":
		case "25":
		case "38":
		case "39":
		case "42":
		case "43":
		case "63":
		case "69":
		case "71":
		case "73":
		case "74":
		case "87":
			return common.ZoneClimatique.enum.H1c;
		case "22":
		case "29":
		case "35":
		case "50":
		case "56":
			return common.ZoneClimatique.enum.H2a;
		case "16":
		case "17":
		case "18":
		case "36":
		case "37":
		case "41":
		case "44":
		case "49":
		case "53":
		case "72":
		case "79":
		case "85":
		case "86":
			return common.ZoneClimatique.enum.H2b;
		case "09":
		case "12":
		case "24":
		case "31":
		case "32":
		case "33":
		case "40":
		case "46":
		case "47":
		case "64":
		case "65":
		case "81":
		case "82":
			return common.ZoneClimatique.enum.H2c;
		case "04":
		case "07":
		case "26":
		case "48":
		case "84":
			return common.ZoneClimatique.enum.H2d;
		case "06":
		case "11":
		case "13":
		case "2A":
		case "2B":
		case "30":
		case "34":
		case "66":
		case "83":
			return common.ZoneClimatique.enum.H3;
		default:
			throw new ValeurForfaitaireError({ code_departement });
	}
}

function est_H1(ctx: Context): boolean {
	switch (ctx.get("climat . zone climatique")) {
		case common.ZoneClimatique.enum.H1a:
		case common.ZoneClimatique.enum.H1b:
		case common.ZoneClimatique.enum.H1c:
			return true;
		default:
			return false;
	}
}

function est_H2(ctx: Context): boolean {
	switch (ctx.get("climat . zone climatique")) {
		case common.ZoneClimatique.enum.H2a:
		case common.ZoneClimatique.enum.H2b:
		case common.ZoneClimatique.enum.H2c:
		case common.ZoneClimatique.enum.H2d:
			return true;
		default:
			return false;
	}
}

function est_H3(ctx: Context): boolean {
	switch (ctx.get("climat . zone climatique")) {
		case common.ZoneClimatique.enum.H3:
			return true;
		default:
			return false;
	}
}

function tbase(ctx: Context): number {
	const zone_climatique = ctx.get("climat . zone climatique");
	const altitude = ctx.situation.batiment.altitude;
	switch (zone_climatique) {
		case common.ZoneClimatique.enum.H1a:
		case common.ZoneClimatique.enum.H1b:
		case common.ZoneClimatique.enum.H1c: {
			if (altitude < 400) return -9.5;
			if (altitude < 800) return -11.5;
			return -13.5;
		}
		case common.ZoneClimatique.enum.H2a:
		case common.ZoneClimatique.enum.H2b:
		case common.ZoneClimatique.enum.H2c:
		case common.ZoneClimatique.enum.H2d: {
			if (altitude < 400) return -6.5;
			if (altitude < 800) return -8.5;
			return -10.5;
		}
		case common.ZoneClimatique.enum.H3: {
			if (altitude < 400) return -3.5;
			if (altitude < 800) return -5.5;
			return -7.5;
		}
	}
}

function sollicitations(ctx: Context): ParMois<{
	tefs: number;
	e: number;
	efr26: number;
	efr28: number;
	text: number | null;
	textmoy26: number | null;
	textmoy28: number | null;
	nref19: number;
	nref21: number;
	nref26: number;
	nref28: number;
	dh14: number;
	dh19: number;
	dh21: number;
	dh26: number;
	dh28: number;
}> {
	const inertie = ctx.get("enveloppe . inertie");
	const parois_anciennes = ctx.situation.batiment.materiaux_anciens;
	const inertie_lourde =
		inertie === enveloppe.common.Inertie.enum.lourde ||
		inertie === enveloppe.common.Inertie.enum.tres_lourde;

	return valeurForfaitaireParMois({
		ctx: ctx,
		table: "climat . sollicitations",
		criteres: {
			zone_climatique: ctx.get("climat . zone climatique"),
			altitude: ctx.situation.batiment.altitude,
			inertie_lourde_parois_anciennes: parois_anciennes && inertie_lourde,
		},
	});
}

function nj(ctx: Context): number {
	return sommeDeChaqueMois(ctx.get("climat . nj . j"));
}

function nj_j(ctx: Context): ParMois<number> {
	return {
		[Mois.janvier]: 31,
		[Mois.fevrier]: 28,
		[Mois.mars]: 31,
		[Mois.avril]: 30,
		[Mois.mai]: 31,
		[Mois.juin]: 30,
		[Mois.juillet]: 31,
		[Mois.aout]: 31,
		[Mois.septembre]: 30,
		[Mois.octobre]: 31,
		[Mois.novembre]: 30,
		[Mois.decembre]: 24,
	};
}

export default {
	"climat . zone climatique": zone_climatique,
	"climat . zone climatique . est H1": est_H1,
	"climat . zone climatique . est H2": est_H2,
	"climat . zone climatique . est H3": est_H3,
	"climat . tbase": tbase,
	"climat . sollicitations": sollicitations,
	"climat . nj": nj,
	"climat . nj . j": nj_j,
} satisfies Record<string, Rule<any, any>>;
