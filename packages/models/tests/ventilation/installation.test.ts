import { describe, expect, it } from "vitest";

import {
	Installation,
	InstallationPerformance,
	InstallationNaturelle,
	InstallationMecanique,
	InstallationVMCDoubleFlux,
	InstallationPuitClimatique,
	InstallationMecaniqueAutres,
} from "../../src/ventilation/installation/types.js";

import {
	isVentilationNaturelle,
	isVentilationMecanique,
	isVentilationVMCDoubleFlux,
	isVentilationPuitClimatique,
	isVentilationMecaniqueAutres,
} from "../../src/ventilation/installation/guards.js";

import {
	INSTALLATION_NATURELLE,
	INSTALLATION_VMC_DOUBLE_FLUX,
	INSTALLATION_PUIT_CLIMATIQUE,
	INSTALLATION_MECANIQUE_AUTRES,
	withPerformance,
} from "./installation.fixtures.js";

describe("Fixtures valides", () => {
	it("INSTALLATION_NATURELLE valide InstallationNaturelle", () => {
		expect(
			InstallationNaturelle.safeParse(INSTALLATION_NATURELLE).success,
		).toBe(true);
		expect(Installation.safeParse(INSTALLATION_NATURELLE).success).toBe(true);
		expect(
			InstallationPerformance.safeParse(withPerformance(INSTALLATION_NATURELLE))
				.success,
		).toBe(true);
	});
	it("INSTALLATION_VMC_DOUBLE_FLUX valide InstallationVMCDoubleFlux", () => {
		expect(
			InstallationVMCDoubleFlux.safeParse(INSTALLATION_VMC_DOUBLE_FLUX).success,
		).toBe(true);
		expect(
			InstallationMecanique.safeParse(INSTALLATION_VMC_DOUBLE_FLUX).success,
		).toBe(true);
		expect(Installation.safeParse(INSTALLATION_VMC_DOUBLE_FLUX).success).toBe(
			true,
		);
		expect(
			InstallationPerformance.safeParse(
				withPerformance(INSTALLATION_VMC_DOUBLE_FLUX),
			).success,
		).toBe(true);
	});
	it("INSTALLATION_PUIT_CLIMATIQUE valide InstallationPuitClimatique", () => {
		expect(
			InstallationPuitClimatique.safeParse(INSTALLATION_PUIT_CLIMATIQUE)
				.success,
		).toBe(true);
		expect(
			InstallationMecanique.safeParse(INSTALLATION_PUIT_CLIMATIQUE).success,
		).toBe(true);
		expect(Installation.safeParse(INSTALLATION_PUIT_CLIMATIQUE).success).toBe(
			true,
		);
		expect(
			InstallationPerformance.safeParse(
				withPerformance(INSTALLATION_PUIT_CLIMATIQUE),
			).success,
		).toBe(true);
	});
	it("INSTALLATION_MECANIQUE_AUTRES valide InstallationMecaniqueAutres", () => {
		expect(
			InstallationMecaniqueAutres.safeParse(INSTALLATION_MECANIQUE_AUTRES)
				.success,
		).toBe(true);
		expect(
			InstallationMecanique.safeParse(INSTALLATION_MECANIQUE_AUTRES).success,
		).toBe(true);
		expect(Installation.safeParse(INSTALLATION_MECANIQUE_AUTRES).success).toBe(
			true,
		);
		expect(
			InstallationPerformance.safeParse(
				withPerformance(INSTALLATION_MECANIQUE_AUTRES),
			).success,
		).toBe(true);
	});
});

describe("Guards", () => {
	it("isVentilationNaturelle", () => {
		expect(isVentilationNaturelle(INSTALLATION_NATURELLE)).toBe(true);
		expect(isVentilationNaturelle(INSTALLATION_VMC_DOUBLE_FLUX)).toBe(false);
		expect(isVentilationNaturelle(INSTALLATION_PUIT_CLIMATIQUE)).toBe(false);
		expect(isVentilationNaturelle(INSTALLATION_MECANIQUE_AUTRES)).toBe(false);
	});
	it("isVentilationMecanique", () => {
		expect(isVentilationMecanique(INSTALLATION_VMC_DOUBLE_FLUX)).toBe(true);
		expect(isVentilationMecanique(INSTALLATION_PUIT_CLIMATIQUE)).toBe(true);
		expect(isVentilationMecanique(INSTALLATION_MECANIQUE_AUTRES)).toBe(true);
		expect(isVentilationMecanique(INSTALLATION_NATURELLE)).toBe(false);
	});
	it("isVentilationVMCDoubleFlux", () => {
		expect(isVentilationVMCDoubleFlux(INSTALLATION_VMC_DOUBLE_FLUX)).toBe(true);
		expect(isVentilationVMCDoubleFlux(INSTALLATION_NATURELLE)).toBe(false);
		expect(isVentilationVMCDoubleFlux(INSTALLATION_PUIT_CLIMATIQUE)).toBe(
			false,
		);
		expect(isVentilationVMCDoubleFlux(INSTALLATION_MECANIQUE_AUTRES)).toBe(
			false,
		);
	});
	it("isVentilationPuitClimatique", () => {
		expect(isVentilationPuitClimatique(INSTALLATION_PUIT_CLIMATIQUE)).toBe(
			true,
		);
		expect(isVentilationPuitClimatique(INSTALLATION_NATURELLE)).toBe(false);
		expect(isVentilationPuitClimatique(INSTALLATION_VMC_DOUBLE_FLUX)).toBe(
			false,
		);
		expect(isVentilationPuitClimatique(INSTALLATION_MECANIQUE_AUTRES)).toBe(
			false,
		);
	});
	it("isVentilationMecaniqueAutres", () => {
		expect(isVentilationMecaniqueAutres(INSTALLATION_MECANIQUE_AUTRES)).toBe(
			true,
		);
		expect(isVentilationMecaniqueAutres(INSTALLATION_NATURELLE)).toBe(false);
		expect(isVentilationMecaniqueAutres(INSTALLATION_VMC_DOUBLE_FLUX)).toBe(
			false,
		);
		expect(isVentilationMecaniqueAutres(INSTALLATION_PUIT_CLIMATIQUE)).toBe(
			false,
		);
	});
});
