const { Builder, By, until } = require('selenium-webdriver');
const assert = require('assert');
const chrome = require('selenium-webdriver/chrome');
const firefox = require('selenium-webdriver/firefox');

const BROWSERS = ['chrome', 'firefox'];

describe('SauceDemo - Login & Sort With Test Hooks & Cross Browsers', function () {
  this.timeout(180000);

  const BASE_URL = 'https://www.saucedemo.com/';
  const USERNAME = 'standard_user';
  const PASSWORD = 'secret_sauce';

  async function doLogin(driver) {
    await driver.wait(until.elementLocated(By.css('[data-test="username"]')), 10000);
    await driver.findElement(By.css('[data-test="username"]')).sendKeys(USERNAME);
    await driver.findElement(By.css('[data-test="password"]')).sendKeys(PASSWORD);
    await driver.findElement(By.css('[data-test="login-button"]')).click();
    await driver.wait(until.urlContains('inventory.html'), 10000);
  }

  for (const browserName of BROWSERS) {
    describe(`Browser: ${browserName}`, function () {
      let driver;

      describe('Sukses Login: Login Auth', function () {
        //Test Hook: Untuk Cross Browser dengan beforeEach
        beforeEach(async function () {
          // Init driver
          if (browserName === 'chrome') {
            const options = new chrome.Options();
            options.addArguments('--incognito');
            driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();
          } else {
            const options = new firefox.Options();
            options.addArguments('-private');
            driver = await new Builder().forBrowser('firefox').setFirefoxOptions(options).build();
          }
          await driver.get(BASE_URL);
        });
        //Test Hook: afterEach
        afterEach(async function () {
          if (driver) await driver.quit();
        });

        it('Sukses Login', async function () {
          const title = await driver.getTitle();
          assert.strictEqual(title, 'Swag Labs');

          await doLogin(driver);

          const cart = await driver.findElement(By.css('[data-test="shopping-cart-link"]'));
          assert.ok(await cart.isDisplayed());
        });
      });

      describe('Product Page After Sukses Login: Urutkan Produk dari A-Z)', function () {
        //Test Hook: Untuk Cross Browser dan Pre-condition Login dengan beforeEach
        beforeEach(async function () {
          // Init driver
          if (browserName === 'chrome') {
            const options = new chrome.Options();
            options.addArguments('--incognito');
            driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();
          } else {
            const options = new firefox.Options();
            options.addArguments('-private');
            driver = await new Builder().forBrowser('firefox').setFirefoxOptions(options).build();
          }

          await driver.get(BASE_URL);
          await doLogin(driver);
        });

        afterEach(async function () {
          if (driver) await driver.quit();
        });

        it('Urutkan Produk dari A-Z', async function () {
          await driver.wait(until.elementsLocated(By.css('.inventory_item_name')), 10000);

          const dropdown = await driver.findElement(By.css('[data-test="product-sort-container"]'));
          await dropdown.click();
          await driver.findElement(By.css('option[value="az"]')).click();

          const els = await driver.findElements(By.css('.inventory_item_name'));
          const names = [];
          for (const el of els) names.push(await el.getText());

          const sorted = [...names].sort((a, b) => a.localeCompare(b));
          assert.deepStrictEqual(names, sorted);
        });
      });
    });
  }
});
