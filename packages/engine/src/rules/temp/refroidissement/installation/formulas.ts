import type * as batiment from "../../batiment/formulas.js";
import { type InstallationInput } from "./input.js";

/**
 * @formule refroidissement.installation.rdim
 * @returns Ratio de dimensionnement de l'installation de refroidissement
 */
export function calcule_rdim(
	props: InstallationInput & {
		sh: ReturnType<typeof batiment.calcule_sh>;
	},
): number {
	const { surface_installation, surface_installations, sh } = props;
	return surface_installations > 0
		? (surface_installations / sh) *
				(surface_installation / surface_installations)
		: 0;
}
