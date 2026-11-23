import { Link } from "react-router-dom";
import { Album } from "@/types";

const AlbumGrid = ({ albums }: { albums: Album[] }) => (
  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
    {albums.map((album) => (
      <Link
        key={album._id}
        to={`/albums/${album._id}`}
        className="group rounded-md bg-zinc-800/40 p-4 transition-colors hover:bg-zinc-700/40"
      >
        <div className="mb-4 aspect-square overflow-hidden rounded-md shadow-lg">
          <img
            src={album.imageUrl}
            alt={album.title}
            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>
        <h3 className="mb-1 truncate font-medium">{album.title}</h3>
        <p className="truncate text-sm text-zinc-400">
          {album.artist} · {album.releaseYear}
        </p>
      </Link>
    ))}
  </div>
);

export default AlbumGrid;
