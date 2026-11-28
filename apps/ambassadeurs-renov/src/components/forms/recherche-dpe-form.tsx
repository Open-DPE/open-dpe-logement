import { useState, type FormEvent, type MouseEvent } from "react";
import { toast } from "sonner";
import { SearchIcon } from "lucide-react";
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldError,
	FieldLabel,
	FieldTitle,
} from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Spinner } from "@/components/ui/spinner";
import { importeDiagnostic } from "@/handlers/importe-diagnostic";
import { type Adresse } from "@/services/search-adresse";
import { searchDPE, type DPE } from "@/services/search-dpe";
import { cn } from "@/lib/utils";
import { AdresseAutocomplete } from "./adresse-autocomplete";

interface Props {
	/** Appelé avec l'identifiant de la simulation créée (ou existante). */
	onSuccess: (identifiant: string) => void;
	/**
	 * Pleine hauteur : le formulaire occupe la hauteur de son parent, la liste
	 * des DPE prend l'espace restant et défile seule. Sinon, liste de hauteur
	 * limitée et pied collant (page qui défile, ex. l'accueil).
	 */
	plein?: boolean;
}

function formatDate(value: string): string {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return value;
	return date.toLocaleDateString("fr-FR");
}

export function RechercheDpeForm({ onSuccess, plein = false }: Props) {
	const [adresse, setAdresse] = useState<Adresse | null>(null);

	const [searchPending, setSearchPending] = useState(false);
	const [searchError, setSearchError] = useState<string>();
	const [results, setResults] = useState<Array<DPE>>();

	const [selectedNumero, setSelectedNumero] = useState<string>();
	const [selectionError, setSelectionError] = useState<string>();

	const [error, setError] = useState<string>();
	const [pending, setPending] = useState(false);

	function handleAdresseChange(value: Adresse | null) {
		setAdresse(value);
		setResults(undefined);
		setSelectedNumero(undefined);
		setSelectionError(undefined);
		setError(undefined);
	}

	async function handleSearch(e: MouseEvent) {
		e.preventDefault();

		if (!adresse) {
			setSearchError("Sélectionnez une adresse dans la liste de suggestions.");
			return;
		}

		setSearchPending(true);
		setSearchError(undefined);
		setSelectedNumero(undefined);
		setSelectionError(undefined);
		setError(undefined);

		try {
			const { results } = await searchDPE(adresse.properties.label);
			setResults(results);
		} catch (error) {
			setResults(undefined);
			toast.error(error instanceof Error ? error.message : "Erreur inconnue");
		} finally {
			setSearchPending(false);
		}
	}

	async function handleSubmit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();

		if (!selectedNumero) {
			setSelectionError("Sélectionnez un DPE dans la liste.");
			return;
		}

		setPending(true);

		const result = await importeDiagnostic(selectedNumero);
		setPending(false);

		if (result.success) {
			toast.success(result.message);
			onSuccess(result.identifiant);
		} else {
			toast.error(result.message);
		}
	}

	return (
		<div className={cn("flex flex-col gap-4", plein && "min-h-0 flex-1")}>
			<form onSubmit={handleSubmit} className={cn("flex flex-col gap-4", plein && "min-h-0 flex-1")}>
				<Field>
					<ButtonGroup>
						<AdresseAutocomplete
							className="flex-1 bg-white"
							onChange={handleAdresseChange}
						/>
						{/* Icône seule : même hauteur que le champ (44 px sur smartphone) */}
						<Button
							type="button"
							size="icon"
							aria-label={searchPending ? "Recherche en cours" : "Rechercher les DPE"}
							title="Rechercher les DPE"
							onClick={handleSearch}
							disabled={searchPending || !adresse}
						>
							{searchPending ? <Spinner /> : <SearchIcon />}
						</Button>
					</ButtonGroup>
					{searchError && (
						<FieldError className="mt-1">{searchError}</FieldError>
					)}
				</Field>

				{results && results.length === 0 && (
					<p className="text-sm text-muted-foreground">
						Aucun DPE trouvé pour cette adresse.
					</p>
				)}

				{results && results.length > 0 && (
					<Field className={cn(plein && "min-h-0 flex-1")}>
						{/* Liste à hauteur limitée, qui défile : le bouton Valider et
						    l'aide restent visibles sous la liste */}
						<RadioGroup
							className={cn(
								"relative overflow-y-auto overscroll-contain pr-1",
								plein ? "min-h-0 flex-1" : "max-h-[40dvh]",
							)}
							name="numero_dpe"
							required
							value={selectedNumero}
							onValueChange={(value: string) => {
								setSelectedNumero(value);
								setSelectionError(undefined);
							}}
						>
							{results.map((dpe) => (
								<FieldLabel
									key={dpe.numero_dpe}
									htmlFor={dpe.numero_dpe}
									className="bg-white"
								>
									<Field orientation="horizontal">
										<FieldContent>
											<FieldTitle className="select-text">
												{dpe.adresse_ban ?? dpe.adresse_complete_brut}
											</FieldTitle>
											{/* Texte sélectionnable (ex. copier le numéro) : le
											    composant Label l'interdit par défaut */}
											<FieldDescription className="select-text">
												DPE n° {dpe.numero_dpe} du{" "}
												{formatDate(dpe.date_etablissement_dpe)} <br />
												Type de bâtiment : {dpe.type_batiment}
											</FieldDescription>
										</FieldContent>
										<RadioGroupItem
											value={dpe.numero_dpe}
											id={dpe.numero_dpe}
										/>
									</Field>
								</FieldLabel>
							))}
						</RadioGroup>
						{selectionError && (
							<FieldError className="mt-1">{selectionError}</FieldError>
						)}
					</Field>
				)}

				{/* Pied du formulaire collé au-dessus de la barre de navigation : le
				    bouton Valider et l'aide restent visibles pendant le défilement
				    (marges négatives : pleine largeur de la carte) */}
				<div
					className={cn(
						"z-10 -mx-6 -mb-6 flex flex-col gap-3 rounded-b-xl border-t bg-card px-6 py-4",
						plein ? "mt-auto" : "sticky bottom-(--navbar-height)",
					)}
				>
					{error && <FieldError>{error}</FieldError>}

					{results && results.length > 0 && (
						<Button
							type="submit"
							className="w-full"
							disabled={pending || !selectedNumero}
						>
							{pending ? (
								<>
									<Spinner data-icon="inline-start" /> En cours...
								</>
							) : (
								"Valider"
							)}
						</Button>
					)}

					{/* Seule la méthode 3CL-DPE 2021 est supportée (DPE v2 et suivants) */}
					<p className="text-xs text-muted-foreground">
						Seuls les DPE établis depuis juillet 2021 sont proposés.
						Plusieurs DPE peuvent exister pour une même adresse : vérifiez le
						type de bâtiment et la date.
					</p>
				</div>
			</form>
		</div>
	);
}
