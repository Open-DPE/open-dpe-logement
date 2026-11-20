import production from "./production.js";
import panneauPhotovoltaique from "./production.panneau-photovoltaique.js";

const rules: typeof production & typeof panneauPhotovoltaique = {
	...production,
	...panneauPhotovoltaique,
};

export default rules;
