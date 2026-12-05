const assert = require("node:assert/strict");
const { spawn, execFile } = require("node:child_process");
const { readFile } = require("node:fs/promises");
const { join } = require("node:path");
const { stripVTControlCharacters } = require("node:util");
const { By, Key, error } = require("selenium-webdriver");
const { password } = require("./api-fixture.cjs");

const timeout = 15_000;
const root = join(__dirname, "../..");
const loginRoutes = { nutri: "/painel-nutricionista", caixa: "/painel-caixa", gestor: "/painel-gestor" };
const xpathText = (value) => 'concat("' + value.replaceAll('"', '",\'"\',"') + '","")';
const byText = (message) => By.xpath('//*[not(self::script or self::style) and contains(normalize-space(.), '
    + xpathText(message) + ') and not(*[contains(normalize-space(.), ' + xpathText(message) + ')])]');
const button = (label) => By.xpath('//*[self::button or self::a or @role="menuitem" or @role="option"]'
    + '[normalize-space(.)=' + xpathText(label) + ' or @aria-label=' + xpathText(label) + ']');

async function startFrontend(backendOrigin) {
    const env = { ...process.env, BACKEND_API_BASE_URL: backendOrigin, NEXT_TELEMETRY_DISABLED: "1" };
    delete env.NEXT_PRIVATE_DEV_DIR;
    const child = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "dev", "--turbopack",
        "--hostname", "127.0.0.1", "--port", "0"], { cwd: root, env, windowsHide: true });
    let logs = "";
    const exited = new Promise((resolve) => child.once("close", resolve));
    async function close() {
        if (!child.pid || child.exitCode !== null || child.signalCode !== null) return;
        if (process.platform === "win32") {
            const failure = await new Promise((resolve) => execFile("taskkill", ["/pid", String(child.pid), "/T", "/F"],
                { windowsHide: true }, resolve));
            if (failure && child.exitCode === null && child.signalCode === null) child.kill();
        } else child.kill("SIGTERM");
        await exited;
    }
    try {
        const origin = await new Promise((resolve, reject) => {
            const timer = setTimeout(() => reject(new Error("Next não iniciou em 60 segundos.")), 60_000);
            timer.unref();
            const capture = (chunk) => {
                logs += chunk.toString();
                const local = stripVTControlCharacters(logs).match(/Local:\s+(http:\/\/(?:127\.0\.0\.1|localhost):\d+)/);
                if (local && /Ready in/.test(logs)) {
                    clearTimeout(timer);
                    resolve(local[1]);
                }
            };
            child.stdout.on("data", capture);
            child.stderr.on("data", capture);
            child.once("error", reject);
            child.once("close", (code) => {
                clearTimeout(timer);
                reject(new Error("Next encerrou com código " + code + "."));
            });
        });
        return { origin, close, logs: () => logs };
    } catch (cause) {
        await close();
        throw new Error(cause.message + "\n" + logs, { cause });
    }
}

function createBrowser(driver, origin, fixture, downloads) {
    const routes = new Set();
    const css = By.css;
    const wait = (predicate, description) => driver.wait(predicate, timeout, description);

    async function findVisible(locator, clickable = false) {
        for (const element of await driver.findElements(locator)) {
            try {
                if (await element.isDisplayed() && (!clickable || await element.isEnabled())) return element;
            } catch (cause) {
                if (!(cause instanceof error.StaleElementReferenceError)) throw cause;
            }
        }
        return false;
    }

    const visible = (locator) => wait(() => findVisible(locator), "Elemento visível: " + locator);
    const gone = (locator) => wait(async () => !(await findVisible(locator)), "Elemento ainda visível: " + locator);
    const click = (locator) => wait(async () => {
        const element = await findVisible(locator, true);
        if (!element) return false;
        try {
            await driver.executeScript("arguments[0].scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})", element);
            await element.click();
            return true;
        } catch (cause) {
            if (cause instanceof error.StaleElementReferenceError || cause instanceof error.ElementClickInterceptedError ||
                cause instanceof error.ElementNotInteractableError) return false;
            throw cause;
        }
    }, "Elemento clicável: " + locator);
    const url = (route) => wait(async () => new URL(await driver.getCurrentUrl()).pathname === route, "URL esperada: " + route);
    const go = async (route, expected = route) => {
        await driver.get(origin + route);
        await url(expected);
        routes.add(route);
    };
    // The application intentionally keeps its session in memory. Use client
    // navigation to exercise protected URLs that are absent from the menu.
    const navigate = async (route, expected = route) => {
        await wait(() => driver.executeScript("return typeof window.next?.router?.push === 'function'"), "Roteador do Next");
        await driver.executeScript("window.next.router.push(arguments[0])", route);
        await url(expected);
        routes.add(route);
    };
    const text = (message) => visible(byText(message));

    async function label(name, scope = "body") {
        const selector = scope + " label";
        return wait(async () => {
            for (const element of await driver.findElements(css(selector))) {
                if ((await element.getText()).trim().replace(/\s*\*$/, "") !== name) continue;
                const target = await element.getAttribute("for");
                if (target) {
                    const field = await findVisible(By.id(target));
                    if (field) return field;
                }
            }
            return false;
        }, "Campo: " + name);
    }

    async function fillField(element, value) {
        await element.sendKeys(Key.chord(Key.CONTROL, "a"), Key.BACK_SPACE, value);
    }

    async function nativeField(element, value) {
        await driver.executeScript(function (field, nextValue) {
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(field, nextValue);
            field.dispatchEvent(new Event("input", { bubbles: true }));
            field.dispatchEvent(new Event("change", { bubbles: true }));
        }, element, value);
    }

    async function login(role, secret = password, email = role + "@example.test") {
        await go("/login");
        await fillField(await visible(css('input[type="email"]')), email);
        await fillField(await visible(css('input[type="password"]')), secret);
        await click(button("ENTRAR"));
        await url(loginRoutes[role]);
        routes.add(loginRoutes[role]);
    }

    return {
        routes, driver, css, button, byText, go, navigate, url, text, visible, gone, click, wait, label, login,
        async menu(name, destination) {
            await click(button("Abrir menu"));
            await click(button(name));
            await url(destination);
            routes.add(destination);
        },
        tap: (name) => click(button(name)),
        fill: async (name, value, scope) => fillField(await label(name, scope), value),
        fillCss: async (selector, value) => fillField(await visible(css(selector)), value),
        native: async (selector, value) => nativeField(await visible(css(selector)), value),
        nativeLabel: async (name, value, scope) => nativeField(await label(name, scope), value),
        escape: () => driver.actions().sendKeys(Key.ESCAPE).perform(),
        value: async (selector, expected) => wait(async () => (
            await (await visible(css(selector))).getProperty("value") === expected
        ), "Valor esperado em " + selector + ": " + expected),
        request: (method, urlPath, check = () => true) => wait(() => fixture.requests.find((request) =>
            request.method === method && request.url === urlPath && check(request.body)), method + " " + urlPath),
        async download(filename, verify) {
            const content = await wait(() => readFile(join(downloads, filename)).catch((cause) => {
                if (cause.code === "ENOENT" || cause.code === "EBUSY") return false;
                throw cause;
            }), "Download: " + filename);
            assert.ok(verify(content), "Conteúdo inválido: " + filename);
        },
    };
}

module.exports = { root, startFrontend, createBrowser };
