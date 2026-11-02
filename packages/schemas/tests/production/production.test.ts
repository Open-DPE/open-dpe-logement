import { describe, it } from "vitest";
import { expectStructureIssue, expectValid, parseWith } from "../helpers.js";

const PANNEAU = {
	reference: "pv",
	description: "Panneaux en toiture",
	inclinaison: 30,
	orientation: "sud",
	modules: 12,
	surface: 20,
	installation_collective: false,
};

describe("Production", () => {
	it("accepte des panneaux photovoltaïques", () => {
		expectValid(
			parseWith(["production"], { panneaux_photovoltaiques: [PANNEAU] }),
		);
	});

	it.each([
		["une inclinaison supérieure à 90°", { inclinaison: 95 }, "inclinaison"],
		["aucun module", { modules: 0 }, "modules"],
		[
			"une orientation horizontale",
			{ orientation: "horizontale" },
			"orientation",
		],
	])("rejette %s", (_, patch, field) => {
		expectStructureIssue(
			parseWith(["production"], {
				panneaux_photovoltaiques: [{ ...PANNEAU, ...patch }],
			}),
			["production", "panneaux_photovoltaiques", 0, field],
		);
	});
});
