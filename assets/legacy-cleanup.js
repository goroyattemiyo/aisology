'use strict';
for (const key of ['aisology_gh_token', 'aisology_admin']) {
  try { localStorage.removeItem(key); } catch (_) {}
}
