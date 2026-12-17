import { getCartCount } from "../../lib/cart";
import { AccountNavbar } from "./AccountNavbar";

type ShopHeaderProps = {
  user?: {
    id?: string | null;
    name?: string | null;
    email?: string | null;
  } | null;
  name?: string | null;
  email?: string | null;
  cartCount?: number;
};

export async function ShopHeader({
  user,
  name,
  email,
  cartCount,
}: ShopHeaderProps) {
  // Si la page fournit déjà le compteur, on l'utilise ; sinon on le calcule.
  const count = cartCount ?? (await getCartCount(user?.id));

  return (
    <AccountNavbar
      name={user?.name ?? name}
      email={user?.email ?? email}
      cartCount={count}
    />
  );
}

export default ShopHeader;
