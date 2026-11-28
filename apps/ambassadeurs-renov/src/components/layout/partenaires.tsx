import Action21Logo from "@svg/action21.svg";
import BTPCFAOccitanieLogo from "@svg/btp-cfa-occitanie.svg";
import CCCABTPLogo from "@svg/ccca-btp.svg";
import FresqueRenovationLogo from "@/assets/img/fresque-de-la-renovation.png";
import { cn } from "@/lib/utils";

interface Partenaire {
  nom: string;
  logo: string;
  largeur: string;
  url?: string;
}

const PARTENAIRES: Partenaire[] = [
  { nom: "Action 21", logo: Action21Logo, largeur: "w-[120px]", url: "https://action21.fr/" },
  { nom: "BTP CFA Occitanie", logo: BTPCFAOccitanieLogo, largeur: "w-[120px]", url: "https://www.btpcfa-occitanie.com/" },
  { nom: "CCCA BTP", logo: CCCABTPLogo, largeur: "w-[120px]", url: "https://www.ccca-btp.fr/" },
  { nom: "Fresque de la Rénovation", logo: FresqueRenovationLogo, largeur: "w-[160px]" },
];

/**
 * Une occurrence de la liste. `pr-12` reproduit l'écart entre deux logos après
 * le dernier : les deux occurrences mises bout à bout forment une boucle sans
 * à-coup lorsque le bandeau a défilé de la moitié de sa largeur.
 */
function Logos({ copie = false }: { copie?: boolean }) {
  return (
    <ul
      // La copie n'est qu'un artifice visuel : ignorée des lecteurs d'écran et du clavier
      aria-hidden={copie || undefined}
      className={cn("list flex shrink-0 items-center gap-12 pr-12", copie && "motion-reduce:hidden")}
    >
      {PARTENAIRES.map(({ nom, logo, largeur, url }) => {
        const image = <img src={logo} alt={nom} className={cn(largeur, "max-w-none")} />;
        return (
          <li key={nom} className="shrink-0">
            {url ? (
              <a href={url} target="_blank" rel="noopener noreferrer" tabIndex={copie ? -1 : undefined}>
                {image}
              </a>
            ) : (
              image
            )}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Logos des partenaires en bandeau défilant, estompé sur les bords. Le
 * défilement s'arrête au survol et au focus clavier ; si l'utilisateur limite
 * les animations, les logos sont simplement centrés, sur plusieurs lignes au besoin.
 */
export function Partenaires() {
  return (
    <div
      aria-label="Partenaires"
      role="region"
      className="group overflow-hidden py-6 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] motion-reduce:[mask-image:none]"
    >
      <div className="flex w-max animate-defilement items-center group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] motion-reduce:w-full motion-reduce:animate-none motion-reduce:justify-center motion-reduce:[&>ul]:flex-wrap motion-reduce:[&>ul]:justify-center motion-reduce:[&>ul]:gap-8 motion-reduce:[&>ul]:pr-0">
        <Logos />
        <Logos copie />
      </div>
    </div>
  );
}
