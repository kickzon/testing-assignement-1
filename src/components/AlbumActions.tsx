import type { Album, NewAlbum } from "../types/album";
import AlbumForm from "./AlbumForm";

interface AlbumActionsProps {
  album: Album;
  isSaving: boolean;
  onUpdate: (changes: NewAlbum) => Promise<void>;
  onDelete: () => Promise<void>;
}

function AlbumActions({
  album,
  isSaving,
  onUpdate,
  onDelete,
}: AlbumActionsProps) {
  async function handleDelete() {
    const shouldDelete = window.confirm(
      `Are you sure you want to delete "${album.title}"?`,
    );

    if (shouldDelete) {
      await onDelete();
    }
  }

  return (
    <section className="album-actions">
      <details className="album-editor">
        <summary>Edit album</summary>
        <AlbumForm
          initialAlbum={album}
          isSaving={isSaving}
          onSubmit={onUpdate}
        />
      </details>

      <button
        className="danger-button"
        type="button"
        onClick={handleDelete}
        disabled={isSaving}
      >
        Delete album
      </button>
    </section>
  );
}

export default AlbumActions;
