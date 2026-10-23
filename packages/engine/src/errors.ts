export class ValeurForfaitaireError extends Error {
	constructor(props: object) {
		super(`Aucune valeur forfaitaire trouvée pour : ${JSON.stringify(props)}`);
		this.name = "ValeurForfaitaireError";
	}
}

export class TableInvalideError extends Error {
	constructor(table: string, cause: unknown) {
		super(`Table "${table}" non conforme à son schéma`, { cause });
		this.name = "TableInvalideError";
	}
}

export class ValeurNonApplicableError extends Error {
	constructor(context: object, scope?: object) {
		let message = `Valeur non applicable`;
		if (scope) {
			message += "\n";
			message += `Scope : ${JSON.stringify(scope)}`;
		}
		message += "\n";
		message += `Context : ${JSON.stringify(context)}`;

		super(message);
		this.name = "ValeurNonApplicableError";
	}
}

export class ValeurNonDefinieError extends Error {
	constructor(valeur: string, props: object) {
		super(`Valeur ${valeur} non définie pour : ${JSON.stringify(props)}`);
		this.name = "ValeurNonDefinieError";
	}
}
