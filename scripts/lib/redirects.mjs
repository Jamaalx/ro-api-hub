// Rebuilt sites often answer every old address with a redirect to "/". The status is 200, the content is gone.
const isHome = (u) => /^\/(index\.\w+|ro|en)?\/?$/i.test(u.pathname) && !u.search && !u.hash;
export function redirectedHome(from, to) {
  if (!to || to === from) return false;
  try { return !isHome(new URL(from)) && isHome(new URL(to)); } catch { return false; }
}
