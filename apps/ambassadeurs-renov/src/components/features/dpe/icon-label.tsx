import { Enum, IconEnergie, IconUsage } from "@/components/web-components";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

interface Props {
  value: string;
}

/**
 * Icône dont le libellé s'affiche au clic (popover) : un tooltip au survol
 * n'est pas utilisable sur smartphone. Le libellé est aussi le nom accessible
 * du bouton (texte masqué).
 */
function IconLabel({ name, value, icon }: Props & { name: string; icon: React.ReactNode }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-md p-1 -m-1 align-middle outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {icon}
          <span className="sr-only"><Enum name={name} value={value} /></span>
        </button>
      </PopoverTrigger>
      <PopoverContent side="top" className="w-auto px-3 py-2">
        <Enum name={name} value={value} />
      </PopoverContent>
    </Popover>
  );
}

export function UsageIcon({ value }: Props) {
  return <IconLabel name="usage" value={value} icon={<IconUsage value={value} className="icon-primary" />} />;
}

export function EnergieIcon({ value }: Props) {
  return <IconLabel name="energie" value={value} icon={<IconEnergie value={value} className="icon-primary" />} />;
}
