const { createServer } = require("node:http");

const password = "Selenium-Local-42";
const workshopPath = "/oficinas-ou-cursos";
const publicWorkshops = `${workshopPath}/publicas`;
const users = {
    nutri: { idUsuario: 1, tipo: "N", perfil: "Nutricionista" },
    caixa: { idUsuario: 2, tipo: "C", perfil: "Caixa" },
    gestor: { idUsuario: 3, tipo: "G", perfil: "Gestor" },
};

function dateOffset(date, days) {
    const value = new Date(`${date}T12:00:00Z`);
    value.setUTCDate(value.getUTCDate() + days);
    return value.toISOString().slice(0, 10);
}

const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Fortaleza" }).format(new Date());
const weekday = new Date(`${today}T12:00:00Z`).getUTCDay();
const monday = dateOffset(today, -((weekday + 6) % 7));
const agendaNow = `${today}T12:00:00-03:00`;

function meals(prefix) {
    return Array.from({ length: 5 }, (_, index) => ({
        idRefeicao: `${prefix}-${index}`, proteina: `${prefix} ${index + 1}`, acompanhamento1: "Arroz", calorias: 630,
    }));
}

function eventDates(event) {
    return {
        ...event,
        inicioEm: `${event.data}T${event.horaInicio.slice(0, 5)}:00-03:00`,
        fimEm: `${event.data}T${event.horaFim.slice(0, 5)}:00-03:00`,
    };
}

function seedEvent(id, title, data) {
    return eventDates({ id, title, data, tipo: "OFICINA", custo: "GRATUITO", vagas: "4", local: "SALA DE TESTE",
        descricao: "Programação fictícia do Selenium", instrutor: "ANA TESTE", horaInicio: "09:00", horaFim: "11:00" });
}

function createState() {
    const profiles = Object.fromEntries(Object.entries(users).map(([key, user]) => [key, {
        ...user, nome: `${user.perfil} de Teste`, emailRecuperacao: `${key}@example.test`,
    }]));
    return {
        profiles,
        passwords: Object.fromEntries(Object.keys(users).map((key) => [key, password])),
        fichas: 87,
        aberto: true,
        impacto: 1234,
        weeks: new Map([[monday, { data: monday, cardapio: meals("Frango de teste"),
            desperdicio: [null, 3, 4, 5, 6], fichasVendidas: [20, 30, 40, 50, 60] }]]),
        stock: [{ idMaterial: 21, nome: "Feijão de teste", quantidade: 10, unidade: "kg", lote: "S-21", status: "No prazo" }],
        news: [
            { idMensagem: 30, assunto: "Aviso do Selenium", texto: "Comunicado fictício", data: today, horario: "00:00:00", duracao: 48 },
            { idMensagem: 32, assunto: "Segundo aviso fictício", texto: "Teste do carrossel", data: dateOffset(today, -1), horario: "00:00:00", duracao: 72 },
        ],
        messages: [{ idMensagem: 31, assunto: "Sugestão do Selenium", texto: "Mensagem fictícia", data: today, horario: "08:00:00" }],
        events: [
            seedEvent(41, "Oficina de teste", dateOffset(today, 3)),
            seedEvent(42, "Oficina de frequência", dateOffset(today, -2)),
            seedEvent(43, "Oficina com reagendamento", dateOffset(today, 4)),
            { ...seedEvent(44, "Oficina lotada", dateOffset(today, 5)), vagas: "1" },
            eventDates({ ...seedEvent(45, "Oficina em andamento", today), horaFim: "13:00" }),
        ],
        registrations: new Map([
            [41, [{ id: 51, cpf: "52998224725", dataNascimento: "1990-05-12", email: "inscrito@example.test", presente: false }]],
            [42, [{ id: 52, cpf: "11144477735", dataNascimento: "1990-05-12", email: "presente@example.test", presente: false },
                { id: 54, cpf: "12345678909", dataNascimento: "1991-04-13", email: "ausente@example.test", presente: false }]],
            [43, [{ id: 53, cpf: "52998224725", dataNascimento: "1990-05-12", email: "conflito@example.test", presente: false }]],
            [44, [{ id: 55, cpf: "52998224725", dataNascimento: "1990-05-12", email: "lotada@example.test", presente: false }]],
        ]),
        nextId: 100,
    };
}

function send(response, data, status = 200) {
    response.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    response.end(data === undefined ? undefined : JSON.stringify(data));
}

function reply(response, data) {
    return send(response, data, data === undefined ? 204 : 200);
}

function failure(response, status, code, message, details = {}) {
    return send(response, { code, message, ...details }, status);
}

