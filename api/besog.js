// Visits for the private dashboard at /besog/.
// Reads Vercel Web Analytics through Vercel's REST API, so the token never reaches the browser.
// Vercel environment variables:
//   VERCEL_ANALYTICS_TOKEN    an access token from vercel.com/account/tokens (required)
//   VERCEL_ANALYTICS_PROJECT  the project name or id (optional, default "stillwork")
//   VERCEL_ANALYTICS_TEAM     team id (optional, found automatically if left out)
// The route is behind Basic Auth in middleware.js.

export const config = { runtime: 'edge' };

const API = 'https://api.vercel.com';

function json(body, status = 200, cache = 'no-store') {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cache,
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
    },
  });
}

function isoDay(d) { return d.toISOString().slice(0, 10); }

export default async function handler() {
  const token = process.env.VERCEL_ANALYTICS_TOKEN;
  if (!token) return json({ error: 'missing_token' }, 503);
  const project = process.env.VERCEL_ANALYTICS_PROJECT || 'stillwork';

  const get = async (path, params, team) => {
    const url = new URL(API + path);
    for (const [k, v] of params) url.searchParams.append(k, v);
    if (team) url.searchParams.set('teamId', team);
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    const body = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, body };
  };

  // Hobby keeps one month of data: ask for the last 30 days, today included.
  const until = new Date();
  const since = new Date(until.getTime() - 29 * 864e5);
  const range = [['projectId', project], ['since', isoDay(since)], ['until', isoDay(until)]];
  const visits = (by, limit, team) =>
    get('/v1/query/web-analytics/visits/aggregate', [...range, ...by.map(b => ['by', b]), ['limit', String(limit)]], team);

  // Find the scope that owns the project: the one in the env, then none, then each team on the token.
  let team = process.env.VERCEL_ANALYTICS_TEAM || '';
  let probe = await visits(['day'], 100, team);
  if (!probe.ok && !team && (probe.status === 404 || probe.status === 403)) {
    const teams = await get('/v2/teams', [['limit', '20']]);
    for (const t of (teams.body.teams || [])) {
      const tryTeam = await visits(['day'], 100, t.id);
      if (tryTeam.ok) { team = t.id; probe = tryTeam; break; }
    }
  }
  if (!probe.ok) {
    return json({ error: 'vercel', status: probe.status, detail: probe.body?.error?.message || null }, 502);
  }

  const [paths, refs, countries, devices] = await Promise.all([
    visits(['day', 'requestPath'], 100, team),
    visits(['referrerHostname'], 10, team),
    visits(['country'], 8, team),
    visits(['deviceType'], 5, team),
  ]);
  // If the two-way breakdown is refused, fall back to totals per page without days.
  const pathRows = paths.ok ? paths.body.data : ((await visits(['requestPath'], 100, team)).body.data || []);

  const pick = (rows, key) => (rows || []).map(r => ({ key: r[key] ?? '', pageviews: r.pageviews || 0, visitors: r.visitors || 0 }));

  return json({
    since: isoDay(since),
    until: isoDay(until),
    fetchedAt: new Date().toISOString(),
    daily: (probe.body.data || []).map(r => ({ day: String(r.timestamp).slice(0, 10), pageviews: r.pageviews || 0, visitors: r.visitors || 0 })),
    paths: (pathRows || []).map(r => ({
      day: r.timestamp ? String(r.timestamp).slice(0, 10) : null,
      path: r.requestPath ?? '',
      pageviews: r.pageviews || 0,
      visitors: r.visitors || 0,
    })),
    referrers: refs.ok ? pick(refs.body.data, 'referrerHostname') : [],
    countries: countries.ok ? pick(countries.body.data, 'country') : [],
    devices: devices.ok ? pick(devices.body.data, 'deviceType') : [],
  }, 200, 'max-age=0, s-maxage=600, stale-while-revalidate=3600');
}
