import api from './axios';

function gameJsonBody({ title, genre, platform, status, rating, review }) {
  const body = {
    title: title.trim(),
    genre,
    platform,
    status,
  };
  if (rating > 0) {
    body.rating = rating;
  }
  if (review?.trim()) {
    body.review = review.trim();
  }
  return body;
}

function appendGameFields(formData, { title, genre, platform, status, rating, review }) {
  formData.append('title', title.trim());
  formData.append('genre', genre);
  formData.append('platform', platform);
  formData.append('status', status);
  if (rating > 0) {
    formData.append('rating', String(rating));
  }
  if (review?.trim()) {
    formData.append('review', review.trim());
  }
}

function appendCover(formData, coverUri, coverMime) {
  const ext = coverMime.includes('png') ? 'png' : 'jpg';
  formData.append('cover_image', {
    uri: coverUri,
    type: coverMime,
    name: `cover.${ext}`,
  });
}

/** Create game — JSON when no cover (reliable on emulator); multipart when cover selected. */
export async function createGame(fields, coverUri, coverMime) {
  if (coverUri) {
    const formData = new FormData();
    appendGameFields(formData, fields);
    appendCover(formData, coverUri, coverMime);
    return api.post('/games', formData);
  }
  return api.post('/games', gameJsonBody(fields));
}

/** Update game — JSON unless a new cover file is uploaded. */
export async function updateGame(gameId, fields, { coverChanged, coverUri, coverMime }) {
  if (coverChanged && coverUri) {
    const formData = new FormData();
    formData.append('_method', 'PUT');
    appendGameFields(formData, fields);
    appendCover(formData, coverUri, coverMime);
    return api.post(`/games/${gameId}`, formData);
  }
  return api.put(`/games/${gameId}`, gameJsonBody(fields));
}
