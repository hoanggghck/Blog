// Usage: node smoke-test.mjs https://localhost [restored]
// Uses the website of docker-compose.prod.yml like a visitor does, only through the proxy. Stops at the first problem.
// Expects a new database with one category and one tag, because only an admin can add those.
// The second run, with "restored", signs in to the account of the first one and expects its post to be there too.
const [site, restored] = process.argv.slice(2);
const titles = restored ? ['The first post', 'The second post'] : ['The first post'];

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

const account = { email: 'visitor@blog.test', password: 'a-long-password' };
const session = await open(restored ? '/api/login' : '/api/register', {
  method: 'POST',
  headers: { 'content-type': 'application/json', origin: site },
  body: JSON.stringify(restored ? account : { username: 'visitor', ...account }),
});
check(`a visitor can ${restored ? 'sign in' : 'register'}`, session.status === 201);
check('the session cookie needs https', /^refreshToken=.*; Secure/.test(session.headers.get('set-cookie')));

const form = new FormData();
const [title] = titles.slice(-1);
const slug = title.toLowerCase().replaceAll(' ', '-');
const fields = { title, slug, content: '<p>Hello</p>', categoryId: 1, tagId: 1, status: 'published' };
for (const [name, value] of Object.entries(fields)) form.append(name, value);
form.append('thumbnail', new Blob([(await open('/favicon/favicon-96x96.png')).body]), 'cover.png');
const post = await open('/api/blog', {
  method: 'POST',
  headers: { authorization: `Bearer ${JSON.parse(session.body).result.accessToken}` },
  body: form,
});
check('a visitor can write a post with a cover', post.status === 201);

const page = await open('/blog');
const html = page.body.toString();
const covers = [...new Set(html.match(/https:[^"]+\/images\/[\w-]+\.webp/g))];
check('browsers learn to use only https', page.headers.has('strict-transport-security'));
check('the page shows every post', titles.every((name) => html.includes(name)) && covers.length === titles.length);
for (const cover of covers) {
  const image = await open(cover);
  check('a cover opens', cover.startsWith(site) && image.headers.get('content-type') === 'image/webp');
}
check('the scripts of the page load', (await open(html.match(/\/_next\/static\/[^"]+\.js/)[0])).status === 200);
// When it cannot resize an image, Next.js answers with the original, here a PNG, and reports nothing.
const small = await open('/_next/image?url=%2Ffavicon%2Ffavicon-96x96.png&w=96&q=70', { headers: { accept: 'image/webp' } });
check('the frontend can resize an image', small.headers.get('content-type') === 'image/webp');
