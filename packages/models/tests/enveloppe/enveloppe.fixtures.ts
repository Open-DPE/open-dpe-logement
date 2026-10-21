import type {
	Enveloppe,
	EnveloppePerformance,
} from "../../src/enveloppe/types.js";

import * as baie from "./baie.fixtures.js";
import * as lnc from "./local-non-chauffe.fixtures.js";
import * as mur from "./mur.fixtures.js";
import * as niveau from "./niveau.fixtures.js";
import * as plancherBas from "./plancher-bas.fixtures.js";
import * as plancherHaut from "./plancher-haut.fixtures.js";
import * as pontThermique from "./pont-thermique.fixtures.js";
import * as porte from "./porte.fixtures.js";

/**
 * Enveloppe valide dont toutes les références internes sont résolues
 * (local_non_chauffe_id, paroi_id, mur_id, plancher_id, ouverture_id).
 * Réutilisée par les tests `diagnostic` : années compatibles avec un bâtiment
 * construit en 1990.
 */
export const ENVELOPPE: Enveloppe = {
	exposition_multiple: false,
	q4pa_conv: null,
	brasseurs_air: false,
	niveaux: [niveau.NIVEAU],
	locaux_non_chauffes: [lnc.LOCAL_NON_CHAUFFE, lnc.ESPACE_TAMPON_SOLARISE],
	murs: [mur.MUR, mur.MUR_LNC],
	planchers_bas: [plancherBas.PLANCHER_BAS, plancherBas.PLANCHER_BAS_LNC],
	planchers_hauts: [plancherHaut.PLANCHER_HAUT, plancherHaut.PLANCHER_HAUT_LNC],
	baies: [
		baie.BAIE_FENETRE,
		baie.BAIE_BRIQUE_VERRE,
		baie.BAIE_POLYCARBONATE,
		baie.BAIE_LNC,
	],
	portes: [porte.PORTE, porte.PORTE_LNC],
	ponts_thermiques: pontThermique.PONTS_THERMIQUES,
};

export const withPerformance = (value: Enveloppe): EnveloppePerformance => ({
	...value,
	niveaux: value.niveaux.map(niveau.withPerformance),
	locaux_non_chauffes: value.locaux_non_chauffes.map(lnc.withPerformance),
	murs: value.murs.map(mur.withPerformance),
	planchers_bas: value.planchers_bas.map(plancherBas.withPerformance),
	planchers_hauts: value.planchers_hauts.map(plancherHaut.withPerformance),
	baies: value.baies.map(baie.withPerformance),
	portes: value.portes.map(porte.withPerformance),
	ponts_thermiques: value.ponts_thermiques.map(pontThermique.withPerformance),
	data: {
		gv: 200,
		ubat: 0.8,
		dp: 150,
		dp_murs: 50,
		dp_planchers_bas: 30,
		dp_planchers_hauts: 20,
		dp_baies: 40,
		dp_portes: 10,
		pt: 30,
		dr: 20,
		sdep: 300,
		sdep_murs: 100,
		sdep_planchers_bas: 100,
		sdep_planchers_hauts: 80,
		sdep_baies: 15,
		sdep_portes: 5,
		inertie: "lourde",
		hperm: 10,
		hvent: 10,
		qvinf: 50,
		n50: 4,
		q4pa: 1.5,
		q4pa_env: 1,
		q4pa_conv: 2,
		presence_joints: true,
		isolation_murs_plafonds: true,
		isolation_planchers_hauts: true,
		protection_solaire: false,
		logement_traversant: false,
		sse: 3,
	},
});

export const ENVELOPPE_PERFORMANCE: EnveloppePerformance =
	withPerformance(ENVELOPPE);
