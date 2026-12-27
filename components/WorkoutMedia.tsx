import type { Workout } from "../lib/training/types";

type WorkoutMediaProps = { workout: Workout; canPlayVideos?: boolean };

/** Photos and videos load straight from Hevy. With several, the next one peeks in to show they swipe. */
export function WorkoutMedia({ workout, canPlayVideos = false }: WorkoutMediaProps) {
  const { media, title } = workout;
  if (media.length === 0) return null;

  const itemClass = `aspect-square shrink-0 snap-center bg-control object-cover ${media.length > 1 ? "w-[88%]" : "w-full"}`;
  return (
    <div className="flex snap-x snap-mandatory gap-1 overflow-x-auto">
      {media.map(({ type, url, thumbnail_url }, position) => {
        const label = `${type === "video" ? "Video" : "Photo"} ${position + 1} from ${title}`;
        return type === "video" && canPlayVideos ? (
          <video key={url} src={url} poster={thumbnail_url} controls playsInline preload="none" aria-label={label} className={itemClass} />
        ) : (
          <img
            key={url}
            src={type === "video" ? thumbnail_url : url}
            alt={label}
            loading="lazy"
            referrerPolicy="no-referrer"
            className={itemClass}
          />
        );
      })}
    </div>
  );
}
