import { CONFORT_ETE_COLORS as COLORS } from "../shared/colors.js";
import { define, getName, BaseComponent } from "../shared/components.js";
import "../enum/index.js";

export class ConfortEte extends BaseComponent {
	static observedAttributes = ["value"];

	protected render() {
		if (!this.shadowRoot) return;

		const value = this.getAttribute("value") || "";

		if (!value) {
			console.warn("ConfortEte: 'value' attribute is required.");
			this.shadowRoot.innerHTML = "";
			return;
		}
		if (!Object.keys(COLORS).includes(value)) {
			console.warn(`ConfortEte: unknown value "${value}".`);
			this.shadowRoot.innerHTML = "";
			return;
		}
		const color = COLORS[value];
		const enumName = getName("enum");

		this.shadowRoot.innerHTML = `
			<style>
				:host {
					display: inline-block;
					background-color: ${color};
          color: #FFFFFF;
					text-align: center;
				}
			</style>
			<${enumName} name="enveloppe:confort-ete" value="${value}" ></${enumName}>
		`;
	}
}

define("confort-ete", ConfortEte);
