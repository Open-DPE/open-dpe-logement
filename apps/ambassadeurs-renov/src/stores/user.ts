import { persistentAtom } from "@nanostores/persistent";
import { DEFAULT_USER, type User, decodeUser } from "@/models/user";

/** Clé de sauvegarde d'une donnée illisible, avant qu'elle ne soit écrasée. */
const SAUVEGARDE = "user-illisible";

/**
 * Store persistant (localStorage). Les simulations non conformes sont
 * écartées une à une. Une donnée d'une autre version (ancien store, ou
 * version plus récente ouverte dans un autre onglet) est sauvegardée telle
 * quelle avant d'être remplacée par le store par défaut.
 */
export const $user = persistentAtom<User>("user", DEFAULT_USER, {
	encode: JSON.stringify,
	decode: (value) => {
		const user = decodeUser(value);
		if (!user) {
			try {
				localStorage.setItem(SAUVEGARDE, value);
			} catch {
				// Stockage indisponible ou plein : rien à sauvegarder
			}
			return DEFAULT_USER;
		}
		return user;
	},
});

/**
 * Applique une transformation immuable au store : nanostores ne notifie ses
 * abonnés que si la valeur est remplacée.
 */
export function updateUser(update: (user: User) => User): void {
	$user.set(update($user.get()));
}
