import { NonApplicable, isApplicable } from "../types.js";

export function moyenne(...values: Array<number | NonApplicable>): number {
	const applicables = values.filter((v) => isApplicable(v));
	const total = applicables.reduce((acc, val) => acc + val, 0);
	return applicables.length ? total / applicables.length : 0;
}

export function moyennePonderee(props: {
	values: Array<number | NonApplicable>;
	weights: Array<number | NonApplicable>;
}): number {
	if (props.values.length !== props.weights.length)
		throw new Error(
			`Moyenne pondérée : ${props.values.length} valeurs pour ${props.weights.length} poids.`,
		);

	// Les couples (valeur, poids) sont filtrés ensemble pour conserver leur
	// correspondance : un couple est écarté si l'un de ses membres est non applicable
	const couples = props.values
		.map((value, index) => ({ value, weight: props.weights[index]! }))
		.filter(
			(couple): couple is { value: number; weight: number } =>
				isApplicable(couple.value) && isApplicable(couple.weight),
		);

	if (0 === couples.length) return 0;

	const w = couples.reduce((sum, { weight }) => sum + weight, 0);
	if (0 === w)
		throw new Error("Moyenne pondérée : la somme des poids est nulle.");

	const s = couples.reduce((sum, { value, weight }) => sum + value * weight, 0);
	return s / w;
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
