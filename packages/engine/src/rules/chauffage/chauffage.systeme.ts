import { type Context } from "../../core.js";
import { ValeurNonApplicableError } from "../../errors.js";
import {
	type PacHybride,
	estChaudiereElectrique,
	estGenerateurCombustion,
	estEmetteurElectrique,
	estGenerateurAirChaudElectrique,
	estPac,
	estPacHybride,
	estReseauChaleur,
} from "./chauffage.generateur.common.js";
import { type Systeme, estSystemeCentral } from "./chauffage.systeme.common.js";

import {
	_consommation,
	type ParMois,
	NonApplicable,
	chauffage,
	common,
	production,
} from "../common.js";

import {
	estApplicable,
	maximum,
	moyenne,
	pourChaqueMois,
	somme,
	sommeDeChaqueMois,
	valeurForfaitaire,
} from "../../mecanisms/index.js";

import combustion from "./chauffage.systeme.combustion.js";
import configuration from "./chauffage.systeme.configuration.js";

type Scope = Systeme;

function consommations(ctx: Context, scope: Scope): Array<common.Consommation> {
	const values = [
		_consommation(ctx, {
			usage: common.Usage.enum.chauffage,
			usage_enr: production.Usage.enum.chauffage,
			cef: ctx.get("chauffage . systeme . cch 1", scope),
			energie: ctx.get("chauffage . generateur . energie", scope.generateur),
			reseau: ctx.get(
				"chauffage . generateur . reseau chaleur",
				scope.generateur,
			),
		}),
		_consommation(ctx, {
			usage: common.Usage.enum.auxiliaires,
			usage_enr: production.Usage.enum.auxiliaires_distribution,
			cef: ctx.get("chauffage . systeme . caux . dist", scope),
			energie: common.Energie.enum.electricite,
		}),
		_consommation(ctx, {
			usage: common.Usage.enum.auxiliaires,
			usage_enr: production.Usage.enum.chauffage,
			cef: ctx.get("chauffage . systeme . caux . gen", scope),
			energie: common.Energie.enum.electricite,
		}),
	];
	const bienergie = ctx.get(
		"chauffage . generateur . bienergie",
		scope.generateur,
	);

	return bienergie
		? [
				...values,
				_consommation(ctx, {
					usage: common.Usage.enum.chauffage,
					usage_enr: production.Usage.enum.chauffage,
					cef: ctx.get("chauffage . systeme . cch 2", scope),
					energie: bienergie,
				}),
			]
		: values;
}

function cch(ctx: Context, scope: Scope): number {
	return somme(
		ctx.get("chauffage . systeme . cch 1", scope),
		ctx.get("chauffage . systeme . cch 2", scope),
	);
}

function cch_1(ctx: Context, scope: Scope): number {
	const bch = ctx.get("chauffage . systeme . configuration . bch", scope);
	const rdim = ctx.get("chauffage . systeme . configuration . rdim", scope);
	const fch = ctx.get("chauffage . systeme . fch", scope);
	return somme(
		...ctx.get("chauffage . systeme . emissions", scope).map((e) => {
			const int = ctx.get("chauffage . emission . int", e);
			const ich = ctx.get("chauffage . emission . ich 1", e);
			return bch * (1 - fch) * ich * int * rdim;
		}),
	);
}

function cch_2(ctx: Context, scope: Scope): number {
	const bch = ctx.get("chauffage . systeme . configuration . bch", scope);
	const rdim = ctx.get("chauffage . systeme . configuration . rdim", scope);
	const fch = ctx.get("chauffage . systeme . fch", scope);
	return somme(
		...ctx.get("chauffage . systeme . emissions", scope).map((e) => {
			const int = ctx.get("chauffage . emission . int", e);
			const ich = ctx.get("chauffage . emission . ich 2", e);
			return estApplicable(ich) ? bch * (1 - fch) * ich * int * rdim : 0;
		}),
	);
}

function caux(ctx: Context, scope: Scope): number {
	return somme(
		ctx.get("chauffage . systeme . caux . gen", scope),
		ctx.get("chauffage . systeme . caux . dist", scope),
	);
}

function caux_dist(ctx: Context, scope: Scope): number {
	return sommeDeChaqueMois(
		ctx.get("chauffage . systeme . caux . dist . j", scope),
	);
}

