import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

try {
  await page.goto('http://localhost:3001', { waitUntil: 'networkidle', timeout: 30000 });
} catch (e) {}
await page.waitForTimeout(2000);

// Add item to cart by clicking cart button on a template card
const cartBtn = await page.$('button[aria-label="Add to cart"]');
if (cartBtn) {
  await cartBtn.click();
  await page.waitForTimeout(500);
}

// Go to checkout
await page.goto('http://localhost:3001/checkout', { waitUntil: 'networkidle', timeout: 30000 });
await page.waitForTimeout(2000);

await page.screenshot({ path: 'screenshot-checkout.png', fullPage: false });
console.log('Screenshot saved');
await browser.close();
