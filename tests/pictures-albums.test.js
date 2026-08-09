const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeAlbumName, buildAlbumGroups } = require('../public/js/pictures-albums.js');

test('normalizes album names and groups pictures by album', () => {
  const grouped = buildAlbumGroups([
    { id: '1', title: 'A', album: 'Sarah' },
    { id: '2', title: 'B', album: 'sarah' },
    { id: '3', title: 'C', album: '' },
    { id: '4', title: 'D' }
  ]);

  assert.equal(normalizeAlbumName('   Sarah   '), 'Sarah');
  assert.equal(normalizeAlbumName(''), 'General');
  assert.deepEqual(grouped[0], { album: 'Sarah', items: [
    { id: '1', title: 'A', album: 'Sarah' },
    { id: '2', title: 'B', album: 'sarah' }
  ]});
  assert.deepEqual(grouped[1], { album: 'General', items: [
    { id: '3', title: 'C', album: '' },
    { id: '4', title: 'D' }
  ]});
});
