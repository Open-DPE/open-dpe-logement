import { NonApplicable } from "../rules/common.js";
import { estApplicable } from "./condition.js";

export function maximum(...values: Array<number>): number;

export function maximum(...values: Array<NonApplicable>): NonApplicable;

export function maximum<T extends Array<number | NonApplicable>>(
	...values: T
): Resultat<T>;

export function maximum(
	...values: Array<number | NonApplicable>
): number | NonApplicable {
	const applicables = values.filter((v) => estApplicable(v));
	return applicables.length ? Math.max(...applicables) : NonApplicable;
}

export function minimum(...values: Array<number>): number;

export function minimum(...values: Array<NonApplicable>): NonApplicable;

export function minimum<T extends Array<number | NonApplicable>>(
	...values: T
): Resultat<T>;

export function minimum(
	...values: Array<number | NonApplicable>
): number | NonApplicable {
	const applicables = values.filter((v) => estApplicable(v));
	return applicables.length ? Math.min(...applicables) : NonApplicable;
}

export function moyenne(...values: Array<number | NonApplicable>): number {
	const applicables = values.filter((v) => estApplicable(v));
	const total = applicables.reduce((acc, val) => acc + val, 0);
	return applicables.length ? total / applicables.length : 0;
}

export function moyennePonderee(props: {
	values: Array<number | NonApplicable>;
	weights: Array<number | NonApplicable>;
}): number {
	const values = props.values.filter((v) => estApplicable(v));
	const weights = props.weights.filter((w) => estApplicable(w));

	if (0 === values.length) return 0;
	if (values.length !== weights.length) return 0;

	const w = weights.reduce((sum, weight) => sum + weight, 0);
	const s = values.reduce(
		(sum, value, index) => sum + value * weights[index]!,
		0,
	);
	return s / w;
}

export function somme(...values: Array<number | NonApplicable>): number {
	return values.filter((v) => estApplicable(v)).reduce((s, v) => s + v, 0);
}

export function produit(...values: Array<number | NonApplicable>): number {
	return values.filter((v) => estApplicable(v)).reduce((s, v) => s * v, 1);
}

type Interpolation = InterpolationLineaire | InterpolationBilineaire;

type InterpolationLineaire = {
	x: number;
	points: { x: number; y: number }[];
};

type InterpolationBilineaire = {
	x: number;
	y: number;
	points: { x: number; y: number; q: number }[];
};

export function interpolation(props: InterpolationLineaire): number;

export function interpolation(props: InterpolationBilineaire): number;

export function interpolation(props: Interpolation): number {
	return "y" in props
		? interpolationBilineaire(props.x, props.y, props.points)
		: interpolationLineaire(props.x, props.points);
}

function interpolationLineaire(
	x: number,
	points: { x: number; y: number }[],
): number {
	const match = points.find((point) => point.x === x);
	if (match) return match.y;

	if (points.length < 2)
		throw new Error("La liste des points doit contenir au moins deux valeurs.");

	const sorted = [...points].sort((a, b) => a.x - b.x);

	let i = sorted.findIndex((p) => p.x > x);
	if (i === -1) i = sorted.length - 1;
	if (i === 0) i = 1;

	const p0 = sorted[i - 1]!;
	const p1 = sorted[i]!;

	return p0.y + ((p1.y - p0.y) * (x - p0.x)) / (p1.x - p0.x);
}

function interpolationBilineaire(
	x: number,
	y: number,
	points: { x: number; y: number; q: number }[],
): number {
	const match = points.find((point) => point.x === x && point.y === y);
	if (match) return match.q;

	if (points.length < 4)
		throw new Error(
			"La liste des points doit contenir au moins quatre valeurs.",
		);

	const sortedXs = [...new Set(points.map((p) => p.x))].sort((a, b) => a - b);
	const sortedYs = [...new Set(points.map((p) => p.y))].sort((a, b) => a - b);

	let xi = sortedXs.findIndex((v) => v > x);
	if (xi === -1) xi = sortedXs.length - 1;
	if (xi === 0) xi = 1;
	const x1 = sortedXs[xi - 1]!;
	const x2 = sortedXs[xi]!;

	let yi = sortedYs.findIndex((v) => v > y);
	if (yi === -1) yi = sortedYs.length - 1;
	if (yi === 0) yi = 1;
	const y1 = sortedYs[yi - 1]!;
	const y2 = sortedYs[yi]!;

	const findQ = (px: number, py: number): number => {
		const p = points.find((pt) => pt.x === px && pt.y === py);
		if (!p)
			throw new Error(`Point (${px}, ${py}) absent de la grille d'abaque.`);
		return p.q;
	};

	const q11 = findQ(x1, y1);
	const q21 = findQ(x2, y1);
	const q12 = findQ(x1, y2);
	const q22 = findQ(x2, y2);

	let q = (((x2 - x) * (y2 - y)) / ((x2 - x1) * (y2 - y1))) * q11;
	q += (((x - x1) * (y2 - y)) / ((x2 - x1) * (y2 - y1))) * q21;
	q += (((x2 - x) * (y - y1)) / ((x2 - x1) * (y2 - y1))) * q12;
	q += (((x - x1) * (y - y1)) / ((x2 - x1) * (y2 - y1))) * q22;
	return q;
}

type ContientUnNombre<T extends ReadonlyArray<unknown>> = T extends readonly [
	infer Tete,
	...infer Reste,
]
	? [Tete] extends [number]
		? true
		: ContientUnNombre<Reste>
	: T extends readonly [...infer Debut, infer Fin]
		? [Fin] extends [number]
			? true
			: ContientUnNombre<Debut>
		: false;

type Resultat<T extends ReadonlyArray<number | NonApplicable>> =
	ContientUnNombre<T> extends true
		? number
		: T[number] extends NonApplicable
			? NonApplicable
			: number | NonApplicable;
