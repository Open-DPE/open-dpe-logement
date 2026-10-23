import type { Context, Rule } from "../../core.js";
import { type ParMois, common, enveloppe } from "../common.js";

import {
	somme,
	sommeDeChaqueMois,
	sommePourChaqueMois,
	valeurForfaitaire,
} from "../../mecanisms/index.js";

import baie from "./enveloppe.baie.js";
import local_non_chauffe from "./enveloppe.local-non-chauffe.js";
import espace_tampon_solarise from "./enveloppe.espace-tampon-solarise.js";
import masque from "./enveloppe.masque.js";
import mur from "./enveloppe.mur.js";
import mur_structure from "./enveloppe.mur.structure.js";
import niveau from "./enveloppe.niveau.js";
import plancher_haut from "./enveloppe.plancher-haut.js";
import plancher_bas from "./enveloppe.plancher-bas.js";
import porte from "./enveloppe.porte.js";
import pont_thermique from "./enveloppe.pont-thermique.js";

function gv(ctx: Context): number {
	return somme(
		ctx.get("enveloppe . dp"),
		ctx.get("enveloppe . pt"),
		ctx.get("enveloppe . dr"),
	);
}

function ubat(ctx: Context): number {
	const dp = ctx.get("enveloppe . dp");
	const pt = ctx.get("enveloppe . pt");
	const sdep = ctx.get("enveloppe . sdep");
	return (dp + pt) / sdep;
}

function dp(ctx: Context): number {
	return somme(
		ctx.get("enveloppe . dp . murs"),
		ctx.get("enveloppe . dp . baies"),
		ctx.get("enveloppe . dp . planchers bas"),
		ctx.get("enveloppe . dp . planchers hauts"),
		ctx.get("enveloppe . dp . portes"),
	);
}

function dp_baies(ctx: Context): number {
	return somme(
		...ctx
			.get("enveloppe . baies")
			.map((i) => ctx.get("enveloppe . baie . dp", i)),
	);
}

function dp_murs(ctx: Context): number {
	return somme(
		...ctx
			.get("enveloppe . murs")
			.map((i) => ctx.get("enveloppe . mur . dp", i)),
	);
}

function dp_planchers_bas(ctx: Context): number {
	return somme(
		...ctx
			.get("enveloppe . planchers bas")
			.map((i) => ctx.get("enveloppe . plancher bas . dp", i)),
	);
}

function dp_planchers_hauts(ctx: Context): number {
	return somme(
		...ctx
			.get("enveloppe . planchers hauts")
			.map((i) => ctx.get("enveloppe . plancher haut . dp", i)),
	);
}

function dp_portes(ctx: Context): number {
	return somme(
		...ctx
			.get("enveloppe . portes")
			.map((i) => ctx.get("enveloppe . porte . dp", i)),
	);
}

function pt(ctx: Context): number {
	return somme(
		...ctx
			.get("enveloppe . ponts thermiques")
			.map((i) => ctx.get("enveloppe . pont thermique . pt", i)),
	);
}

function dr(ctx: Context): number {
	const hvent = ctx.get("ventilation . hvent");
	const hperm = ctx.get("enveloppe . hperm");
	return hvent + hperm;
}

function sdep(ctx: Context): number {
	return somme(
		ctx.get("enveloppe . sdep . baies"),
		ctx.get("enveloppe . sdep . murs"),
		ctx.get("enveloppe . sdep . planchers bas"),
		ctx.get("enveloppe . sdep . planchers hauts"),
		ctx.get("enveloppe . sdep . portes"),
	);
}

function sdep_baies(ctx: Context): number {
	return somme(
		...ctx
			.get("enveloppe . baies")
			.map((i) => ctx.get("enveloppe . baie . sdep", i)),
	);
}

function sdep_murs(ctx: Context): number {
	return somme(
		...ctx
			.get("enveloppe . murs")
			.map((i) => ctx.get("enveloppe . mur . sdep", i)),
	);
}

function sdep_planchers_bas(ctx: Context): number {
	return somme(
		...ctx
			.get("enveloppe . planchers bas")
			.map((i) => ctx.get("enveloppe . plancher bas . sdep", i)),
	);
}

function sdep_planchers_hauts(ctx: Context): number {
	return somme(
		...ctx
			.get("enveloppe . planchers hauts")
			.map((i) => ctx.get("enveloppe . plancher haut . sdep", i)),
	);
}

function sdep_portes(ctx: Context): number {
	return somme(
		...ctx
			.get("enveloppe . portes")
			.map((i) => ctx.get("enveloppe . porte . sdep", i)),
	);
}

