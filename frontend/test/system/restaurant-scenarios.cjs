const assert = require("node:assert/strict");
const { password, monday, today, dateOffset } = require("./api-fixture.cjs");

const publicPage = "/mainPage";
const menus = "/painel-nutricionista-cardapio";
const reports = "/painel-nutricionista-relatorios";
const reportAlias = "/painel-nutricionista-relatorio";
const manageMenu = menus + "/gerenciar/";
const stock = "/painel-nutricionista-estoque";
const messages = "/painel-nutricionista-mensagens";
const news = "/painel-nutricionista-noticias";
const loginForm = 'input[aria-label="Senha de acesso"]';
const dialog = '[role="dialog"]';
const calendarDay = (b, date) => b.css('[data-day="' + date + '"]:not([data-outside]) button');

async function selectOtherPeriod(b, trigger = b.button("Abrir seletor de período")) {
    const [firstDay, lastDay] = Number(today.slice(-2)) <= 15 ? ["25", "26"] : ["05", "06"];
    const month = today.slice(0, 8);
    await b.click(trigger);
    const first = calendarDay(b, month + firstDay);
    if (!(await b.driver.findElements(first)).length) await b.click(b.css(".rdp-button_next"));
    await b.click(first);
    await b.click(calendarDay(b, month + lastDay));
    await b.escape();
}

