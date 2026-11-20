import ventilation from "./ventilation.js";
import installation from "./ventilation.installation.js";

const rules: typeof ventilation & typeof installation = {
	...ventilation,
	...installation,
};

export default rules;