function inertie(ctx: Context): enveloppe.common.Inertie {
	const niveaux = ctx.get("enveloppe . niveaux");

	if (niveaux.length === 0) return enveloppe.common.Inertie.enum.legere;

	const surfaceParInertie = new Map<enveloppe.common.Inertie, number>();

	for (const niveau of niveaux) {
		const inertie = ctx.get("enveloppe . niveau . inertie", niveau);
		const current = surfaceParInertie.get(inertie) ?? 0;
		surfaceParInertie.set(inertie, current + niveau.surface);
	}

	const maxSurface = Math.max(...surfaceParInertie.values());
	const inertiesMajoritaires: enveloppe.common.Inertie[] = [
		...surfaceParInertie.entries(),
	]
		.filter(([, surface]) => surface === maxSurface)
		.map(([inertie]) => inertie);

	if (inertiesMajoritaires.length === 1)
		return inertiesMajoritaires[0] as enveloppe.common.Inertie;

	if (!inertiesMajoritaires.includes(enveloppe.common.Inertie.enum.legere))
		return enveloppe.common.Inertie.enum.lourde;

	return enveloppe.common.Inertie.enum.moyenne;
}

function sse(ctx: Context): number {
	return sommeDeChaqueMois(ctx.get("enveloppe . sse . j"));
}

function sse_j(ctx: Context): ParMois<number> {
	return sommePourChaqueMois(
		...ctx
			.get("enveloppe . espaces tampons solarises")
			.map((i) => ctx.get("enveloppe . espace tampon solarise . sse . j", i)),
		...ctx
			.get("enveloppe . baies")
			.map((i) => ctx.get("enveloppe . baie . sse . j", i)),
	);
}

function hperm(ctx: Context): number {
	const qvinf = ctx.get("enveloppe . qvinf");
	return 0.34 * qvinf;
}

function qvinf(ctx: Context): number {
	const sh = ctx.get("batiment . surface reference");
	const hsp = ctx.get("batiment . hauteur sous plafond reference");
	const qvarep_conv = ctx.get("ventilation . qvarep conv");
	const qvasouf_conv = ctx.get("ventilation . qvasouf conv");
	const n50 = ctx.get("enveloppe . n50");

	const exposition_multiple = ctx.get("enveloppe . exposition multiple");
	const e = exposition_multiple ? 0.07 : 0.02;
	const f = exposition_multiple ? 15 : 20;

	return (
		(hsp * sh * e) /
		(1 + (f / e) * ((qvasouf_conv - qvarep_conv) / (hsp * n50)) ** 2)
	);
}

function n50(ctx: Context): number {
	const sh = ctx.get("batiment . surface reference");
	const hsp = ctx.get("batiment . hauteur sous plafond reference");
	const q4pa = ctx.get("enveloppe . q4pa");
	return hsp && sh ? q4pa / ((4 / 50) ** (2 / 3) * hsp * sh) : 0;
}

function q4pa(ctx: Context): number {
	const sh = ctx.get("batiment . surface reference");
	const q4pa_env = ctx.get("enveloppe . q4pa env");
	const smea_conv = ctx.get("ventilation . smea conv");
	return 0.45 * smea_conv * sh + q4pa_env;
}

function q4pa_env(ctx: Context): number {
	const sdep =
		ctx.get("enveloppe . sdep") - ctx.get("enveloppe . sdep . planchers bas");
	const q4pa_conv = ctx.get("enveloppe . q4pa conv");
	return q4pa_conv * sdep;
}

function q4pa_conv(ctx: Context): number {
	return valeurForfaitaire({
		ctx: ctx,
		table: "enveloppe . q4pa conv",
		valeur: "q4paconv",
		criteres: {
			type_batiment: ctx.situation.batiment.type,
			annee_construction: ctx.situation.batiment.annee_construction,
			isolation_murs_plafonds: ctx.get("enveloppe . isolation murs plafonds"),
			joints_menuiserie: ctx.get("enveloppe . presence joints"),
		},
	});
}

function isolation_murs_plafonds(ctx: Context): boolean {
	const s = somme(
		ctx.get("enveloppe . sdep . murs"),
		ctx.get("enveloppe . sdep . planchers hauts"),
	);
	const w = somme(
		...ctx
			.get("enveloppe . murs")
			.filter((i) => ctx.get("enveloppe . mur . isolation", i))
			.map((i) => s + ctx.get("enveloppe . mur . sdep", i)),
		...ctx
			.get("enveloppe . planchers hauts")
			.filter((i) => ctx.get("enveloppe . plancher haut . isolation", i))
			.map((i) => s + ctx.get("enveloppe . plancher haut . sdep", i)),
	);
	return s ? w > s / 2 : false;
}

