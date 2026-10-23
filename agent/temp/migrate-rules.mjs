// Migration des règles : (props: Props) → (ctx: Context, scope: Scope).
// Usage : node migrate-rules.mjs <racine engine> [--dry]
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.argv[2];
const DRY = process.argv.includes("--dry");
const RULES = join(ROOT, "src", "rules");
const EXCLUS = ["temp", "ecs"];

function files(dir) {
	return readdirSync(dir).flatMap((e) => {
		const p = join(dir, e);
		if (statSync(p).isDirectory()) return EXCLUS.includes(e) ? [] : files(p);
		return e.endsWith(".ts") ? [p] : [];
	});
}

/** Expression de type après `scope:` jusqu'au `;` (ou fin) de profondeur 0. */
function readType(text, start) {
	let depth = 0;
	for (let i = start; i < text.length; i++) {
		const c = text[i];
		if (c === "{" || c === "(" || c === "<" || c === "[") depth++;
		else if (c === "}" || c === ")" || c === ">" || c === "]") {
			if (depth === 0) return text.slice(start, i).trim();
			depth--;
		} else if (c === ";" && depth === 0) return text.slice(start, i).trim();
	}
	return text.slice(start).trim();
}

/** Déclaration `type Props = { … };` (accolades équilibrées). */
function findProps(src) {
	const start = src.search(/^type Props = \{/m);
	if (start < 0) return null;
	let depth = 0;
	for (let i = src.indexOf("{", start); i < src.length; i++) {
		if (src[i] === "{") depth++;
		else if (src[i] === "}" && --depth === 0) {
			const end = src[i + 1] === ";" ? i + 2 : i + 1;
			return { start, end, body: src.slice(src.indexOf("{", start) + 1, i) };
		}
	}
	return null;
}

const SIGNATURE_MULTILIGNE = /^([ \t]*)props: Props,(\r?\n)/gm;
const DESTRUCTURATION =
	/^[ \t]*const \{ (context, scope|context|scope) \} = props;\r?\n/gm;

const report = [];
for (const file of files(RULES)) {
	let src = readFileSync(file, "utf-8");
	if (!src.includes("props: Props")) continue;

	const props = findProps(src);
	if (!props) {
		report.push(`${file} : type Props introuvable`);
		continue;
	}
	const at = props.body.search(/\bscope\s*:/);
	const scope =
		at >= 0 ? readType(props.body, props.body.indexOf(":", at) + 1) : null;

	src =
		src.slice(0, props.start) +
		(scope ? `type Scope = ${scope};` : "") +
		src.slice(props.end);

	src = src.replaceAll(
		"(props: Props)",
		scope ? "(ctx: Context, scope: Scope)" : "(ctx: Context)",
	);
	src = src.replace(SIGNATURE_MULTILIGNE, (_, indent, eol) =>
		scope
			? `${indent}ctx: Context,${eol}${indent}scope: Scope,${eol}`
			: `${indent}ctx: Context,${eol}`,
	);
	src = src.replace(DESTRUCTURATION, "");
	src = src
		.replaceAll("props.context", "ctx")
		.replaceAll("props.scope", "scope");
	src = src.replace(/\bcontext\b/g, "ctx");

	const reste = src.match(/\bprops\b[^\r\n]*/g) ?? [];
	for (const r of reste) {
		report.push(`${file} : reste « ${r.trim().slice(0, 80)} »`);
	}

	if (!DRY) writeFileSync(file, src);
	report.push(
		`✓ ${file.slice(ROOT.length + 1)}${scope ? "" : " (règles globales)"}`,
	);
}
console.log(report.join("\n"));
