import refroidissement from "./refroidissement.js";
import generateur from "./refroidissement.generateur.js";
import installation from "./refroidissement.installation.js";
import systeme from "./refroidissement.systeme.js";

const rules: typeof refroidissement &
	typeof installation &
	typeof systeme &
	typeof generateur = {
	...refroidissement,
	...installation,
	...systeme,
	...generateur,
};

export default rules;