function presence_joints(ctx: Context): boolean {
	const s = somme(
		ctx.get("enveloppe . sdep . baies"),
		ctx.get("enveloppe . sdep . portes"),
	);
	const w = somme(
		...ctx
			.get("enveloppe . baies")
			.filter((i) => ctx.get("enveloppe . baie . joint", i))
			.map((i) => s + ctx.get("enveloppe . baie . sdep", i)),
		...ctx
			.get("enveloppe . portes")
			.filter((i) => ctx.get("enveloppe . porte . joint", i))
			.map((i) => s + ctx.get("enveloppe . porte . sdep", i)),
	);

	return s ? w > s / 2 : false;
}

function isolation_planchers_hauts(ctx: Context): boolean {
	return ctx
		.get("enveloppe . planchers hauts")
		.filter(
			(i) =>
				ctx.get("enveloppe . plancher haut . mitoyennete", i) ===
				enveloppe.common.Mitoyennete.enum.exterieur,
		)
		.some((i) => ctx.get("enveloppe . plancher haut . isolation", i));
}

function protection_solaire(ctx: Context): boolean {
	const orientationsExposees: Set<enveloppe.common.OrientationParoi> = new Set([
		enveloppe.common.OrientationParoi.enum.sud,
		enveloppe.common.OrientationParoi.enum.est,
		enveloppe.common.OrientationParoi.enum.ouest,
		enveloppe.common.OrientationParoi.enum.horizontale,
	]);

	// Baies extérieures orientées côtés exposés (Sud, Est, Ouest, toiture)
	const baiesExposees = ctx.situation.enveloppe.baies.filter(
		({ position }) =>
			position.mitoyennete === enveloppe.common.Mitoyennete.enum.exterieur &&
			orientationsExposees.has(position.orientation),
	);

	if (baiesExposees.length === 0) return true;

	const surfaceTotale = baiesExposees.reduce(
		(acc, i) => acc + i.position.surface,
		0,
	);
	if (surfaceTotale === 0) return true;

	// Exception : petites baies (< 0.7m²) hors toiture exclues si elles
	// représentent moins de 10% de la surface totale des baies exposées
	const surfacePetitesBaies = baiesExposees
		.filter(
			({ position }) =>
				position.surface < 0.7 &&
				position.orientation !==
					enveloppe.common.OrientationParoi.enum.horizontale,
		)
		.reduce((acc, i) => acc + i.position.surface, 0);

	const petitesBaiesNegligeables = surfacePetitesBaies / surfaceTotale < 0.1;

	const baiesPrisesEnCompte = baiesExposees.filter(
		({ position }) =>
			position.orientation ===
				enveloppe.common.OrientationParoi.enum.horizontale ||
			position.surface >= 0.7 ||
			!petitesBaiesNegligeables,
	);

	if (baiesPrisesEnCompte.length === 0) return true;

	const surfacePrisesEnCompte = baiesPrisesEnCompte.reduce(
		(acc, i) => acc + i.position.surface,
		0,
	);

	const surfaceProtegee = baiesPrisesEnCompte.reduce(
		(acc, i) =>
			acc +
			(i.type_fermeture !== enveloppe.baie.TypeFermeture.enum.sans_fermeture
				? i.position.surface
				: 0),
		0,
	);

	return surfaceProtegee / surfacePrisesEnCompte > 0.5;
}

function logement_traversant(ctx: Context): boolean {
	const baies = ctx.situation.enveloppe.baies.filter(
		({ position }) =>
			position.mitoyennete === enveloppe.common.Mitoyennete.enum.exterieur &&
			position.orientation !==
				enveloppe.common.OrientationParoi.enum.horizontale,
	);
	// 1. On détermine la surface totale des baies pour chaque orientation
	// 2. Pour chaque orientation, on vérifie que les surfaces correspondantes sont inférieures à 75% de la surface totale des baies
	const surfaceParOrientation = new Map<
		enveloppe.common.OrientationParoi,
		number
	>();
	for (const baie of baies) {
		const current = surfaceParOrientation.get(baie.position.orientation) ?? 0;
		surfaceParOrientation.set(
			baie.position.orientation,
			current + baie.position.surface,
		);
	}
	const surfaceTotale = baies.reduce(
		(acc, baie) => acc + baie.position.surface,
		0,
	);
	for (const surface of surfaceParOrientation.values()) {
		if (surface > 0.75 * surfaceTotale) return false;
	}
	return true;
}

