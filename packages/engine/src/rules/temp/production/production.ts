import { production } from "@open-dpe-logement/schemas";
import { type Context } from "../../core.js";
import panneau_photovoltaique from "./panneau-photovoltaique.js";

type Props = { context: Context };

export default {
	...panneau_photovoltaique,
};
