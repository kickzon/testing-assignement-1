import { useState } from "react";
import type { FormEvent } from "react";
import type { AlbumStatus, NewAlbum } from "../types/album";

interface AlbumFormProps {
  onSubmit: (album: NewAlbum) => Promise<void>;
  isSaving: boolean;
  initialAlbum?: NewAlbum;
}

function AlbumForm({ onSubmit, isSaving, initialAlbum }: AlbumFormProps) {
  const [title, setTitle] = useState(initialAlbum?.title ?? "");
  const [artist, setArtist] = useState(initialAlbum?.subtitle ?? "");
  const [genre, setGenre] = useState(initialAlbum?.category ?? "");
  const [status, setStatus] = useState<AlbumStatus>(initialAlbum?.status ?? "Want to listen");
  const [rating, setRating] = useState(initialAlbum?.rating == null ? "" : String(initialAlbum.rating));
  const [imageUrl, setImageUrl] = useState(initialAlbum?.imageUrl ?? "");
  const [date, setDate] = useState(initialAlbum?.date ?? "");
  const [notes, setNotes] = useState(initialAlbum?.notes ?? "");
  const initialTags = initialAlbum?.tags.join(", ") ?? "";
  const [tags, setTags] = useState(initialTags);
  const submitLabel = initialAlbum ? "Save changes" : "Add album";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsedTags = initialAlbum && tags === initialTags
      ? initialAlbum.tags
      : tags.split(",").map((tag) => tag.trim()).filter(Boolean);

    const newAlbum: NewAlbum = {
      title,
      subtitle: artist,
      category: genre,
      status,
      rating: rating === "" ? null : Number(rating),
      imageUrl,
      notes,
      tags: parsedTags,
      date: date === "" ? null : date,
    };

    await onSubmit(newAlbum);
  }

  return (
    <form className="album-form" onSubmit={handleSubmit}>
      <div className="form-field">
        <label htmlFor="title">Album title</label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={100}
          required
        />
      </div>

      <div className="form-field">
        <label htmlFor="artist">Artist</label>
        <input
          id="artist"
          type="text"
          value={artist}
          onChange={(event) => setArtist(event.target.value)}
          maxLength={100}
          required
        />
      </div>

      <div className="form-field">
        <label htmlFor="genre">Genre</label>
        <input
          id="genre"
          type="text"
          value={genre}
          onChange={(event) => setGenre(event.target.value)}
          maxLength={40}
          required
        />
      </div>

      <div className="form-field">
        <label htmlFor="status">Status</label>
        <select
          id="status"
          value={status}
          onChange={(event) => setStatus(event.target.value as AlbumStatus)}
        >
          <option value="Want to listen">Want to listen</option>
          <option value="Listening">Listening</option>
          <option value="Listened">Listened</option>
          <option value="Dropped">Dropped</option>
        </select>
      </div>

      <div className="form-field">
        <label htmlFor="rating">Rating</label>
        <select
          id="rating"
          value={rating}
          onChange={(event) => setRating(event.target.value)}
        >
          <option value="">Not rated</option>
          <option value="1">1/5</option>
          <option value="2">2/5</option>
          <option value="3">3/5</option>
          <option value="4">4/5</option>
          <option value="5">5/5</option>
        </select>
      </div>

      <div className="form-field">
        <label htmlFor="image-url">Cover image URL</label>
        <input
          id="image-url"
          type="url"
          value={imageUrl}
          onChange={(event) => setImageUrl(event.target.value)}
          placeholder="https://example.com/cover.jpg"
        />
      </div>

      <div className="form-field">
        <label htmlFor="date">Date listened</label>
        <input
          id="date"
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
        />
      </div>

      <div className="form-field">
        <label htmlFor="tags">Tags</label>
        <input
          id="tags"
          type="text"
          value={tags}
          onChange={(event) => setTags(event.target.value)}
          aria-describedby="tags-help"
        />
        <small className="field-help" id="tags-help">
          Separate tags with commas.
        </small>
      </div>

      <div className="form-field">
        <label htmlFor="notes">Notes</label>
        <textarea
          id="notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          maxLength={2000}
          rows={5}
        />
      </div>

      <button className="primary-button" type="submit" disabled={isSaving}>
        {isSaving ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}

export default AlbumForm;
