import * as z from "zod";
import { Inertie } from "./common/enums.js";
import { Niveau, NiveauPerformance } from "./niveau/types.js";
import {
	LocalNonChauffe,
	LocalNonChauffePerformance,
} from "./local-non-chauffe/types.js";
import { Mur, MurPerformance } from "./mur/types.js";
import { PlancherBas, PlancherBasPerformance } from "./plancher-bas/types.js";
import {
	PlancherHaut,
	PlancherHautPerformance,
} from "./plancher-haut/types.js";
import { Baie, BaiePerformance } from "./baie/types.js";
import { Porte, PortePerformance } from "./porte/types.js";
import {
	PontThermique,
	PontThermiquePerformance,
} from "./pont-thermique/types.js";
import {
	isLiaisonBaieMur,
	isLiaisonPlancherBasMur,
	isLiaisonPlancherHautMur,
	isLiaisonPorteMur,
} from "./pont-thermique/guards.js";

const _Enveloppe = z.object({
	exposition_multiple: z.boolean(),
	q4pa_conv: z.number().positive().nullable(),
	brasseurs_air: z.boolean(),
	niveaux: z.array(Niveau).min(1),
	locaux_non_chauffes: z.array(LocalNonChauffe),
	murs: z.array(Mur),
	planchers_bas: z.array(PlancherBas),
	planchers_hauts: z.array(PlancherHaut),
	baies: z.array(Baie),
	portes: z.array(Porte),
	ponts_thermiques: z.array(PontThermique),
});

const refine = (val: Enveloppe, ctx: z.RefinementCtx) => {
	function checkReferenceLnc(
		paroi: Baie | Mur | PlancherBas | PlancherHaut | Porte,
		path: (string | number)[],
	) {
		const id = paroi.position.local_non_chauffe_id;
		if (id && !val.locaux_non_chauffes.some((lnc) => lnc.id === id)) {
			ctx.addIssue({
				code: "custom",
				path: [...path, "position", "local_non_chauffe_id"],
				message: `Le local non chauffé référencé n'existe pas.`,
			});
		}
	}

	val.murs.forEach((item, index) => checkReferenceLnc(item, ["murs", index]));
	val.planchers_bas.forEach((item, index) =>
		checkReferenceLnc(item, ["planchers_bas", index]),
	);
	val.planchers_hauts.forEach((item, index) =>
		checkReferenceLnc(item, ["planchers_hauts", index]),
	);
	val.portes.forEach((item, index) => {
		checkReferenceLnc(item, ["portes", index]);
		const paroi_id = item.position.paroi_id;
		if (
			paroi_id &&
			!val.murs.some((m) => m.id === paroi_id) &&
			!val.planchers_bas.some((m) => m.id === paroi_id) &&
			!val.planchers_hauts.some((m) => m.id === paroi_id)
		) {
			ctx.addIssue({
				code: "custom",
				path: ["portes", index, "position", "paroi_id"],
				message: `La paroi référencée n'existe pas.`,
			});
		}
	});
	val.baies.forEach((item, index) => {
		checkReferenceLnc(item, ["baies", index]);
		const paroi_id = item.position.paroi_id;
		const baie_id = item.position.baie_id;
		if (
			paroi_id &&
			!val.murs.some((m) => m.id === paroi_id) &&
			!val.planchers_bas.some((m) => m.id === paroi_id) &&
			!val.planchers_hauts.some((m) => m.id === paroi_id)
		) {
			ctx.addIssue({
				code: "custom",
				path: ["baies", index, "position", "paroi_id"],
				message: `La paroi référencée n'existe pas.`,
			});
		}
		if (baie_id && item.id === baie_id) {
			ctx.addIssue({
				code: "custom",
				path: ["baies", index, "position", "baie_id"],
				message: `La baie ne peut pas se référencer elle-même.`,
			});
		}
		if (baie_id && !val.baies.some((b) => b.id === baie_id)) {
			ctx.addIssue({
				code: "custom",
				path: ["baies", index, "position", "baie_id"],
				message: `La baie référencée n'existe pas.`,
			});
		}
	});

	val.ponts_thermiques.forEach((item, index) => {
		if (!val.murs.some((m) => m.id === item.liaison.mur_id)) {
			ctx.addIssue({
				code: "custom",
				path: ["ponts_thermiques", index, "liaison", "mur_id"],
				message: `Le mur référencé n'existe pas.`,
			});
		}
		if (
			isLiaisonPlancherBasMur(item.liaison) &&
			!val.planchers_bas.some((m) => m.id === item.liaison.plancher_id)
		) {
			ctx.addIssue({
				code: "custom",
				path: ["ponts_thermiques", index, "liaison", "plancher_id"],
				message: `Le plancher bas référencé n'existe pas.`,
			});
		}
		if (
			isLiaisonPlancherHautMur(item.liaison) &&
			!val.planchers_hauts.some((m) => m.id === item.liaison.plancher_id)
		) {
			ctx.addIssue({
				code: "custom",
				path: ["ponts_thermiques", index, "liaison", "plancher_id"],
				message: `Le plancher haut référencé n'existe pas.`,
			});
		}
		if (
			isLiaisonBaieMur(item.liaison) &&
			!val.baies.some((m) => m.id === item.liaison.ouverture_id)
		) {
			ctx.addIssue({
				code: "custom",
				path: ["ponts_thermiques", index, "liaison", "ouverture_id"],
				message: `La baie référencée n'existe pas.`,
			});
		}
		if (
			isLiaisonPorteMur(item.liaison) &&
			!val.portes.some((m) => m.id === item.liaison.ouverture_id)
		) {
			ctx.addIssue({
				code: "custom",
				path: ["ponts_thermiques", index, "liaison", "ouverture_id"],
				message: `La porte référencée n'existe pas.`,
			});
		}
	});
};

export const Enveloppe = _Enveloppe.superRefine(refine);

export const EnveloppePerformance = _Enveloppe
	.extend({
		niveaux: z.array(NiveauPerformance).min(1),
		locaux_non_chauffes: z.array(LocalNonChauffePerformance),
		murs: z.array(MurPerformance),
		planchers_bas: z.array(PlancherBasPerformance),
		planchers_hauts: z.array(PlancherHautPerformance),
		baies: z.array(BaiePerformance),
		portes: z.array(PortePerformance),
		ponts_thermiques: z.array(PontThermiquePerformance),
		data: z.object({
			gv: z.number(),
			ubat: z.number(),
			dp: z.number(),
			dp_murs: z.number(),
			dp_planchers_bas: z.number(),
			dp_planchers_hauts: z.number(),
			dp_baies: z.number(),
			dp_portes: z.number(),
			pt: z.number(),
			dr: z.number(),
			sdep: z.number(),
			sdep_murs: z.number(),
			sdep_planchers_bas: z.number(),
			sdep_planchers_hauts: z.number(),
			sdep_baies: z.number(),
			sdep_portes: z.number(),
			inertie: Inertie,
			hperm: z.number(),
			hvent: z.number(),
			qvinf: z.number(),
			n50: z.number(),
			q4pa: z.number(),
			q4pa_env: z.number(),
			q4pa_conv: z.number(),
			presence_joints: z.boolean(),
			isolation_murs_plafonds: z.boolean(),
			isolation_planchers_hauts: z.boolean(),
			protection_solaire: z.boolean(),
			logement_traversant: z.boolean(),
			sse: z.number(),
		}),
	})
	.superRefine(refine);

export type Enveloppe = z.infer<typeof Enveloppe>;
export type EnveloppePerformance = z.infer<typeof EnveloppePerformance>;
