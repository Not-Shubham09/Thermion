const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

async function main() {
  console.log('🚀 Launching Edge browser with WebGL flags...');
  
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  
  const browser = await puppeteer.launch({
    executablePath: edgePath,
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--ignore-gpu-blocklist',
      '--enable-gpu-rasterization',
      '--enable-zero-copy',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-webgl',
      '--disable-gpu-sandbox',
      '--window-size=1280,800'
    ]
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  const consoleLogs = [];
  const errors = [];

  page.on('console', (msg) => {
    const text = msg.text();
    consoleLogs.push(`[${msg.type().toUpperCase()}] ${text}`);
    console.log(`[Browser ${msg.type().toUpperCase()}] ${text}`);
  });

  page.on('pageerror', (err) => {
    errors.push(`Page Error: ${err.message}`);
    console.error('❌ Page Error:', err.message);
  });

  page.on('requestfailed', (req) => {
    const text = `Failed request: ${req.url()} (${req.failure() ? req.failure().errorText : 'failed'})`;
    errors.push(text);
    console.error('❌ Request Failed:', text);
  });

  console.log('🌐 Navigating to http://localhost:3000/ ...');
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle2', timeout: 30000 });

  console.log('⏳ Waiting 5 seconds for WebGL 3D model rendering...');
  await new Promise((r) => setTimeout(r, 5000));

  const screenshotPath = path.join(__dirname, '../tesla_rendered_screenshot.png');
  await page.screenshot({ path: screenshotPath, fullPage: false });
  console.log('📸 Screenshot saved to:', screenshotPath);

  // Copy screenshot to artifacts directory
  const artifactsDir = 'C:\\Users\\HARDIK\\.gemini\\antigravity-ide\\brain\\c9d589be-9ebe-42d5-b890-302045f1a36e';
  if (fs.existsSync(artifactsDir)) {
    const artifactScreenshot = path.join(artifactsDir, 'tesla_rendered_screenshot.png');
    fs.copyFileSync(screenshotPath, artifactScreenshot);
    console.log('📸 Screenshot copied to artifacts:', artifactScreenshot);
  }

  console.log('\n================================================');
  console.log('📊 VERIFICATION SUMMARY');
  console.log('================================================');
  console.log('Total Console Logs Captured:', consoleLogs.length);
  console.log('Total Errors Detected:', errors.length);
  if (errors.length > 0) {
    console.log('Errors:', errors);
  }
  console.log('================================================\n');

  await browser.close();
}

main().catch((err) => {
  console.error('Fatal Script Error:', err);
  process.exit(1);
});
