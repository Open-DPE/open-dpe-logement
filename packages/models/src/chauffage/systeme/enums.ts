import * as z from "zod";

export const TypeProgrammation = z.enum({
	absent: "absent",
	central_sans_minimum_temperature: "central_sans_minimum_temperature",
	central_avec_minimum_temperature: "central_avec_minimum_temperature",
	central_collectif_sans_detection_presence:
		"central_collectif_sans_detection_presence",
	central_collectif_avec_detection_presence:
		"central_collectif_avec_detection_presence",
	terminal_avec_minimum_temperature: "terminal_avec_minimum_temperature",
	terminal_avec_minimum_temperature_detection_presence:
		"terminal_avec_minimum_temperature_detection_presence",
});

export type TypeProgrammation = z.infer<typeof TypeProgrammation>;

export const TypeDistribution = z.enum({
	hydraulique: "hydraulique",
	aeraulique: "aeraulique",
});

export type TypeDistribution = z.infer<typeof TypeDistribution>;

export const Role = z.enum({
	base: "base",
	releve: "releve",
	appoint: "appoint",
});

export type Role = z.infer<typeof Role>;

export const TauxCharge = z.enum({
	"5": 5,
	"15": 15,
	"25": 25,
	"35": 35,
	"45": 45,
	"55": 55,
	"65": 65,
	"75": 75,
	"85": 85,
	"95": 95,
});

export type TauxCharge = z.infer<typeof TauxCharge>;
