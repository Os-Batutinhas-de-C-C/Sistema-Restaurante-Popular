const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const { join } = require("node:path");
const { Builder } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");
const { startFixture } = require("./api-fixture.cjs");
const { createBrowser, root, startFrontend } = require("./browser.cjs");
const scenarios = [...require("./restaurant-scenarios.cjs"), ...require("./workshop-scenarios.cjs")];

const output = join(root, "test-reports", "selenium");
const routePattern = (route) => new RegExp("^" + route.split("/").map((part) =>
    part.startsWith("[") ? "[^/]+" : part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
).join("/") + "$");

async function listRoutes(dir = join(root, "src", "app"), segments = []) {
    const routes = [];
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
        if (entry.isDirectory() && !entry.name.startsWith("_") && !entry.name.startsWith("@")) {
            const children = entry.name.startsWith("(") ? segments : [...segments, entry.name];
            routes.push(...await listRoutes(join(dir, entry.name), children));
        }
        if (entry.isFile() && /^page\.(js|jsx|ts|tsx)$/.test(entry.name)) routes.push("/" + segments.join("/"));
    }
    return [...new Set(routes)].sort();
}

async function run() {
    const selection = process.env.SELENIUM_FILTER;
    const routes = await listRoutes();
    const mappings = new Set(scenarios.flatMap(({ routes }) => routes));
    assert.deepEqual([...mappings].sort(), routes, "A lista de páginas mudou. Atualize os cenários do Selenium.");
    await fs.mkdir(output, { recursive: true });
    const evidence = await fs.mkdtemp(join(output, "execucao-"));
    const downloads = join(evidence, "downloads");
    await fs.mkdir(downloads);
    const results = [];
    const fixture = await startFixture();
    let frontend;
    let driver;
    let setupError;
    try {
        console.log("Iniciando Next.js com API de teste…");
        frontend = await startFrontend(fixture.origin);
        console.log("Iniciando Chrome em " + frontend.origin + "…");
        const options = new chrome.Options()
            .addArguments("--headless", "--window-size=1440,1000", "--lang=pt-BR", "--disable-background-networking")
            .setPageLoadStrategy("eager")
            .setUserPreferences({ "download.default_directory": downloads, "download.prompt_for_download": false });
        const builder = new Builder().forBrowser("chrome").setChromeOptions(options);
        if (process.env.CHROMEDRIVER_PATH) builder.setChromeService(new chrome.ServiceBuilder(process.env.CHROMEDRIVER_PATH));
        driver = await builder.build();
        await driver.manage().setTimeouts({ pageLoad: 60_000, script: 15_000 });
        await driver.sendDevToolsCommand("Emulation.setTimezoneOverride", { timezoneId: "America/Fortaleza" });
        for (const scenario of scenarios.filter(({ name }) => !selection || name.includes(selection))) {
            console.log("EXEC " + scenario.name);
            await driver.get("about:blank");
            fixture.reset();
            const browser = createBrowser(driver, frontend.origin, fixture, downloads);
            let failure;
            try {
                await driver.get(frontend.origin + "/login");
                await driver.executeScript("localStorage.clear(); sessionStorage.clear()");
                await driver.manage().deleteAllCookies();
                await scenario.run(browser);
                for (const route of scenario.routes) {
                    assert.ok([...browser.routes].some((visited) => routePattern(route).test(visited)), "Rota não verificada: " + route);
                }
                assert.deepEqual(fixture.errors, [], "Falhas na API de teste");
            } catch (cause) {
                const current = await driver.getCurrentUrl().catch(() => "indisponível");
                failure = cause.message + "\n  Página atual: " + current;
            }
            const status = failure ? "failed" : "passed";
            const screenshot = join(evidence, scenario.name + ".png");
            let screenshotError;
            try {
                await fs.writeFile(screenshot, await driver.takeScreenshot(), "base64");
            } catch (cause) {
                screenshotError = cause.message;
            }
            results.push({ name: scenario.name, status, routes: scenario.routes, error: failure, screenshot, screenshotError });
            console.log(status.toUpperCase() + " " + scenario.name + (failure ? "\n  " + failure : ""));
            await driver.manage().window().setRect({ width: 1440, height: 1000 });
        }
        assert.ok(results.length, "Nenhum cenário corresponde ao filtro.");
    } catch (cause) {
        setupError = cause.message;
        throw cause;
    } finally {
        try {
            if (driver) await driver.quit();
        } finally {
            try {
                if (frontend) await frontend.close();
            } finally {
                await fixture.close();
                if (frontend) await fs.writeFile(join(evidence, "next.log"), frontend.logs());
                const verified = new Set(results.filter(({ status }) => status === "passed").flatMap(({ routes }) => routes));
                const report = selection ? "report-filtered.json" : "report.json";
                await fs.writeFile(join(output, report), JSON.stringify({
                    generatedAt: new Date().toISOString(), routeCount: routes.length,
                    verifiedRouteCount: verified.size, unverifiedRoutes: routes.filter((route) => !verified.has(route)),
                    evidence, selection, setupError, results,
                }, null, 2) + "\n");
                console.log("Rotas verificadas: " + verified.size + "/" + routes.length);
            }
        }
    }
    const failed = results.filter(({ status }) => status === "failed").map(({ name }) => name);
    assert.deepEqual(failed, [], "Cenários com falha");
}

run().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
});
