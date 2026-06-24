// Check what client-side JS chunks return and look for errors
const chunks = [
  'http://localhost:3001/_next/static/chunks/next-client_src_f1a6ba66._.js',
  'http://localhost:3001/_next/static/chunks/next-client_app_page_tsx_389905d9._.js',
];

for (const url of chunks) {
  try {
    const res = await fetch(url);
    const text = await res.text();
    // Look for error patterns
    const errors = text.match(/throw new Error\([^)]+\)|MODULE_NOT_FOUND|Cannot resolve|failed to resolve/gi);
    if (errors) {
      console.log(`\n=== ERRORS in ${url.split('/').pop()} ===`);
      errors.slice(0, 5).forEach(e => console.log('  ', e));
    }
  } catch (e) {
    console.log(`Failed to fetch ${url}: ${e.message}`);
  }
}

// Fetch the page and check RSC payload for errors
const pageRes = await fetch('http://localhost:3001');
const html = await pageRes.text();

// Extract RSC data chunks
const rscMatches = [...html.matchAll(/self\.__next_f\.push\(\[1,"((?:\\"|[^"])*?)"\]\)/g)];
console.log(`\n=== RSC Payload: ${rscMatches.length} chunks ===`);

// Look for error in RSC
const errorInRsc = html.match(/"error":\s*\{[^}]*\}/);
if (errorInRsc) {
  console.log('RSC ERROR:', errorInRsc[0]);
}

// Check if page has actual content or just loading
if (html.includes('Premium Website Templates')) {
  console.log('✓ Page content (hero) present in SSR');
}
if (html.includes('Loading...')) {
  console.log('⚠ Loading spinner present (Suspense fallback)');
}

// Check specific JS file that has page component
try {
  const pageChunkRes = await fetch('http://localhost:3001/_next/static/chunks/next-client_app_page_tsx_389905d9._.js');
  if (pageChunkRes.ok) {
    const pageChunkText = await pageChunkRes.text();
    console.log(`\n=== Page chunk size: ${pageChunkText.length} bytes ===`);
    // Check for import errors
    const importErrors = pageChunkText.match(/failed to resolve|can't resolve|module not found/gi);
    if (importErrors) console.log('IMPORT ERRORS:', importErrors);
  } else {
    console.log(`Page chunk returned ${pageChunkRes.status}`);
  }
} catch (e) {
  console.log('Page chunk fetch failed:', e.message);
}
