const assert = require("node:assert/strict");
const { By } = require("selenium-webdriver");
const { dateOffset, today } = require("./api-fixture.cjs");

const route = "/painel-gestor/oficinas-ou-cursos";
const api = "/api/oficinas-ou-cursos";
const title = "Oficina de teste";
const dialog = '[role="dialog"]';
const checkbox = 'input[type="checkbox"]';
const cardAction = (tag, heading, action) => By.xpath(
    "//" + tag + "[.//*[self::h2 or self::h3][normalize-space(.)='" + heading + "']]" +
    "//*[self::button or self::a][normalize-space(.)='" + action + "']"
);

async function identify(b, scope) {
    await b.fill("CPF", "11144477735", scope);
    await b.nativeLabel("Data de nascimento", "1990-05-12", scope);
}

module.exports = [
    {
        name: "oficinas-publicas-inscricao-consulta-cancelamento",
        routes: ["/mainPage"],
        async run(b) {
            await b.go("/mainPage");
            await b.text(title);
            await b.gone(b.byText("Oficina de frequência"));
            for (const [event, action] of [["Oficina lotada", "Vagas esgotadas"], ["Oficina em andamento", "Inscrições encerradas"]]) {
                assert.equal(await (await b.visible(cardAction("article", event, action))).isEnabled(), false);
            }
            await b.text("3 disponíveis de 4");
            const subscribe = cardAction("article", title, "Inscrever-se");
            await b.click(subscribe);
            await identify(b, dialog);
            await b.fill("E-mail", "visitante@example.test", dialog);
            await b.tap("Confirmar inscrição");
            await b.text("Inscrição confirmada para Oficina de teste.");
            await b.text("2 disponíveis de 4");
            await b.click(subscribe);
            await identify(b, dialog);
            await b.fill("E-mail", "visitante@example.test", dialog);
            await b.tap("Confirmar inscrição");
            await b.text("Inscrição já existente.");
            await b.tap("Fechar");
            await identify(b, "#minhas-inscricoes");
            await b.tap("Consultar inscrições");
            await b.tap("Cancelar inscrição");
            await b.text("Inscrição cancelada.");
            await b.text("Nenhuma inscrição futura ou em andamento encontrada.");
            await b.gone(b.byText("2 disponíveis de 4"));
        },
    },
    {
        name: "gestor-listar-filtrar-criar-editar-e-remover-oficina",
        routes: [route, route + "/novo", route + "/[id]/editar"],
        async run(b) {
            await b.login("gestor");
            await b.tap("Gerenciar Oficinas ou Cursos");
            await b.url(route);
            b.routes.add(route);
            await b.text(title);
            const filtered = dateOffset(today, 3);
            await b.nativeLabel("Data", filtered);
            await b.tap("Filtrar");
            await b.request("GET", api + "?data=" + filtered);
            await b.gone(b.byText("Oficina com reagendamento"));
            await b.tap("Limpar filtros");
            await b.text("Oficina com reagendamento");
            await b.tap("Novo evento");
            await b.url(route + "/novo");
            b.routes.add(route + "/novo");
            await b.text("Novo evento");
            await b.fill("Título", "Curso Selenium");
            await b.click(b.css('div[role="combobox"]:has(+ input[name="tipo"])'));
            await b.tap("Curso");
            await b.fill("Descrição", "Uma atividade fictícia criada pela suíte.");
            await b.native('input[name="data"]', dateOffset(today, 7));
            await b.native('input[name="horaInicio"]', "08:00");
            await b.native('input[name="horaFim"]', "10:00");
            await b.fill("Local", "sala selenium");
            await b.fill("Instrutor", "Pessoa 1");
            await b.fill("Total de vagas", "16");
            await b.click(b.css('div[role="combobox"]:has(+ input[name="custo"])'));
            await b.tap("Gratuito");
            await b.tap("Salvar e publicar");
            await b.text("O instrutor deve conter apenas letras e espaços.");
            await b.fill("Instrutor", "Pessoa Teste");
            await b.tap("Salvar e publicar");
            await b.request("POST", api, ({ title, local, instrutor }) =>
                title === "Curso Selenium" && local === "SALA SELENIUM" && instrutor === "PESSOA TESTE");
            await b.url(route);
            await b.text("Curso Selenium");
            await b.click(cardAction("li", "Curso Selenium", "Editar"));
            await b.url(route + "/100/editar");
            b.routes.add(route + "/100/editar");
            await b.value('input[name="title"]', "Curso Selenium");
            await b.fill("Título", "Curso Selenium atualizado");
            await b.tap("Salvar e publicar");
            await b.url(route);
            await b.text("Curso Selenium atualizado");
            await b.navigate("/mainPage");
            await b.text("Curso Selenium atualizado");
            await b.navigate(route);
            await b.click(cardAction("li", "Curso Selenium atualizado", "Remover"));
            await b.tap("Remover evento");
            await b.text("Evento removido.");
            await b.gone(b.byText("Curso Selenium atualizado"));
        },
    },
    {
        name: "gestor-consultar-cancelar-inscritos-e-reagendar",
        routes: [route, route + "/[id]/editar"],
        async run(b) {
            await b.login("gestor");
            await b.menu("Oficinas", route);
            await b.click(cardAction("li", title, "Ver inscritos"));
            await b.text("inscrito@example.test");
            await b.tap("Cancelar inscrição");
            await b.request("DELETE", api + "/41/inscricoes/51");
            await b.text("Nenhuma inscrição.");
            await b.tap("Fechar");
            await b.navigate(route + "/41/frequencia");
            await b.text("Nenhuma inscrição para este evento.");
            await b.navigate(route + "/43/editar");
            await b.value('input[name="title"]', "Oficina com reagendamento");
            await b.native('input[name="horaInicio"]', "10:00");
            await b.tap("Salvar e publicar");
            await b.text("Confirmar reagendamento?");
            await b.tap("Voltar à edição");
            await b.value('input[name="horaInicio"]', "10:00");
            await b.tap("Salvar e publicar");
            await b.tap("Confirmar reagendamento");
            await b.request("PUT", api + "/43", ({ confirmacao, horaInicio }) =>
                confirmacao === "confirmacao-selenium" && horaInicio === "10:00");
            await b.url(route);
            await b.click(cardAction("li", "Oficina com reagendamento", "Ver inscritos"));
            await b.text("Nenhuma inscrição.");
        },
    },
    {
        name: "gestor-frequencia-buscar-marcar-salvar-exportar",
        routes: [route + "/[id]/frequencia"],
        async run(b) {
            await b.login("gestor");
            await b.navigate(route + "/41/frequencia");
            await b.text("inscrito@example.test");
            assert.equal(await (await b.visible(b.button("Marcar todos"))).isEnabled(), false);
            await b.navigate(route + "/42/frequencia");
            await b.text("Lista de frequência");
            await b.text("presente@example.test");
            await b.fill("Buscar por CPF ou e-mail", "111.444.777-35");
            await b.gone(b.byText("ausente@example.test"));
            await b.tap("Marcar todos");
            assert.equal(await (await b.visible(b.button("Exportar PDF"))).isEnabled(), false);
            await b.tap("Desmarcar todos");
            assert.equal(await (await b.driver.findElement(b.css(checkbox))).isSelected(), false);
            await b.click(b.css("label:has(" + checkbox + ")"));
            await b.tap("Salvar frequência");
            await b.text("Frequência salva com sucesso.");
            await b.request("PUT", api + "/42/frequencia", ({ inscricoes }) => inscricoes.length === 2 &&
                inscricoes.some(({ inscricaoId, presente }) => inscricaoId === 52 && presente) &&
                inscricoes.some(({ inscricaoId, presente }) => inscricaoId === 54 && !presente));
            await b.login("gestor");
            await b.navigate(route + "/42/frequencia");
            await b.text("presente@example.test");
            assert.equal(await (await b.driver.findElement(b.css(checkbox))).isSelected(), true);
            await b.tap("Exportar PDF");
            await b.download("frequencia-42.pdf", (data) => data.subarray(0, 5).toString() === "%PDF-" && data.length > 500);
        },
    },
    {
        name: "oficinas-bloquear-acesso-sem-perfil-gestor",
        routes: [],
        async run(b) {
            await b.login("caixa");
            for (const page of [route, route + "/novo", route + "/41/editar", route + "/42/frequencia"]) {
                await b.navigate(page, "/mainPage");
                await b.text("FICHAS PRESENCIAIS");
            }
            await b.go("/login");
            await b.go(route + "/novo", "/login");
            await b.visible(b.css('input[aria-label="Senha de acesso"]'));
        },
    },
];
