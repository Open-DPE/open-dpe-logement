import enveloppe from "./enveloppe.js";
import paroi from "./enveloppe.paroi.js";
import baie from "./enveloppe.baie.js";
import localNonChauffe from "./enveloppe.local-non-chauffe.js";
import localNonChauffeBaie from "./enveloppe.local-non-chauffe.baie.js";
import localNonChauffeParoi from "./enveloppe.local-non-chauffe.paroi.js";
import masque from "./enveloppe.masque.js";
import mur from "./enveloppe.mur.js";
import niveau from "./enveloppe.niveau.js";
import plancherHaut from "./enveloppe.plancher-haut.js";
import plancherBas from "./enveloppe.plancher-bas.js";
import porte from "./enveloppe.porte.js";
import pontThermique from "./enveloppe.pont-thermique.js";

const rules: typeof enveloppe &
	typeof paroi &
	typeof baie &
	typeof localNonChauffe &
	typeof localNonChauffeBaie &
	typeof localNonChauffeParoi &
	typeof masque &
	typeof mur &
	typeof niveau &
	typeof plancherHaut &
	typeof plancherBas &
	typeof porte &
	typeof pontThermique = {
	...enveloppe,
	...paroi,
	...baie,
	...localNonChauffe,
	...localNonChauffeBaie,
	...localNonChauffeParoi,
	...masque,
	...mur,
	...niveau,
	...plancherHaut,
	...plancherBas,
	...porte,
	...pontThermique,
};

export default rules;
