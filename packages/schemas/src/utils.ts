export type Override<Type, NewType> = Omit<Type, keyof NewType> & NewType;

export type EnumValues<T> = T[keyof T];