function caux_dist_j(ctx: Context, scope: Scope): ParMois<number> {
	const pcircem = ctx.get("chauffage . systeme . pcircem", scope);
	const nref = ctx.get("chauffage . nref");
	return pourChaqueMois((m) => (nref[m] * pcircem) / 1000);
}

function caux_gen(ctx: Context, scope: Scope): number {
	const bch = ctx.get("chauffage . systeme . configuration . bch", scope);
	const rdim = ctx.get("chauffage . systeme . configuration . rdim", scope);
	const paux = ctx.get("chauffage . generateur . paux", scope.generateur);
	const pn = ctx.get("chauffage . generateur . pn", scope.generateur);
	return (paux * bch * rdim) / pn;
}

function pch(ctx: Context, scope: Scope): number {
	const pch = ctx.get("chauffage . pch");
	const rdim_installation = ctx.get(
		"chauffage . installation . rdim",
		scope.installation,
	);
	const rdim_systeme = ctx.get("chauffage . systeme . rdim", scope);
	return pch * rdim_installation * rdim_systeme;
}

function rdim(ctx: Context, scope: Scope): number {
	return ctx.get("chauffage . systeme . configuration . rdim", scope);
}

function fch(ctx: Context, scope: Scope): number {
	const fch = ctx.get("chauffage . installation . fch", scope.installation);
	return ctx.get("chauffage . systeme . type", scope) ===
		chauffage.TypeChauffage.enum.central
		? fch
		: 0;
}

function int(ctx: Context, scope: Scope): number {
	return moyenne(
		...ctx
			.get("chauffage . systeme . emissions", scope)
			.map((i) => ctx.get("chauffage . emission . int", i)),
	);
}

function ich(ctx: Context, scope: Scope): number {
	return moyenne(
		...ctx
			.get("chauffage . systeme . emissions", scope)
			.map((i) => ctx.get("chauffage . emission . ich", i)),
	);
}

function re(ctx: Context, scope: Scope): number {
	return moyenne(
		...ctx
			.get("chauffage . systeme . emissions", scope)
			.map((i) => ctx.get("chauffage . emission . re", i))
			.filter((value) => estApplicable(value)),
	);
}

function rr(ctx: Context, scope: Scope): number {
	return moyenne(
		...ctx
			.get("chauffage . systeme . emissions", scope)
			.map((i) => ctx.get("chauffage . emission . rr", i))
			.filter((value) => estApplicable(value)),
	);
}

function rd(ctx: Context, scope: Scope): number {
	return ctx.get("chauffage . systeme . reseau distribution", scope)
		? valeurForfaitaire({
				ctx: ctx,
				table: "chauffage . rd",
				valeur: "rd",
				criteres: {
					type_distribution: ctx.get(
						"chauffage . systeme . type distribution",
						scope,
					),
					fluide_frigorigene: ctx.get(
						"chauffage . systeme . fluide frigorigene",
						scope,
					),
					temperature_distribution: ctx.get(
						"chauffage . systeme . temperature distribution",
						scope,
					),
					isolation_reseau: ctx.get(
						"chauffage . systeme . isolation reseau",
						scope,
					),
					reseau_collectif: ctx.get(
						"chauffage . generateur . collectif",
						scope.generateur,
					),
				},
			})
		: 1;
}

function rg(ctx: Context, scope: Scope): number {
	const { generateur } = scope;
	if (estPacHybride(generateur)) {
		const rg1 = ctx.get("chauffage . systeme . rg . 1", scope);
		const rg2 = ctx.get("chauffage . systeme . rg . 2", {
			...scope,
			generateur,
		});
		const fut = ctx.get("chauffage . fut pac hybride");
		return rg1 * fut + rg2 * (1 - fut);
	}
	return ctx.get("chauffage . systeme . rg . 1", scope);
}

