const HOSTS = [
  /^fcm\.googleapis\.com$/,
  /^android\.googleapis\.com$/,
  /^updates\.push\.services\.mozilla\.com$/,
  /^[a-z0-9-]+\.push\.services\.mozilla\.com$/,
  /^[a-z0-9.-]*push\.apple\.com$/,
  /^[a-z0-9.-]+\.notify\.windows\.com$/,
];

export function isAllowedPushEndpoint(ep) {
  if (typeof ep !== 'string' || ep.length < 20 || ep.length > 700) return false;
  let u;
  try { u = new URL(ep); } catch (e) { return false; }
  if (u.protocol !== 'https:' || u.username || u.password || (u.port && u.port !== '443')) return false;
  return HOSTS.some((re) => re.test(u.hostname.toLowerCase()));
}
