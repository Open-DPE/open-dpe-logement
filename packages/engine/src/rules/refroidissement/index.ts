import refroidissement from "./refroidissement.js";
import installation from "./refroidissement.installation.js";
import systeme from "./refroidissement.systeme.js";

const rules: typeof refroidissement & typeof installation & typeof systeme = {
	...refroidissement,
	...installation,
	...systeme,
};

export default rules;
