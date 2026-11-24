import { Configuration } from "@open-dpe-logement/schemas/enveloppe/plancher-haut";
import { PERFORMANCE_COLORS } from "../shared/colors.js";
import { define, getU, BasePerformance } from "../shared/components.js";

/** Seuils : arrêté du 31 mars 2021, annexe 8, § 2.3 (borne exclue). */
const THRESHOLDS: Record<Configuration, [number, number, number]> = {
	[Configuration.plancher]: [0.15, 0.2, 0.3],
	[Configuration.rampants]: [0.18, 0.25, 0.3],
	[Configuration.terrasse]: [0.25, 0.3, 0.35],
};

function getColor(configuration: Configuration, u: number): string {
	const [t1, t2, t3] = THRESHOLDS[configuration];
	if (u < t1) return PERFORMANCE_COLORS["A"];
	if (u < t2) return PERFORMANCE_COLORS["B"];
	if (u < t3) return PERFORMANCE_COLORS["C"];
	return PERFORMANCE_COLORS["D"];
}

export class PerformancePlancherHaut extends BasePerformance {
	static observedAttributes = ["configuration", "u"];

	protected parse() {
		const u = getU(this, "u");
		const configuration = this.getAttribute(
			"configuration",
		) as Configuration | null;

		if (u === null) {
			console.warn(
				`PerformancePlancherHaut: Invalid u value: ${this.getAttribute("u")}`,
			);
			return null;
		}
		if (
			configuration === null ||
			!Object.values(Configuration).includes(configuration)
		) {
			console.warn(`PerformancePlancherHaut: Invalid configuration attribute`);
			return null;
		}
		return { color: getColor(configuration, u), text: u.toFixed(2), u };
	}
}

define("performance-plancher-haut", PerformancePlancherHaut);
