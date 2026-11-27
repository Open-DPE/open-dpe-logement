import { useStore } from "@nanostores/react";
import { $user } from "@/stores/user";

export const useUser = () => useStore($user);
