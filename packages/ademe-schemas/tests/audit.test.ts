import { describe, expect, it } from "vitest";
import { audit, ValidationError } from "../src/index.js";
import { AUDIT_VERSIONS, sampleAudit, sampleAuditImmeuble } from "./samples.js";
import { failure, paths } from "./utils.js";

const { parseAudit } = audit;

const GUARDS = {
	"2.0": audit.isAuditv20,
	"2.1": audit.isAuditv21,
	"2.2": audit.isAuditv22,
	"2.3": audit.isAuditv23,
	"2.4": audit.isAuditv24,
	"2.5": audit.isAuditv25,
};

describe.each(AUDIT_VERSIONS)("parseAudit — version %s", (version) => {
	it("retient le schéma de la version déclarée", () => {
		const result = parseAudit(sampleAudit(version));

		expect(result.enum_version_audit_id).toBe(version);
		expect(result.administratif.enum_version_audit_id).toBe(version);
	});

	it("n'est reconnu que par la garde de sa version", () => {
		const result = parseAudit(sampleAudit(version));
		const guards = Object.values(GUARDS);

		expect(guards.filter((guard) => guard(result))).toEqual([GUARDS[version]]);
	});

	it("localise précisément les issues", () => {
		const data = sampleAudit(version);
		data.administratif["date_visite_auditeur"] = 12;
		data["dpe_immeuble"] = { logement_visite_collection: "x" };

		expect(paths(failure(parseAudit, data))).toEqual([
			"administratif.date_visite_auditeur",
			"dpe_immeuble.logement_visite_collection",
		]);
	});

	it("conserve dpe_immeuble", () => {
		const dpe_immeuble = sampleAuditImmeuble(version);
		const data = { ...sampleAudit(version), dpe_immeuble };

		expect(parseAudit(data).dpe_immeuble).toEqual(dpe_immeuble);
	});

	it.each([null, undefined])("accepte dpe_immeuble %s", (dpe_immeuble) => {
		const data = { ...sampleAudit(version), dpe_immeuble };

		expect(parseAudit(data).dpe_immeuble).toBe(dpe_immeuble);
	});
});

// Format variable selon les versions : 10 caractères admis jusqu'en v2.2
describe("parseAudit — numero_fiscal_local", () => {
	const build = (
		version: keyof typeof GUARDS,
		numero_fiscal_local: string,
	) => {
		const data = sampleAudit(version);
		Object.assign(data.administratif["geolocalisation"] as object, {
			numero_fiscal_local,
		});
		return data;
	};

	const PATH = "administratif.geolocalisation.numero_fiscal_local";

	it.each(["2.0", "2.1", "2.2"] as const)(
		"accepte 10 caractères en version %s",
		(version) => {
			const { geolocalisation } = parseAudit(
				build(version, "0123456789"),
			).administratif;

			expect(geolocalisation).toHaveProperty(
				"numero_fiscal_local",
				"0123456789",
			);
		},
	);

	it.each(["2.3", "2.4", "2.5"] as const)(
		"rejette 10 caractères en version %s",
		(version) => {
			const data = build(version, "0123456789");

			expect(paths(failure(parseAudit, data))).toEqual([PATH]);
		},
	);

	it.each(["2.0", "2.1", "2.2", "2.3", "2.4", "2.5"] as const)(
		"accepte 12 caractères, et non 11, en version %s",
		(version) => {
			const { geolocalisation } = parseAudit(
				build(version, "012345678901"),
			).administratif;

			expect(geolocalisation).toHaveProperty(
				"numero_fiscal_local",
				"012345678901",
			);
			expect(
				paths(failure(parseAudit, build(version, "01234567890"))),
			).toEqual([PATH]);
		},
	);
});

describe("parseAudit — discriminant", () => {
	it("ne modifie pas la donnée source", () => {
		const data = sampleAudit("2.5");
		parseAudit(data);

		expect(data).toEqual(sampleAudit("2.5"));
	});

	it("ignore un discriminant fourni à la racine", () => {
		const data = { ...sampleAudit("2.5"), enum_version_audit_id: "2.0" };

		expect(parseAudit(data).enum_version_audit_id).toBe("2.5");
	});

	it("accepte un audit déjà validé", () => {
		const result = parseAudit(sampleAudit("2.5"));

		expect(parseAudit(result)).toEqual(result);
	});

	it.each(["1.0", "1.1", "2.9", null, 2.5])(
		"rejette la version %s",
		(version) => {
			const data = sampleAudit("2.5");
			data.administratif["enum_version_audit_id"] = version;

			expect(paths(failure(parseAudit, data))).toEqual([
				"enum_version_audit_id",
			]);
		},
	);

	it("rejette une version absente", () => {
		const data = sampleAudit("2.5");
		delete data.administratif["enum_version_audit_id"];

		expect(paths(failure(parseAudit, data))).toEqual(["enum_version_audit_id"]);
	});

	it.each([null, undefined, "audit", 1, [], {}, { administratif: null }])(
		"rejette %j sans lever d'erreur native",
		(data) => {
			expect(failure(parseAudit, data)).toBeInstanceOf(ValidationError);
		},
	);
});