function rg1(ctx: Context, scope: Scope): number {
	const { generateur } = scope;
	switch (true) {
		case ctx.get("chauffage . generateur . multi batiment", generateur):
		case estChaudiereElectrique(generateur):
		case estReseauChaleur(generateur):
			return 0.97;

		case estEmetteurElectrique(generateur):
		case estGenerateurAirChaudElectrique(generateur):
			return 1;

		case estPac(generateur):
			return ctx.get("chauffage . generateur . scop", generateur);

		case estGenerateurCombustion(generateur):
			return ctx.get("chauffage . systeme . combustion . rg", scope);
	}

	switch (ctx.get("chauffage . generateur . categorie", scope.generateur)) {
		case CategorieGenerateurChauffage.chaudiere_combustion:
		case CategorieGenerateurChauffage.chaudiere_bois:
		case CategorieGenerateurChauffage.poele_bouilleur:
		case CategorieGenerateurChauffage.generateur_air_chaud_combustion:
		case CategorieGenerateurChauffage.radiateur_gaz:
			return ctx.get("chauffage . systeme . combustion . rg", scope);

		case CategorieGenerateurChauffage.chaudiere_electrique:
		case CategorieGenerateurChauffage.reseau_chaleur:
			return 0.97;

		case CategorieGenerateurChauffage.generateur_air_chaud_electrique:
		case CategorieGenerateurChauffage.emetteur_electrique:
			return 1;

		case CategorieGenerateurChauffage.pac:
		case CategorieGenerateurChauffage.pac_hybride: {
			const scop = ctx.get("chauffage . generateur . scop", scope.generateur);

			if (!estApplicable(scop)) throw new ValeurNonApplicableError(ctx, scope);

			return scop;
		}

		case CategorieGenerateurChauffage.poele_ou_insert:
			return valeurForfaitaire({
				ctx: ctx,
				table: "chauffage . rg",
				valeur: "rg",
				criteres: {
					type: ctx.get("chauffage . generateur . type", scope.generateur),
					energie: ctx.get(
						"chauffage . generateur . energie",
						scope.generateur,
					),
					label: ctx.get("chauffage . generateur . label", scope.generateur),
					annee_installation: ctx.get(
						"chauffage . generateur . annee installation",
						scope.generateur,
					),
				},
			});
	}
}

function rg2(ctx: Context, scope: Scope & { generateur: PacHybride }): number {
	return ctx.get("chauffage . systeme . combustion . rg", scope);
}

/**
 * @see https://github.com/dpe-audit/dpe-logement/issues/49
 */
function pcircem(ctx: Context, scope: Scope): number {
	const emetteurs = ctx.get("chauffage . systeme . emetteurs", scope);
	const niveaux_desservis = ctx.get(
		"chauffage . systeme . niveaux desservis",
		scope,
	);

	if (emetteurs.length === 0) return 0;
	if (!estApplicable(niveaux_desservis)) return 0;
	if (!ctx.get("chauffage . systeme . circulateur externe", scope)) return 0;

	const gv = ctx.get("enveloppe . gv");
	const tbase = ctx.get("climat . tbase");
	const sh = ctx.get("chauffage . installation . surface", scope.installation);
	const rdim = ctx.get("chauffage . installation . rdim", scope.installation);

	const fcot = maximum(
		...emetteurs.map((i) => ctx.get("chauffage . emetteur . fcot", i)),
	);
	const dtheta_dim = maximum(
		...emetteurs.map((i) => ctx.get("chauffage . emetteur . dtheta dim", i)),
	);
	const delta_pem = maximum(
		...emetteurs.map((i) => ctx.get("chauffage . emetteur . delta pem", i)),
	);

	const pnc = 10 ** -3 * gv * (20 - tbase);
	const lem = 5 * fcot * (niveaux_desservis + (sh / niveaux_desservis) ** 0.5);
	const delta_pmnnom = 0.15 * lem + delta_pem;
	const qvemnom = (pnc * rdim) / (1.163 * dtheta_dim);
	return maximum(
		30,
		6.44 *
			(delta_pmnnom * (qvemnom / maximum(1, sh / 400))) ** 0.676 *
			maximum(1, sh / 400),
	);
}

function type(ctx: Context, scope: Scope): chauffage.TypeChauffage {
	return scope.systeme.type;
}

function regulation(ctx: Context, scope: Scope): boolean {
	return scope.systeme.regulation;
}

function programmation(
	ctx: Context,
	scope: Scope,
): chauffage.systeme.TypeProgrammation {
	return scope.systeme.programmation;
}

function circulateur_externe(ctx: Context, scope: Scope): boolean {
	return scope.systeme.reseau?.circulateur_externe ?? false;
}

function reseau_distribution(ctx: Context, scope: Scope): boolean {
	return scope.systeme.reseau !== null;
}

