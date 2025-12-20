const playwright = require('playwright');

(async () => {
  const browser = await playwright.chromium.launch();
  const page = await browser.newPage();

  // Capture console logs
  page.on('console', msg => {
    console.log('BROWSER:', msg.type(), msg.text());
  });

  // Capture errors
  page.on('pageerror', error => {
    console.log('PAGE ERROR:', error.message);
    console.log('Stack:', error.stack);
  });

  try {
    await page.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    console.log('Page loaded successfully');
  } catch (e) {
    console.log('LOAD ERROR:', e.message);
  }

  await browser.close();
})();