module.exports = [
    {
        name: "portal-publico-acessibilidade",
        routes: ["/", publicPage],
        async run(b) {
            await b.go("/", publicPage);
            await b.go(publicPage);
            await b.text("FICHAS PRESENCIAIS");
            await b.visible(b.css('[data-testid="fichas-restantes"]'));
            await b.text("capacidade total: 300");
            await b.visible(b.css('[aria-label="Proporção de fichas restantes da capacidade diária"][aria-valuenow="71"]'));
            await b.text("Frango de teste");
            await b.click(b.css('.cardapioDias [role="tab"]:nth-child(2)'));
            await b.text("Frango de teste 2");
            await b.text("Aviso do Selenium");
            await b.tap("Próxima");
            await b.visible(b.css('.slide.active[aria-hidden="false"]'));
            assert.match(await (await b.visible(b.css(".slide.active"))).getText(), /Segundo aviso fictício/);
            await b.text("Oficina de teste");
            await b.tap("Expandir");
            await b.visible(b.css('#orientacao button[aria-expanded="true"]'));
            await b.tap("Recolher");
            await b.text("LOCALIZAÇÃO & ATENDIMENTO");
            const maps = await b.visible(b.button("ABRIR NO GOOGLE MAPS"));
            assert.match(await maps.getAttribute("href"), /^https:\/\/www\.google\.com\/maps\//);
            await b.tap("Mostrar barra de acessibilidade");
            await b.tap("Diminuir tamanho da fonte");
            assert.equal(await (await b.visible(b.button("Diminuir tamanho da fonte"))).getAttribute("aria-pressed"), "true");
            await b.tap("Restaurar tamanho da fonte");
            await b.tap("Aumentar tamanho da fonte");
            assert.equal(await (await b.visible(b.button("Aumentar tamanho da fonte"))).getAttribute("aria-pressed"), "true");
            await b.tap("Restaurar tamanho da fonte");
            await b.tap("Alto contraste");
            await b.driver.navigate().refresh();
            await b.tap("Mostrar barra de acessibilidade");
            await b.wait(async () => (await (await b.visible(b.button("Alto contraste"))).getAttribute("aria-pressed")) === "true", "Contraste persistido");
            await b.tap("Ocultar barra de acessibilidade");
            await b.gone(b.button("Alto contraste"));
            await b.tap("Mostrar barra de acessibilidade");
            await b.tap("Alto contraste");
            await b.driver.manage().window().setRect({ width: 360, height: 850 });
            await b.text("FICHAS PRESENCIAIS");
            await b.visible(b.button("Aumentar tamanho da fonte"));
        },
    },
    {
        name: "login-perfis-e-recuperacao",
        routes: ["/login", "/painel-caixa", "/painel-nutricionista", "/painel-gestor"],
        async run(b) {
            await b.go("/painel-caixa", "/login");
            await b.visible(b.css(loginForm));
            await b.fillCss('input[type="email"]', "caixa@example.test");
            await b.fillCss(loginForm, "senha-inválida");
            await b.tap("Mostrar senha");
            assert.equal(await (await b.visible(b.css(loginForm))).getAttribute("type"), "text");
            await b.tap("Ocultar senha");
            await b.tap("ENTRAR");
            await b.text("E-mail ou senha inválidos.");
            await b.tap("RECUPERAR SENHA");
            await b.text("Recuperação de Acesso");
            await b.fillCss('input[aria-label="E-mail de Recuperação"]', "caixa@example.test");
            await b.tap("ENVIAR LINK");
            await b.gone(b.css(dialog));
            await b.text("A recuperação de senha ainda não está disponível.");
            await b.login("caixa");
            await b.text("Contagem de Fichas");
            await b.navigate("/painel-gestor", publicPage);
            await b.text("FICHAS PRESENCIAIS");
            await b.login("nutri");
            await b.text("Painel da Nutricionista");
            await b.login("gestor");
            await b.text("Painel Gestor");
            await b.text("DESPERDÍCIO DO DIA");
            await b.tap("Atualizar indicadores");
            await b.visible(b.button("Gerenciar Oficinas ou Cursos"));
            await b.navigate(stock, publicPage);
            await b.text("FICHAS PRESENCIAIS");
            await b.login("gestor");
            await b.menu("Sair", publicPage);
            await b.navigate("/painel-gestor", "/login");
        },
    },
    {
        name: "caixa-registra-e-publico-consulta",
        routes: ["/painel-caixa"],
        async run(b) {
            await b.login("caixa");
            await b.visible(b.css('[aria-label="Capacidade diária de fichas entregues"]'));
            await b.tap("Atualizar contagem de fichas");
            await b.fill("Total de fichas vendidas hoje", "300");
            await b.tap("SALVAR TOTAL");
            await b.text("Total de fichas atualizado com sucesso.");
            await b.text("Limite de 300 fichas atingido hoje.");
            await b.request("PUT", "/api/fichas/hoje", ({ entregues }) => entregues === 300);
            await b.go(publicPage);
            await b.visible(b.css('[data-testid="fichas-restantes"]'));
            await b.wait(async () => (await (await b.visible(b.css('[data-testid="fichas-restantes"]'))).getText()) === "0", "Nenhuma ficha restante");
        },
    },
    {
        name: "nutricionista-status-impacto-e-desperdicio",
        routes: ["/painel-nutricionista"],
        async run(b) {
            await b.login("nutri");
            await b.text("Painel da Nutricionista");
            await b.tap("Fechar restaurante");
            await b.text("Confirmar fechamento do restaurante?");
            await b.tap("Confirmar");
            await b.tap("Abrir restaurante");
            await b.tap("Cancelar");
            await b.request("PUT", "/api/status-restaurante", ({ aberto }) => aberto === false);
            await b.text("1.321");
            await b.fill("Total de refeições servidas", "1544");
            await b.tap("Salvar total");
            await b.request("PUT", "/api/impacto-restaurante", ({ refeicoesServidas }) => refeicoesServidas === 1544);
            await b.text("1.544");
            await b.tap("Editar desperdício do dia");
            const field = await b.label("Desperdício (kg)");
            if (await field.isEnabled()) {
                await b.fill("Desperdício (kg)", "12");
                await b.tap("Registrar Desperdício");
                const index = new Date(today + "T12:00:00Z").getUTCDay() - 1;
                await b.request("PUT", "/api/semanas/" + monday, ({ desperdicio }) => desperdicio[index] === 12);
            } else {
                await b.text("O registro de desperdício está disponível de segunda a sexta-feira.");
                await b.tap("Cancelar");
            }
            await b.go(publicPage);
            await b.text("Fechado");
            await b.text("1.544");
        },
    },
    {
        name: "cardapios-visualizar-editar-copiar-e-gerar",
        routes: [menus, manageMenu + "[data]"],
        async run(b) {
            await b.login("nutri");
            await b.menu("Cardápio", menus);
            await b.text("Frango de teste 1");
            await b.tap("Visualizar cardápio de Segunda-feira");
            await b.visible(b.css(dialog));
            await b.text("630");
            await b.tap("Fechar");
            await b.tap("Gerar cardápio da semana selecionada");
            await b.text("Cardápio da semana gerado com sucesso.");
            await b.request("POST", "/api/semanas/" + monday + "/gerar");
            await b.tap("Editar cardápio de Segunda-feira");
            await b.url(manageMenu + monday);
            b.routes.add(manageMenu + monday);
            await b.value('input[name="pratoProteico"]', "Sugestão de teste 1");
            await b.tap("Copiar Do Histórico");
            const copyDay = dateOffset(monday, 1);
            await b.tap("Abrir período do histórico");
            if (copyDay.slice(0, 7) !== today.slice(0, 7)) {
                await b.click(b.css(copyDay < today ? ".rdp-button_previous" : ".rdp-button_next"));
            }
            await b.click(calendarDay(b, copyDay));
            await b.escape();
            await b.fill("Pesquisar", "Sugestão de teste");
            await b.tap("Pesquisar");
            await b.click(b.css(dialog + ' label:has(input[type="radio"][value="' + copyDay + '"])'));
            await b.tap("Selecionar Cardápio");
            await b.value('input[name="pratoProteico"]', "Sugestão de teste 2");
            await b.fillCss('input[name="pratoProteico"]', "Refeição editada no Selenium");
            await b.tap("Salvar Cardápio");
            await b.text("Cardápio já salvo com sucesso.");
            await b.request("PUT", "/api/semanas/" + monday, ({ cardapio }) => cardapio[0]?.proteina === "Refeição editada no Selenium");
            await b.tap("Voltar ao painel");
            await b.url(menus);
            await b.text("Refeição editada no Selenium");
            await b.tap("Ver período anterior");
            await b.text("Pendente");
            await b.tap("Gerar cardápio da semana selecionada");
            await b.text("Histórico insuficiente para gerar cardápio.");
            await b.tap("Ver próximo período");
            await b.text("Refeição editada no Selenium");
            await b.tap("Ver próximo período");
            await b.text("Pendente");
            await b.tap("Gerar cardápio da semana selecionada");
            await b.text("Sugestão de teste 5");
            await b.request("POST", "/api/semanas/" + dateOffset(monday, 7) + "/gerar");
        },
    },
    {
        name: "estoque-buscar-cadastrar-editar-excluir",
        routes: [stock],
        async run(b) {
            await b.login("nutri");
            await b.menu("Estoque", stock);
            await b.text("Feijão de teste");
            await b.fillCss('[aria-label="Buscar insumo pelo nome"]', "Inexistente");
            await b.gone(b.byText("Feijão de teste"));
            await b.tap("Adicionar insumo");
            await b.fill("Nome do insumo", "Farinha Selenium");
            await b.fill("Quantidade", "13");
            await b.fill("Unidade", "kg");
            await b.fill("Lote", "E2E-01");
            await b.tap("Selecionar data de entrega");
            await b.click(calendarDay(b, today));
            await b.tap("Selecionar data de validade");
            const expiryDay = today.slice(0, 8) + "28";
            const expiry = expiryDay >= today ? expiryDay : today;
            await b.click(calendarDay(b, expiry));
            const displayed = (date) => date.split("-").reverse().join("/");
            assert.equal(await (await b.label("Data de entrega")).getProperty("value"), displayed(today));
            assert.equal(await (await b.label("Data de validade")).getProperty("value"), displayed(expiry));
            await b.tap("Confirmar");
            const { body } = await b.request("POST", "/api/estoque");
            assert.equal(body.nome, "Farinha Selenium");
            assert.equal(body.quantidade, 13);
            assert.equal(body.dataDeRecebimento, today);
            assert.equal(body.dataDeValidade, expiry);
            await b.gone(b.css(dialog));
            await b.fillCss('[aria-label="Buscar insumo pelo nome"]', "Farinha");
            await b.text("Farinha Selenium");
            await b.tap("Editar Farinha Selenium");
            await b.fill("Quantidade", "16");
            await b.tap("Confirmar");
            await b.request("PUT", "/api/estoque/100", ({ quantidade }) => quantidade === 16);
            await b.gone(b.css(dialog));
            await b.tap("Excluir Farinha Selenium");
            await b.tap("Excluir");
            await b.request("DELETE", "/api/estoque/100");
            await b.gone(b.button("Editar Farinha Selenium"));
        },
    },
    {
        name: "mensagens-publicas-validar-enviar-ler-e-apagar",
        routes: ["/painelCliente", messages],
        async run(b) {
            await b.go("/painelCliente");
            await b.text("Fale Conosco");
            await b.tap("Enviar mensagem");
            await b.text("Informe o assunto da mensagem.");
            await b.fillCss("#contato-assunto", "Contato via Selenium");
            await b.fillCss("#contato-mensagem", "Uma mensagem fictícia enviada pelo navegador.");
            await b.tap("Enviar mensagem");
            await b.text("Mensagem enviada!");
            await b.login("caixa");
            await b.navigate(messages);
            await b.tap("Visualizar mensagem: Contato via Selenium");
            await b.text("Uma mensagem fictícia enviada pelo navegador.");
            await b.tap("Fechar");
            await b.tap("Excluir mensagem: Contato via Selenium");
            await b.tap("Apagar");
            await b.text("Mensagem removida com sucesso.");
            await b.gone(b.button("Visualizar mensagem: Contato via Selenium"));
            await b.text("Sugestão do Selenium");
            await selectOtherPeriod(b);
            await b.text("Nenhuma mensagem no período selecionado.");
        },
    },
    {
        name: "noticias-publicar-visualizar-e-remover",
        routes: [news],
        async run(b) {
            await b.login("nutri");
            await b.menu("Notícias", news);
            await b.tap("Visualizar notícia: Aviso do Selenium");
            await b.text("Comunicado fictício");
            await b.tap("Fechar");
            await b.tap("Publicar notícia");
            await b.fill("Título do aviso", "Novo aviso Selenium");
            await b.fill("Texto do aviso", "Texto do aviso de teste.");
            await b.fill("Duração (horas)", "24");
            await b.click(b.css(dialog + ' button[type="submit"]'));
            await b.gone(b.css(dialog));
            await b.tap("Excluir notícia: Novo aviso Selenium");
            await b.tap("Remover");
            await b.text("Notícia removida:");
            await b.gone(b.button("Visualizar notícia: Novo aviso Selenium"));
            await selectOtherPeriod(b);
            await b.text("Nenhuma notícia no período selecionado.");
        },
    },
    {
        name: "relatorios-redirecionar-editar-e-exportar",
        routes: [reportAlias, reports],
        async run(b) {
            await b.login("gestor");
            await b.navigate(reportAlias, reports);
            await b.text("Seu perfil não tem permissão para esta operação.");
            await b.login("nutri");
            await b.navigate(reports);
            await b.text("Relatórios");
            await b.tap("Editar dados de Segunda-feira");
            await b.fill("Fichas", "41");
            await b.fill("Desperdício (kg)", "8");
            await b.tap("Salvar alterações");
            await b.request("PUT", "/api/semanas/" + monday, ({ fichasVendidas, desperdicio }) =>
                fichasVendidas?.[0] === 41 && desperdicio[0] === 8);
            await b.gone(b.css(dialog));
            await b.tap("Exportar");
            await b.tap("Exportar CSV");
            await b.download("relatorio-nutricionista.csv", (data) => data.includes("41") && data.includes("Segunda-feira"));
            const tab = await b.driver.getWindowHandle();
            try {
                await b.tap("Exportar");
                await b.tap("Exportar PDF");
                const printTab = await b.wait(async () => (await b.driver.getAllWindowHandles()).find((handle) => handle !== tab), "Janela de impressão");
                await b.driver.switchTo().window(printTab);
                await b.text("Relatório");
            } finally {
                for (const handle of await b.driver.getAllWindowHandles()) {
                    if (handle !== tab) {
                        await b.driver.switchTo().window(handle);
                        await b.driver.close();
                    }
                }
                await b.driver.switchTo().window(tab);
            }
            await selectOtherPeriod(b, b.css('[aria-label="Filtros do relatório"] input[aria-haspopup="dialog"]'));
            await b.text("Nenhum relatório no período selecionado.");
        },
    },
    {
        name: "perfil-alterar-nome-email-e-senha",
        routes: ["/meuPerfil"],
        async run(b) {
            await b.login("gestor");
            await b.tap("Meu Perfil");
            await b.url("/meuPerfil");
            b.routes.add("/meuPerfil");
            await b.value("#full-name", "Gestor de Teste");
            await b.fillCss("#full-name", "Gestor Selenium");
            await b.tap("Salvar Informações");
            await b.text("Informações da conta salvas com sucesso.");
            await b.login("gestor");
            await b.navigate("/meuPerfil");
            await b.value("#full-name", "Gestor Selenium");
            await b.fillCss('input[type="email"]', "gestor-novo@example.test");
            await b.fillCss("#account-password", password);
            await b.tap("Salvar Informações");
            await b.url("/login");
            await b.login("gestor", password, "gestor-novo@example.test");
            await b.navigate("/meuPerfil");
            await b.fillCss('input[autocomplete="current-password"]', password);
            const fields = await b.driver.findElements(b.css('input[autocomplete="new-password"]'));
            assert.equal(fields.length, 2);
            for (const field of fields) await field.sendKeys("Nova-Selenium-42");
            await b.tap("Atualizar Senha");
            await b.url("/login");
            await b.login("gestor", "Nova-Selenium-42", "gestor-novo@example.test");
            await b.text("Painel Gestor");
        },
    },
];