function type_distribution(
	ctx: Context,
	scope: Scope,
): chauffage.TemperatureDistribution | NonApplicable {
	return scope.systeme.reseau
		? (scope.systeme.reseau.temperature_distribution ??
				chauffage.TemperatureDistribution.enum.haute)
		: NonApplicable;
}

function temperature_distribution(
	ctx: Context,
	scope: Scope,
): chauffage.TemperatureDistribution | NonApplicable {
	return scope.systeme.reseau
		? (scope.systeme.reseau.temperature_distribution ??
				chauffage.TemperatureDistribution.enum.haute)
		: NonApplicable;
}

function isolation_reseau(ctx: Context, scope: Scope): boolean | NonApplicable {
	return scope.systeme.reseau
		? (scope.systeme.reseau.isolation ?? false)
		: NonApplicable;
}

function fluide_frigorigene(
	ctx: Context,
	scope: Scope,
): boolean | NonApplicable {
	return scope.systeme.reseau
		? scope.systeme.reseau.fluide_frigorigene
		: NonApplicable;
}

function niveaux_desservis(ctx: Context, scope: Scope): number | NonApplicable {
	return scope.systeme.reseau
		? scope.systeme.reseau.niveaux_desservis
		: NonApplicable;
}

function cascade(
	ctx: Context,
	scope: Scope,
): chauffage.cascade.Cascade | NonApplicable {
	const cascades = ctx.get("chauffage . cascades");
	return (
		cascades.find((c) =>
			c.generateurs.some((g) => g === scope.generateur.id),
		) ?? NonApplicable
	);
}

function emissions(
	ctx: Context,
	scope: Scope,
): Array<{
	systeme: chauffage.systeme.Systeme;
	generateur: chauffage.generateur.Generateur;
	installation: chauffage.installation.Installation;
	emetteur: chauffage.emetteur.Emetteur | null;
}> {
	return estSystemeCentral(scope)
		? scope.systeme.reseau.emissions.map((emission) => ({
				...scope,
				emetteur: chauffage.findEmetteur(
					emission.emetteur_id,
					ctx.situation.chauffage,
				),
			}))
		: [
				{
					...scope,
					emetteur: null,
				},
			];
}

function emetteurs(
	ctx: Context,
	scope: Scope,
): Array<chauffage.emetteur.Emetteur> {
	return (scope.systeme.reseau?.emissions ?? []).map((emission) =>
		chauffage.findEmetteur(emission.emetteur_id, ctx.situation.chauffage),
	);
}

export default {
	"chauffage . systeme . consommations": consommations,
	"chauffage . systeme . cch": cch,
	"chauffage . systeme . cch 1": cch_1,
	"chauffage . systeme . cch 2": cch_2,
	"chauffage . systeme . caux": caux,
	"chauffage . systeme . caux . gen": caux_gen,
	"chauffage . systeme . caux . dist": caux_dist,
	"chauffage . systeme . caux . dist . j": caux_dist_j,
	"chauffage . systeme . pch": pch,
	"chauffage . systeme . rdim": rdim,
	"chauffage . systeme . fch": fch,
	"chauffage . systeme . int": int,
	"chauffage . systeme . ich": ich,
	"chauffage . systeme . rd": rd,
	"chauffage . systeme . rg": rg,
	"chauffage . systeme . rg . 1": rg1,
	"chauffage . systeme . rg . 2": rg2,
	"chauffage . systeme . re": re,
	"chauffage . systeme . rr": rr,
	"chauffage . systeme . pcircem": pcircem,
	"chauffage . systeme . type": type,
	"chauffage . systeme . regulation": regulation,
	"chauffage . systeme . programmation": programmation,
	"chauffage . systeme . circulateur externe": circulateur_externe,
	"chauffage . systeme . reseau distribution": reseau_distribution,
	"chauffage . systeme . type distribution": type_distribution,
	"chauffage . systeme . temperature distribution": temperature_distribution,
	"chauffage . systeme . isolation reseau": isolation_reseau,
	"chauffage . systeme . fluide frigorigene": fluide_frigorigene,
	"chauffage . systeme . niveaux desservis": niveaux_desservis,
	"chauffage . systeme . cascade": cascade,
	"chauffage . systeme . emetteurs": emetteurs,
	"chauffage . systeme . emissions": emissions,
	...combustion,
	...configuration,
};
