const SOURCE_URL = 'https://sdsfef.my.canva.site/cyrilace-va';
const SOURCE_ORIGIN = 'https://sdsfef.my.canva.site';

function absolutizeHtmlUrls(html) {
  return html
    .replace(/\b(src|href|poster)=(["'])([^"']+)\2/gi, (match, attr, quote, value) => {
      if (
        /^(https?:|data:|mailto:|tel:|javascript:|#|\/\/)/i.test(value) ||
        value.startsWith('/site-patches') ||
        value === '/profile.png'
      ) {
        return match;
      }

      try {
        const absolute = new URL(value, SOURCE_URL).toString();
        return `${attr}=${quote}${absolute}${quote}`;
      } catch {
        return match;
      }
    })
    .replace(/url\((["']?)(\/[^"')]+)\1\)/gi, (match, quote, value) => {
      return `url(${quote}${SOURCE_ORIGIN}${value}${quote})`;
    });
}

function injectPatches(html) {
  const cssTag = '<link rel="stylesheet" href="/site-patches.css">';
  const jsTag = '<script src="/site-patches.js" defer></script>';

  if (!html.includes('/site-patches.css')) {
    html = html.replace(/<\/head>/i, `${cssTag}</head>`);
  }
  if (!html.includes('/site-patches.js')) {
    html = html.replace(/<\/body>/i, `${jsTag}</body>`);
  }
  return html;
}

function serverSideTextReplace(html) {
  return html.replace(/General Virtual Assistant/g, 'Admin VA');
}

exports.handler = async function handler() {
  try {
    const response = await fetch(SOURCE_URL, {
      headers: {
        'user-agent': 'Mozilla/5.0 (compatible; Netlify Function)',
        'accept': 'text/html,application/xhtml+xml'
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch source site: ${response.status} ${response.statusText}`);
    }

    let html = await response.text();
    html = absolutizeHtmlUrls(html);
    html = serverSideTextReplace(html);
    html = injectPatches(html);

    return {
      statusCode: 200,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'no-store'
      },
      body: html
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: {
        'content-type': 'text/html; charset=utf-8'
      },
      body: `<!doctype html>
<html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Website load error</title>
    <style>
      body { font-family: Arial, sans-serif; padding: 24px; line-height: 1.5; }
      .box { max-width: 720px; margin: 40px auto; border: 1px solid #ddd; border-radius: 12px; padding: 24px; }
      code { background: #f5f5f5; padding: 2px 6px; border-radius: 6px; }
    </style>
  </head>
  <body>
    <div class="box">
      <h1>Could not load the source website</h1>
      <p>The Netlify function was not able to fetch <code>${SOURCE_URL}</code>.</p>
      <p>Error: <code>${String(error.message).replace(/</g, '&lt;')}</code></p>
    </div>
  </body>
</html>`
    };
  }
};
