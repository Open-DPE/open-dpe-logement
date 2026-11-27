import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Props<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: readonly { value: T; label: string }[];
}

/** Filtre d'un tableau par catégorie, défilant horizontalement sur smartphone. */
export function Filtre<T extends string>({ value, onChange, options }: Props<T>) {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as T)}>
      <TabsList variant="line" className="w-full h-auto justify-start overflow-x-auto pb-1.5">
        {options.map((option) => (
          <TabsTrigger key={option.value} value={option.value} className="flex-none py-2">
            {option.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
