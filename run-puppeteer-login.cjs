const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.toString()));
  
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
  
  await new Promise(r => setTimeout(r, 1000));
  
  // Try to click on user dropdown
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const dropdown = btns.find(b => b.textContent.includes('SELECT GUEST'));
    if (dropdown) dropdown.click();
  });
  
  await new Promise(r => setTimeout(r, 500));
  
  // Select first user
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const testUser = btns.find(b => b.textContent.includes('Test'));
    if (testUser) testUser.click();
  });
  
  await new Promise(r => setTimeout(r, 500));
  
  // Enter password
  await page.type('input[type="password"]', 'password');
  
  // Click login
  await page.evaluate(() => {
    const loginBtn = document.querySelector('button[type="submit"]');
    if (loginBtn) loginBtn.click();
  });
  
  await new Promise(r => setTimeout(r, 2000));
  
  const bodyHTML = await page.evaluate(() => document.body.innerHTML);
  if (bodyHTML.includes('Something went wrong.')) {
    console.log("APP CRASHED ON LOGIN!");
  } else {
    console.log("APP RENDERED AFTER LOGIN:");
    console.log(bodyHTML.substring(0, 500));
  }
  
  await browser.close();
})();
