import { describe, expect, it } from "vitest";
import { dpe, ValidationError } from "../src/index.js";
import { DPE_VERSIONS, sampleDPE, sampleDPEImmeuble } from "./samples.js";
import { failure, paths } from "./utils.js";

const { parseDPE } = dpe;

const GUARDS = {
	"2": dpe.isDPEv2,
	"2.1": dpe.isDPEv2,
	"2.2": dpe.isDPEv22,
	"2.3": dpe.isDPEv23,
	"2.4": dpe.isDPEv24,
	"2.5": dpe.isDPEv25,
	"2.6": dpe.isDPEv26,
};

describe.each(DPE_VERSIONS)("parseDPE — version %s", (version) => {
	it("retient le schéma de la version déclarée", () => {
		const result = parseDPE(sampleDPE(version));

		expect(result.enum_version_id).toBe(version);
		expect(result.administratif.enum_version_id).toBe(version);
	});

	it("n'est reconnu que par la garde de sa version", () => {
		const result = parseDPE(sampleDPE(version));
		const guards = [...new Set(Object.values(GUARDS))];

		expect(guards.filter((guard) => guard(result))).toEqual([GUARDS[version]]);
	});

	it("localise précisément les issues", () => {
		const data = sampleDPE(version);
		data.administratif["date_visite_diagnostiqueur"] = 12;
		data["dpe_immeuble"] = { logement_visite_collection: "x" };

		expect(paths(failure(parseDPE, data))).toEqual([
			"administratif.date_visite_diagnostiqueur",
			"dpe_immeuble.logement_visite_collection",
		]);
	});

	it("conserve dpe_immeuble", () => {
		const dpe_immeuble = sampleDPEImmeuble(version);
		const data = { ...sampleDPE(version), dpe_immeuble };

		expect(parseDPE(data).dpe_immeuble).toEqual(dpe_immeuble);
	});

	it.each([null, undefined])("accepte dpe_immeuble %s", (dpe_immeuble) => {
		const data = { ...sampleDPE(version), dpe_immeuble };

		expect(parseDPE(data).dpe_immeuble).toBe(dpe_immeuble);
	});
});

// Format variable selon les versions : 10 caractères admis jusqu'en v2.4
describe("parseDPE — numero_fiscal_local", () => {
	const build = (
		version: keyof typeof GUARDS,
		numero_fiscal_local: string,
	) => {
		const data = sampleDPE(version);
		Object.assign(data.administratif["geolocalisation"] as object, {
			numero_fiscal_local,
		});
		return data;
	};

	const PATH = "administratif.geolocalisation.numero_fiscal_local";

	it.each(["2.2", "2.3", "2.4"] as const)(
		"accepte 10 caractères en version %s",
		(version) => {
			const { geolocalisation } = parseDPE(
				build(version, "0123456789"),
			).administratif;

			expect(geolocalisation).toHaveProperty(
				"numero_fiscal_local",
				"0123456789",
			);
		},
	);

	it.each(["2.5", "2.6"] as const)(
		"rejette 10 caractères en version %s",
		(version) => {
			const data = build(version, "0123456789");

			expect(paths(failure(parseDPE, data))).toEqual([PATH]);
		},
	);

	it.each(["2.2", "2.3", "2.4", "2.5", "2.6"] as const)(
		"accepte 12 caractères, et non 11, en version %s",
		(version) => {
			const { geolocalisation } = parseDPE(
				build(version, "012345678901"),
			).administratif;

			expect(geolocalisation).toHaveProperty(
				"numero_fiscal_local",
				"012345678901",
			);
			expect(
				paths(failure(parseDPE, build(version, "01234567890"))),
			).toEqual([PATH]);
		},
	);
});

describe("parseDPE — discriminant", () => {
	it("ne modifie pas la donnée source", () => {
		const data = sampleDPE("2.6");
		parseDPE(data);

		expect(data).toEqual(sampleDPE("2.6"));
	});

	it("ignore un discriminant fourni à la racine", () => {
		const data = { ...sampleDPE("2.6"), enum_version_id: "2.2" };

		expect(parseDPE(data).enum_version_id).toBe("2.6");
	});

	it("accepte un DPE déjà validé", () => {
		const result = parseDPE(sampleDPE("2.6"));

		expect(parseDPE(result)).toEqual(result);
	});

	it.each(["1", "1.1", "2.9", null, 2.6])(
		"rejette la version %s",
		(version) => {
			const data = sampleDPE("2.6");
			data.administratif["enum_version_id"] = version;

			expect(paths(failure(parseDPE, data))).toEqual(["enum_version_id"]);
		},
	);

	it("rejette une version absente", () => {
		const data = sampleDPE("2.6");
		delete data.administratif["enum_version_id"];

		expect(paths(failure(parseDPE, data))).toEqual(["enum_version_id"]);
	});

	it.each([null, undefined, "dpe", 1, [], {}, { administratif: null }])(
		"rejette %j sans lever d'erreur native",
		(data) => {
			expect(failure(parseDPE, data)).toBeInstanceOf(ValidationError);
		},
	);
});
