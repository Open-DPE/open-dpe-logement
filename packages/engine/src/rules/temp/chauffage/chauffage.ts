import { chauffage } from "@open-dpe-logement/schemas";
import { type Context } from "../../core.js";

type Props = { context: Context };

function effet_joule(props: Props): boolean {
	throw new Error("Not implemented");
}

export default {
	"chauffage . effet joule": effet_joule,
};
