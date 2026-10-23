import * as formulas from "../../src/rules/enveloppe/porte/formulas.js";
import * as input from "../../src/rules/enveloppe/porte/input.js";
import { runTests } from "./utils.js";

runTests("enveloppe.porte.test.yaml", {
	dp: formulas.calcule_dp,
	isolation_aiu: formulas.calcule_isolation_aiu,
	u: formulas.calcule_u,
	taux_vitrage: input.set_taux_vitrage,
	isolation: input.set_isolation,
	materiau: input.set_materiau,
	type_vitrage: input.set_type_vitrage,
});