function exposition_multiple(ctx: Context): boolean {
	return ctx.situation.enveloppe.exposition_multiple;
}

function locaux_non_chauffes(
	ctx: Context,
): Array<enveloppe.localNonChauffe.LocalNonChauffeAutre> {
	return ctx.situation.enveloppe.locaux_non_chauffes.filter((i) =>
		enveloppe.localNonChauffe.isLocalNonChauffeAutre(i),
	);
}

function espaces_tampons_solarises(
	ctx: Context,
): Array<enveloppe.localNonChauffe.EspaceTamponSolarise> {
	return ctx.situation.enveloppe.locaux_non_chauffes.filter((i) =>
		enveloppe.localNonChauffe.isEspaceTamponSolarise(i),
	);
}

function niveaux(ctx: Context): Array<enveloppe.niveau.Niveau> {
	return ctx.situation.enveloppe.niveaux;
}

function baies(ctx: Context): Array<enveloppe.baie.Baie> {
	return ctx.situation.enveloppe.baies;
}

function murs(ctx: Context): Array<enveloppe.mur.Mur> {
	return ctx.situation.enveloppe.murs;
}

function planchers_bas(ctx: Context): Array<enveloppe.plancherBas.PlancherBas> {
	return ctx.situation.enveloppe.planchers_bas;
}

function planchers_hauts(
	ctx: Context,
): Array<enveloppe.plancherHaut.PlancherHaut> {
	return ctx.situation.enveloppe.planchers_hauts;
}

function portes(ctx: Context): Array<enveloppe.porte.Porte> {
	return ctx.situation.enveloppe.portes;
}

function ponts_thermiques(
	ctx: Context,
): Array<enveloppe.pontThermique.PontThermique> {
	return ctx.situation.enveloppe.ponts_thermiques;
}

export default {
	"enveloppe . gv": gv,
	"enveloppe . ubat": ubat,
	"enveloppe . dp": dp,
	"enveloppe . dp . baies": dp_baies,
	"enveloppe . dp . murs": dp_murs,
	"enveloppe . dp . planchers bas": dp_planchers_bas,
	"enveloppe . dp . planchers hauts": dp_planchers_hauts,
	"enveloppe . dp . portes": dp_portes,
	"enveloppe . pt": pt,
	"enveloppe . dr": dr,
	"enveloppe . sdep": sdep,
	"enveloppe . sdep . baies": sdep_baies,
	"enveloppe . sdep . murs": sdep_murs,
	"enveloppe . sdep . planchers bas": sdep_planchers_bas,
	"enveloppe . sdep . planchers hauts": sdep_planchers_hauts,
	"enveloppe . sdep . portes": sdep_portes,
	"enveloppe . inertie": inertie,
	"enveloppe . sse": sse,
	"enveloppe . sse . j": sse_j,
	"enveloppe . hperm": hperm,
	"enveloppe . qvinf": qvinf,
	"enveloppe . n50": n50,
	"enveloppe . q4pa": q4pa,
	"enveloppe . q4pa conv": q4pa_conv,
	"enveloppe . q4pa env": q4pa_env,
	"enveloppe . presence joints": presence_joints,
	"enveloppe . isolation murs plafonds": isolation_murs_plafonds,
	"enveloppe . isolation planchers hauts": isolation_planchers_hauts,
	"enveloppe . logement traversant": logement_traversant,
	"enveloppe . exposition multiple": exposition_multiple,
	"enveloppe . protection solaire": protection_solaire,
	"enveloppe . locaux non chauffes": locaux_non_chauffes,
	"enveloppe . espaces tampons solarises": espaces_tampons_solarises,
	"enveloppe . niveaux": niveaux,
	"enveloppe . baies": baies,
	"enveloppe . murs": murs,
	"enveloppe . planchers bas": planchers_bas,
	"enveloppe . planchers hauts": planchers_hauts,
	"enveloppe . portes": portes,
	"enveloppe . ponts thermiques": ponts_thermiques,
	...baie,
	...local_non_chauffe,
	...espace_tampon_solarise,
	...masque,
	...mur,
	...mur_structure,
	...niveau,
	...plancher_haut,
	...plancher_bas,
	...porte,
	...pont_thermique,
} satisfies Record<string, Rule<any, any>>;
