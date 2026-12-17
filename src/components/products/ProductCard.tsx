import Link from "next/link";

import { addToCart } from "../../../app/cart/actions";
import { formatPrice } from "../../lib/format";

type ProductCardProps = {
  product: {
    id: string;
    name: string;
    slug: string;
    priceCents: number;
    stock: number;
    imageUrl: string | null;
    category: { name: string };
  };
};

export function ProductCard({ product }: ProductCardProps) {
  const outOfStock = product.stock <= 0;

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-sm transition-shadow hover:shadow-md">
      <Link href={`/products/${product.slug}`} className="flex flex-col">
        <div className="aspect-square w-full overflow-hidden bg-muted">
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              Pas d&apos;image
            </div>
          )}
        </div>
        <div className="flex flex-col gap-1 px-4 pt-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            {product.category.name}
          </p>
          <h2 className="font-semibold">{product.name}</h2>
        </div>
      </Link>

      <div className="mt-auto flex flex-col gap-3 p-4 pt-3">
        <div className="flex items-center justify-between">
          <span className="font-medium">{formatPrice(product.priceCents)}</span>
          <span className="text-xs text-muted-foreground">
            {outOfStock ? "Rupture de stock" : `${product.stock} en stock`}
          </span>
        </div>

        <form action={addToCart.bind(null, product.id)}>
          <button
            type="submit"
            disabled={outOfStock}
            className="w-full rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {outOfStock ? "Indisponible" : "Ajouter au panier"}
          </button>
        </form>
      </div>
    </div>
  );
}
