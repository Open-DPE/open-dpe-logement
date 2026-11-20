import chauffage from "./chauffage.js";
import generateur from "./chauffage.generateur.js";
import cascade from "./chauffage.cascade.js";
import installation from "./chauffage.installation.js";
import emetteur from "./chauffage.emetteur.js";
import systeme from "./chauffage.systeme.js";
import systemeCombustion from "./chauffage.systeme.combustion.js";
import systemeDimensionnement from "./chauffage.systeme.dimensionnement.js";
import emission from "./chauffage.emission.js";

const rules: typeof chauffage &
	typeof installation &
	typeof generateur &
	typeof systeme &
	typeof systemeDimensionnement &
	typeof systemeCombustion &
	typeof cascade &
	typeof emetteur &
	typeof emission = {
	...chauffage,
	...generateur,
	...installation,
	...systeme,
	...systemeDimensionnement,
	...systemeCombustion,
	...cascade,
	...emetteur,
	...emission,
};

export default rules;
