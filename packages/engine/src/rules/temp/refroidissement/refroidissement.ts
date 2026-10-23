import * as models from "@open-dpe-logement/schemas";
import { type Context } from "../../core.js";
import installation from "./installation.js";
import generateur from "./generateur.js";
import systeme from "./systeme.js";

type Props = { context: Context };

/**
 * @see https://github.com/dpe-audit/dpe-logement/issues/38
 */
function caux(props: Props): number {
	const { context } = props;
	return 0;
}

function bfr(props: Props): models.ParMois<number> {
	const { context } = props;
	const gv = context.get("enveloppe . gv");
	const tint = context.get("refroidissement . tint");
	const as = context.get("refroidissement . as");
	const ai = context.get("refroidissement . ai");
	const fut = context.get("refroidissement . fut");
	const rbth = context.get("refroidissement . rbth");
	const text_moy = context.get("refroidissement . text moy");
	const nref = context.get("refroidissement . nref");
	return models.common.createParMois((mois) => {
		if (1 / 2 > rbth[mois]) return 0;
		if (text_moy[mois] === null) return 0;
		return (
			(as[mois] + ai[mois]) / 1000 -
			fut[mois] * (gv / 1000) * (text_moy[mois] - tint) * nref[mois]
		);
	});
}

function fut(props: Props): models.ParMois<number> {
	const { context } = props;
	const t = context.get("refroidissement . t");
	const rbth = context.get("refroidissement . rbth");
	const a = 1 + t / 15;
	return models.common.createParMois((mois) => {
		if (rbth[mois] > 0 && rbth[mois] != 1)
			return (1 - rbth[mois] ** -a) / (1 - rbth[mois] ** (-a - 1));
		else if (rbth[mois] == 1) return a / (a + 1);
		else return 0;
	});
}

function rbth(props: Props): models.ParMois<number> {
	const { context } = props;
	const gv = context.get("enveloppe . gv");
	const nref = context.get("refroidissement . nref");
	const tint = context.get("refroidissement . tint");
	const text_moy = context.get("refroidissement . text moy");
	const as = context.get("refroidissement . as");
	const ai = context.get("refroidissement . ai");
	return models.common.createParMois((mois) => {
		if (text_moy[mois] === null) return 0;
		let rbth = gv * (text_moy[mois] - tint) * nref[mois];
		rbth = rbth > 0 ? (as[mois] + ai[mois]) / rbth : 0;
		return rbth >= 0 ? rbth : 0;
	});
}

function as(props: Props): models.ParMois<number> {
	const { context } = props;
	const sse = context.get("enveloppe . sse");
	const e = context.get("refroidissement . e");
	return models.common.createParMois((mois) => sse[mois] * e[mois] * 1000);
}

function ai(props: Props): models.ParMois<number> {
	const { context } = props;
	const sh = context.get("batiment . surface thermique");
	const nadeq = context.get("ecs . nadeq");
	const nref = context.get("refroidissement . nref");
	return models.common.createParMois((mois) => {
		return ((3.18 + 0.34) * sh + 90 * (132 / 168) * nadeq) * nref[mois];
	});
}

function e(props: Props): models.ParMois<number> {
	const { context } = props;
	const scenario = context.scenario;
	const sollicitations = context.get("climat . sollicitations");
	return models.common.createParMois((mois) => {
		switch (scenario) {
			case models.common.Scenario.enum.conventionnel:
				return sollicitations[mois].efr28;
			case models.common.Scenario.enum.depensier:
				return sollicitations[mois].efr26;
		}
	});
}

function text_moy(props: Props): models.ParMois<number | null> {
	const { context } = props;
	const scenario = context.scenario;
	const sollicitations = context.get("climat . sollicitations");
	return models.common.createParMois((mois) => {
		switch (scenario) {
			case models.common.Scenario.enum.conventionnel:
				return sollicitations[mois].textmoy28;
			case models.common.Scenario.enum.depensier:
				return sollicitations[mois].textmoy26;
		}
	});
}

function nref(props: Props): models.ParMois<number> {
	const { context } = props;
	const scenario = context.scenario;
	const sollicitations = context.get("climat . sollicitations");
	return models.common.createParMois((mois) => {
		switch (scenario) {
			case models.common.Scenario.enum.conventionnel:
				return sollicitations[mois].nref28;
			case models.common.Scenario.enum.depensier:
				return sollicitations[mois].nref26;
		}
	});
}

function tint(props: Props): number {
	const scenario = props.context.scenario;
	switch (scenario) {
		case models.common.Scenario.enum.conventionnel:
			return 28;
		case models.common.Scenario.enum.depensier:
			return 26;
	}
}

function t(props: Props): number {
	const { context } = props;
	const gv = context.get("enveloppe . gv");
	const cin = context.get("refroidissement . cin");
	return gv > 0 ? cin / (3600 * gv) : 0;
}

function cin(props: Props): number {
	const { context } = props;
	const sh = context.get("batiment . surface thermique");
	const inertie = context.get("enveloppe . inertie");

	switch (inertie) {
		case models.enveloppe.common.Inertie.enum.legere:
			return 110000 * sh;
		case models.enveloppe.common.Inertie.enum.moyenne:
			return 165000 * sh;
		case models.enveloppe.common.Inertie.enum.lourde:
			return 260000 * sh;
		case models.enveloppe.common.Inertie.enum.tres_lourde:
			return 260000 * sh;
	}
}

function surface_thermique(props: Props): number {
	const { context } = props;
	return context.situation.refroidissement.installations.reduce(
		(s, i) => s + i.surface,
		0,
	);
}

function systemes(props: Props): Array<{
	installation: models.refroidissement.installation.Installation;
	generateur: models.refroidissement.generateur.Generateur;
}> {
	const { context } = props;
	return context.situation.refroidissement.installations.flatMap((i) =>
		i.generateurs.map((g) => ({
			installation: i,
			generateur: models.refroidissement.findGenerateur(
				g,
				context.situation.refroidissement,
			),
		})),
	);
}

export default {
	"refroidissement . bfr": bfr,
	"refroidissement . fut": fut,
	"refroidissement . rbth": rbth,
	"refroidissement . ai": ai,
	"refroidissement . as": as,
	"refroidissement . e": e,
	"refroidissement . text moy": text_moy,
	"refroidissement . nref": nref,
	"refroidissement . tint": tint,
	"refroidissement . t": t,
	"refroidissement . cin": cin,
	"refroidissement . surface thermique": surface_thermique,
	"refroidissement . systemes": systemes,
	...installation,
	...generateur,
	...systeme,
};