function workshopRequest(state, response, method, route, query, body) {
    const agenda = (values) => ({ agora: agendaNow, ...values });
    const withCapacity = (event) => ({ ...event, vagasRestantes: String(Number(event.vagas) - (state.registrations.get(event.id)?.length ?? 0)) });
    const cpf = () => body.cpf?.replace(/\D/g, "");
    const events = state.events.map(withCapacity);
    if (route === publicWorkshops) return reply(response, agenda({ eventos: events }));
    if (route === `${publicWorkshops}/minhas-inscricoes`) {
        return reply(response, agenda({ eventos: events.filter(({ id }) => state.registrations.get(id)?.some((item) => item.cpf === cpf())) }));
    }
    const publicRoute = route.startsWith(`${publicWorkshops}/`);
    const [rawId, action, registrationId] = route.slice((publicRoute ? publicWorkshops : workshopPath).length + 1).split("/");
    if (!rawId && method === "GET") {
        return reply(response, agenda({ eventos: events.filter((event) =>
            (!query.has("data") || event.data === query.get("data")) &&
            (!query.has("horaInicio") || event.horaInicio >= query.get("horaInicio")) &&
            (!query.has("horaFim") || event.horaFim <= query.get("horaFim"))) }));
    }
    if (!rawId && method === "POST") {
        const event = eventDates({ ...body, id: state.nextId++ });
        state.events.push(event);
        return reply(response, agenda({ evento: withCapacity(event) }));
    }
    const id = Number(rawId);
    const event = events.find((item) => item.id === id);
    if (!event) return failure(response, 404, "NOT_FOUND", "Evento não encontrado.");
    const registrations = state.registrations.get(id) ?? [];
    if (publicRoute && action === "inscricoes" && method === "POST") {
        if (registrations.some((item) => item.cpf === cpf())) return failure(response, 409, "DUPLICATE", "Inscrição já existente.");
        if (event.vagasRestantes === "0") return failure(response, 409, "FULL", "Evento lotado.");
        const registration = { id: state.nextId++, ...body, cpf: cpf(), presente: false };
        state.registrations.set(id, [...registrations, registration]);
        return reply(response, registration);
    }
    if (publicRoute && action === "cancelamentos" && method === "POST") {
        state.registrations.set(id, registrations.filter((item) => item.cpf !== cpf()));
        return reply(response);
    }
    if (action === "inscricoes" && method === "GET") return reply(response, agenda({ inscricoes: registrations, inicioEm: event.inicioEm }));
    if (action === "inscricoes" && method === "DELETE") {
        state.registrations.set(id, registrations.filter((item) => item.id !== Number(registrationId)));
        return reply(response);
    }
    if (action === "frequencia") {
        if (method === "PUT") {
            for (const entry of body.inscricoes) {
                const item = registrations.find(({ id }) => id === entry.inscricaoId);
                if (item) item.presente = entry.presente;
            }
        }
        return reply(response, agenda({ evento: event, inscricoes: registrations }));
    }
    if (!action && method === "GET") return reply(response, agenda({ evento: event, versao: 1 }));
    if (!action && method === "PUT") {
        if (id === 43 && !body.confirmacao) {
            return failure(response, 409, "REAGENDAMENTO_REQUER_CONFIRMACAO", "Há inscrições em conflito.",
                { confirmacao: "confirmacao-selenium", quantidade: 1 });
        }
        if (id === 43) state.registrations.delete(id);
        const updated = eventDates({ ...event, ...body });
        state.events = state.events.map((item) => item.id === id ? updated : item);
        return reply(response, agenda({ evento: withCapacity(updated) }));
    }
    if (!action && method === "DELETE") {
        state.events = state.events.filter((item) => item.id !== id);
        state.registrations.delete(id);
        return reply(response);
    }
    return failure(response, 501, "UNHANDLED", `${method} ${route}`);
}

