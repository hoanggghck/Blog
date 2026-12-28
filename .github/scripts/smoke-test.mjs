// Usage: node smoke-test.mjs https://localhost
// Uses the website of docker-compose.prod.yml like a visitor does, only through the proxy. Stops at the first problem.
// Expects a new database with one category and one tag, because only an admin can add those.
const site = process.argv[2];
const title = 'A post of the smoke test';

/** Reads the whole answer, because one that is still open keeps this program from ending. */
const open = async (path, options) => {
  const answer = await fetch(new URL(path, site), { redirect: 'manual', ...options });
  return { status: answer.status, headers: answer.headers, body: Buffer.from(await answer.arrayBuffer()) };
};
const check = (what, ok) => {
  console.log(ok ? `ok: ${what}` : `::error title=Production setup::Not true: ${what}`);
  if (!ok) process.exit(1);
};

const insecure = await open(site.replace('https:', 'http:'));
check('http leads to https', insecure.status === 308 && insecure.headers.get('location').startsWith(site));

const register = await open('/api/register', {
  method: 'POST',
  headers: { 'content-type': 'application/json', origin: site },
  body: JSON.stringify({ username: 'visitor', email: 'visitor@blog.test', password: 'a-long-password' }),
});
check('a visitor can register', register.status === 201);
check('the session cookie needs https', /^refreshToken=.*; Secure/.test(register.headers.get('set-cookie')));

const form = new FormData();
const fields = { title, slug: 'smoke-test', content: '<p>Hello</p>', categoryId: 1, tagId: 1, status: 'published' };
for (const [name, value] of Object.entries(fields)) form.append(name, value);
form.append('thumbnail', new Blob([(await open('/favicon/favicon-96x96.png')).body]), 'cover.png');
const post = await open('/api/blog', {
  method: 'POST',
  headers: { authorization: `Bearer ${JSON.parse(register.body).result.accessToken}` },
  body: form,
});
check('a visitor can write a post with a cover', post.status === 201);

const page = await open('/blog');
const html = page.body.toString();
const cover = html.match(/https:[^"]+\/images\/[\w-]+\.webp/)?.[0];
check('browsers learn to use only https', page.headers.has('strict-transport-security'));
check('the page shows the post and its cover', html.includes(title) && cover?.startsWith(site));
check('the cover opens', (await open(cover)).headers.get('content-type') === 'image/webp');
check('the scripts of the page load', (await open(html.match(/\/_next\/static\/[^"]+\.js/)[0])).status === 200);
// When it cannot resize an image, Next.js answers with the original, here a PNG, and reports nothing.
const small = await open('/_next/image?url=%2Ffavicon%2Ffavicon-96x96.png&w=96&q=70', { headers: { accept: 'image/webp' } });
check('the frontend can resize an image', small.headers.get('content-type') === 'image/webp');
