function normalizeAlbumName(value) {
  const trimmed = (value || '').trim();
  return trimmed ? trimmed : 'General';
}

function buildAlbumGroups(items) {
  const groups = new Map();

  items.forEach((item) => {
    const album = normalizeAlbumName(item.album);
    const key = album.toLowerCase();
    if (!groups.has(key)) {
      groups.set(key, { album, items: [] });
    }
    groups.get(key).items.push(item);
  });

  return Array.from(groups.values())
    .sort((a, b) => {
      if (a.album === 'General') return 1;
      if (b.album === 'General') return -1;
      return a.album.localeCompare(b.album);
    });
}

async function getAlbums() {
  return dbGetAll('albums');
}

async function createAlbum(name) {
  const cleaned = normalizeAlbumName(name);
  const albums = await getAlbums();
  const existing = albums.find((album) => album.name.toLowerCase() === cleaned.toLowerCase());
  if (existing) return existing;
  const album = { id: niceId(), name: cleaned, createdAt: Date.now() };
  await dbPut('albums', album);
  return album;
}

async function renameAlbum(id, name) {
  const cleaned = normalizeAlbumName(name);
  const albums = await getAlbums();
  const existing = albums.find((album) => album.id !== id && album.name.toLowerCase() === cleaned.toLowerCase());
  if (existing) return null;
  const album = albums.find((item) => item.id === id);
  if (!album) return null;
  const updated = { ...album, name: cleaned, updatedAt: Date.now() };
  await dbPut('albums', updated);
  return updated;
}

async function deleteAlbum(id) {
  const albums = await getAlbums();
  const album = albums.find((item) => item.id === id);
  if (!album) return false;
  const pictures = await dbGetAll('pictures');
  const updates = pictures.filter((item) => normalizeAlbumName(item.album) === album.name);
  await Promise.all(updates.map((item) => {
    const updatedItem = { ...item, album: 'General' };
    return dbPut('pictures', updatedItem);
  }));
  await dbDelete('albums', id);
  return true;
}

if (typeof module !== 'undefined') {
  module.exports = { normalizeAlbumName, buildAlbumGroups, createAlbum, getAlbums, renameAlbum, deleteAlbum };
}