function respond(state, request, response, body) {
    const { pathname, searchParams } = new URL(request.url, "http://127.0.0.1");
    const route = pathname.replace(/^\/api(?=\/)/, "");
    const method = request.method;
    const role = request.headers.authorization?.replace(/^Bearer selenium-/, "");
    const profile = state.profiles[role];
    if (route === "/auth/login" && method === "POST") {
        const key = Object.keys(users).find((name) => state.profiles[name].emailRecuperacao === body.email);
        if (!key || body.senha !== state.passwords[key]) return failure(response, 401, "INVALID_LOGIN", "E-mail ou senha inválidos.");
        return reply(response, { accessToken: `selenium-${key}`, tokenType: "Bearer", expiresIn: 3600, usuario: state.profiles[key] });
    }
    const isPublic = route.startsWith(`${publicWorkshops}`) || route === "/mensagens/publicas" ||
        (method === "GET" && ["/cardapios/publicos", "/fichas/hoje", "/status-restaurante", "/impacto-restaurante", "/noticias"].includes(route));
    if (!isPublic && !profile) return failure(response, 401, "LOGIN_REQUIRED", "Sessão necessária.");
    if ((route === "/semanas" || route.startsWith("/semanas/") || route.startsWith("/estoque")) && role !== "nutri") {
        return failure(response, 403, "FORBIDDEN", "Seu perfil não tem permissão para esta operação.");
    }
    if (route.startsWith(workshopPath)) {
        if (!isPublic && role !== "gestor") return failure(response, 403, "FORBIDDEN", "Acesso do Gestor necessário.");
        return workshopRequest(state, response, method, route, searchParams, body);
    }
    if (route === "/status-restaurante") {
        if (method === "PUT") {
            if (state.aberto && !body.aberto && !state.impactoFechado) {
                state.impacto += state.fichas;
                state.impactoFechado = true;
            }
            state.aberto = body.aberto;
        }
        return reply(response, { aberto: state.aberto, origem: method === "PUT" ? "manual" : "automatico" });
    }
    if (route === "/impacto-restaurante") {
        if (method === "PUT") state.impacto = body.refeicoesServidas;
        return reply(response, { refeicoesServidas: state.impacto });
    }
    if (route === "/fichas/hoje" || route === "/fichas/hoje/incrementos") {
        if (method === "PUT") state.fichas = body.entregues;
        if (method === "POST") state.fichas++;
        const data = weekday === 0 || weekday === 6 ? monday : today;
        return reply(response, { data, entregues: state.fichas, capacidade: 300,
            restantes: 300 - state.fichas, permiteAdicionar: state.fichas < 300 });
    }
    if (route === "/desperdicio/hoje") return reply(response, { data: today, desperdicioKg: 2 });
    if (method === "GET" && ["/semanas", "/cardapios/publicos"].includes(route)) return reply(response, [...state.weeks.values()]);
    if (route === "/semanas" || route.startsWith("/semanas/")) {
        const [, , reference, action] = route.split("/");
        const data = reference ?? body.data;
        if (action === "gerar" && !state.weeks.has(data) && data !== dateOffset(monday, 7)) {
            return failure(response, 409, "INSUFFICIENT_HISTORY", "Histórico insuficiente para gerar cardápio.");
        }
        const previous = state.weeks.get(data);
        const cardapio = action === "gerar" ? meals("Sugestão de teste") : body.cardapio.map((meal, index) => {
            if (meal?.idRefeicao) return previous.cardapio.find((item) => item?.idRefeicao === meal.idRefeicao);
            return meal ? { idRefeicao: `edited-${index}`, ...meal } : null;
        });
        const week = { ...previous, ...body, data, cardapio };
        state.weeks.set(data, week);
        return reply(response, week);
    }
    if (route === "/usuarios/me") {
        if (method === "GET") return reply(response, profile);
        const requiresLogin = profile.emailRecuperacao !== body.emailRecuperacao;
        if (requiresLogin && body.senhaAtual !== state.passwords[role]) return failure(response, 400, "INVALID_PASSWORD", "Senha atual incorreta.");
        Object.assign(profile, { nome: body.nome, emailRecuperacao: body.emailRecuperacao });
        return reply(response, { usuario: profile, requerNovoLogin: requiresLogin });
    }
    if (route === "/usuarios/me/senha" && method === "PUT") {
        if (body.senhaAtual !== state.passwords[role]) return failure(response, 400, "INVALID_PASSWORD", "Senha atual incorreta.");
        state.passwords[role] = body.novaSenha;
        return reply(response);
    }
    const collections = { estoque: ["stock", "idMaterial"], noticias: ["news", "idMensagem"], mensagens: ["messages", "idMensagem"] };
    const [, resource, target] = route.split("/");
    if (Object.hasOwn(collections, resource)) {
        const [collection, idKey] = collections[resource];
        if (method === "GET" && !target) return reply(response, state[collection]);
        if (method === "DELETE") {
            state[collection] = state[collection].filter((item) => item[idKey] !== Number(target));
            return reply(response);
        }
        const id = method === "PUT" ? Number(target) : state.nextId++;
        const entry = { data: today, horario: "08:00:00", status: "No prazo", ...body, [idKey]: id };
        state[collection] = [...state[collection].filter((item) => item[idKey] !== id), entry];
        return reply(response, entry);
    }
    return failure(response, 501, "UNHANDLED", `${method} ${route}`);
}

async function startFixture() {
    let state = createState();
    const requests = [];
    const errors = [];
    const server = createServer(async (request, response) => {
        try {
            const chunks = [];
            for await (const chunk of request) chunks.push(chunk);
            const body = chunks.length ? JSON.parse(Buffer.concat(chunks)) : {};
            requests.push({ method: request.method, url: request.url, body });
            respond(state, request, response, body);
            if (response.statusCode === 501) errors.push(`${request.method} ${request.url}`);
        } catch (error) {
            errors.push(`${request.method} ${request.url}: ${error.message}`);
            failure(response, 500, "FIXTURE_ERROR", "Erro nos dados de teste.");
        }
    });
    await new Promise((resolve, reject) => server.once("error", reject).listen(0, "127.0.0.1", resolve));
    return {
        origin: `http://127.0.0.1:${server.address().port}`,
        requests, errors,
        reset() { state = createState(); requests.length = 0; errors.length = 0; },
        close() { server.closeAllConnections(); return new Promise((resolve) => server.close(resolve)); },
    };
}

module.exports = { startFixture, password, today, monday, dateOffset };
