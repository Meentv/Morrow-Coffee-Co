import { useFavouritesStore } from "../store/favourites.store";
import { IconHeart } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

/**
 * Heart toggle for saved favourites.
 *
 * Local-only by design (see the store). The accessible name always includes
 * the product and the current state, so the control is never a mystery to a
 * screen-reader user, and the pressed state is carried by aria-pressed rather
 * than by colour alone.
 */
export function FavouriteButton({
  id,
  name,
  className,
  size = "md",
}: {
  id: string;
  name: string;
  className?: string;
  size?: "sm" | "md";
}) {
  const ids = useFavouritesStore((state) => state.ids);
  const toggle = useFavouritesStore((state) => state.toggle);
  const active = ids.includes(id);

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? `Remove ${name} from saved favourites` : `Save ${name} to favourites`}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggle(id);
      }}
      className={cn(
        "grid place-items-center rounded-full border border-line bg-white/92 backdrop-blur-sm transition-colors hover:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        size === "sm" ? "size-8" : "size-9",
        active && "border-gold bg-gold text-espresso",
        className,
      )}
    >
      <span aria-hidden="true" className="leading-none">
        <IconHeart filled={active} className={size === "sm" ? "size-[15px]" : "size-[17px]"} />
      </span>
    </button>
  );
}
