(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/frontend/node_modules/@mui/material/CircularProgress/CircularProgress.mjs [app-client] (ecmascript) <export default as CircularProgress>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "CircularProgress",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f40$mui$2f$material$2f$CircularProgress$2f$CircularProgress$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"]
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f40$mui$2f$material$2f$CircularProgress$2f$CircularProgress$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/@mui/material/CircularProgress/CircularProgress.mjs [app-client] (ecmascript)");
}),
"[project]/frontend/src/components/login/ProtectedRoute.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ProtectedRoute
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f40$mui$2f$material$2f$Box$2f$Box$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Box$3e$__ = __turbopack_context__.i("[project]/frontend/node_modules/@mui/material/Box/Box.mjs [app-client] (ecmascript) <export default as Box>");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f40$mui$2f$material$2f$CircularProgress$2f$CircularProgress$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CircularProgress$3e$__ = __turbopack_context__.i("[project]/frontend/node_modules/@mui/material/CircularProgress/CircularProgress.mjs [app-client] (ecmascript) <export default as CircularProgress>");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$services$2f$authService$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/src/services/authService.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
function ProtectedRoute({ children, allowedProfiles }) {
    _s();
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const [authorized, setAuthorized] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const allowedProfilesKey = allowedProfiles?.join("|") ?? "";
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ProtectedRoute.useEffect": ()=>{
            const session = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$services$2f$authService$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["obterSessao"])();
            if (!session) {
                router.replace("/login");
                return;
            }
            const allowed = allowedProfilesKey ? allowedProfilesKey.split("|") : [];
            if (allowed.length && !allowed.includes(session.usuario.perfil)) {
                router.replace("/mainPage");
                return;
            }
            const authorizationTimeout = window.setTimeout({
                "ProtectedRoute.useEffect.authorizationTimeout": ()=>setAuthorized(true)
            }["ProtectedRoute.useEffect.authorizationTimeout"], 0);
            const timeout = window.setTimeout({
                "ProtectedRoute.useEffect.timeout": ()=>{
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$services$2f$authService$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["encerrarSessao"])();
                    router.replace("/login");
                }
            }["ProtectedRoute.useEffect.timeout"], Math.max(0, session.expiresAt - Date.now()));
            return ({
                "ProtectedRoute.useEffect": ()=>{
                    window.clearTimeout(authorizationTimeout);
                    window.clearTimeout(timeout);
                }
            })["ProtectedRoute.useEffect"];
        }
    }["ProtectedRoute.useEffect"], [
        router,
        allowedProfilesKey
    ]);
    if (!authorized) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f40$mui$2f$material$2f$Box$2f$Box$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Box$3e$__["Box"], {
            sx: {
                minHeight: "100dvh",
                display: "grid",
                placeItems: "center"
            },
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f40$mui$2f$material$2f$CircularProgress$2f$CircularProgress$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CircularProgress$3e$__["CircularProgress"], {
                "aria-label": "Verificando acesso"
            }, void 0, false, {
                fileName: "[project]/frontend/src/components/login/ProtectedRoute.jsx",
                lineNumber: 40,
                columnNumber: 8
            }, this)
        }, void 0, false, {
            fileName: "[project]/frontend/src/components/login/ProtectedRoute.jsx",
            lineNumber: 36,
            columnNumber: 12
        }, this);
    }
    return children;
}
_s(ProtectedRoute, "xt4YNuldMXHXXZdfh+UADeHi+h8=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"]
    ];
});
_c = ProtectedRoute;
var _c;
__turbopack_context__.k.register(_c, "ProtectedRoute");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/frontend/src/services/apiClient.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ApiError",
    ()=>ApiError,
    "apiRequest",
    ()=>apiRequest
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$services$2f$authSession$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/src/services/authSession.js [app-client] (ecmascript)");
;
const API_ROOT = "/api";
const STATUS_MESSAGES = {
    400: "Os dados enviados foram rejeitados. Confira os campos e tente novamente.",
    401: "Não foi possível autenticar esta solicitação.",
    403: "Seu perfil não tem permissão para esta operação.",
    404: "O registro solicitado não foi encontrado.",
    500: "O servidor não conseguiu concluir a solicitação."
};
class ApiError extends Error {
    constructor(message, { status = 0, code = "API_ERROR", details } = {}){
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.code = code;
        this.details = details;
    }
}
function apiPath(path) {
    if (typeof path !== "string" || !path.trim()) {
        throw new ApiError("O caminho da API não foi informado.", {
            code: "INVALID_PATH"
        });
    }
    const normalized = path.startsWith("/") ? path : `/${path}`;
    return normalized === API_ROOT || normalized.startsWith(`${API_ROOT}/`) ? normalized : `${API_ROOT}${normalized}`;
}
async function readResponseBody(response) {
    const bodyText = await response.text();
    if (!bodyText) return null;
    const contentType = response.headers.get("content-type") || "";
    if (!contentType.toLocaleLowerCase("en-US").includes("json")) return bodyText;
    try {
        return JSON.parse(bodyText);
    } catch  {
        throw new ApiError("O servidor retornou uma resposta JSON inválida.", {
            status: response.status,
            code: "INVALID_RESPONSE"
        });
    }
}
function responseError(response, body) {
    if (body && typeof body === "object" && typeof body.code === "string" && typeof body.message === "string") {
        return new ApiError(body.message, {
            status: response.status,
            code: body.code,
            details: body
        });
    }
    return new ApiError(STATUS_MESSAGES[response.status] || "Não foi possível concluir a solicitação.", {
        status: response.status,
        code: `HTTP_${response.status}`
    });
}
async function apiRequest(path, { method = "GET", body, headers: customHeaders, signal, auth = true } = {}) {
    const headers = new Headers(customHeaders);
    headers.set("Accept", "application/json");
    if (auth) {
        const accessToken = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$services$2f$authSession$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getAccessToken"])();
        if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
    } else {
        headers.delete("Authorization");
    }
    let requestBody = body;
    if (body !== undefined && body !== null && typeof body !== "string") {
        requestBody = JSON.stringify(body);
        if (!headers.has("Content-Type")) {
            headers.set("Content-Type", "application/json");
        }
    }
    let response;
    try {
        response = await fetch(apiPath(path), {
            method: method.toUpperCase(),
            headers,
            body: requestBody,
            signal,
            credentials: "omit",
            cache: "no-store"
        });
    } catch  {
        throw new ApiError("Não foi possível conectar ao servidor. Tente novamente.", {
            code: "NETWORK_ERROR"
        });
    }
    let data;
    try {
        data = await readResponseBody(response);
    } catch (error) {
        if (error instanceof ApiError) throw error;
        throw new ApiError("Não foi possível ler a resposta do servidor.", {
            status: response.status,
            code: "INVALID_RESPONSE"
        });
    }
    if (!response.ok) {
        throw responseError(response, data);
    }
    return {
        status: response.status,
        data
    };
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/frontend/src/services/authService.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "autenticar",
    ()=>autenticar,
    "encerrarSessao",
    ()=>encerrarSessao,
    "obterSessao",
    ()=>obterSessao,
    "useAuthService",
    ()=>useAuthService
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$services$2f$apiClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/src/services/apiClient.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$services$2f$authSession$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/src/services/authSession.js [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
const painelPorPerfil = new Map([
    [
        "Caixa",
        "/painel-caixa"
    ],
    [
        "Gestor",
        "/painel-gestor"
    ],
    [
        "Nutricionista",
        "/painel-nutricionista"
    ]
]);
async function autenticar(email, senha) {
    const { data } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$services$2f$apiClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiRequest"])("/auth/login", {
        method: "POST",
        body: {
            email: email.trim(),
            senha
        }
    });
    if (!data || typeof data.accessToken !== "string" || !data.accessToken || data.tokenType?.toLowerCase() !== "bearer" || !Number.isFinite(data.expiresIn) || !data.usuario || typeof data.usuario.perfil !== "string") {
        throw new __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$services$2f$apiClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiError"]("O servidor retornou uma sessão inválida.", {
            code: "INVALID_RESPONSE"
        });
    }
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$services$2f$authSession$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setAuthSession"])(data);
}
function obterSessao() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$services$2f$authSession$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getAuthSession"])();
}
function encerrarSessao() {
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$services$2f$authSession$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["clearAuthSession"])();
}
function useAuthService(router) {
    _s();
    const [email, setEmail] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [password, setPassword] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [showPassword, setShowPassword] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [recoveryOpen, setRecoveryOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [recoveryEmail, setRecoveryEmail] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [snackbarOpen, setSnackbarOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [submitting, setSubmitting] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    async function submit(event) {
        event.preventDefault();
        setSubmitting(true);
        setError("");
        try {
            const session = await autenticar(email, password);
            router.push(painelPorPerfil.get(session.usuario.perfil) ?? "/mainPage");
        } catch (cause) {
            setError(cause?.message || "Não foi possível entrar. Confira o e-mail e a senha.");
        } finally{
            setSubmitting(false);
        }
    }
    function openRecovery() {
        setRecoveryEmail("");
        setRecoveryOpen(true);
    }
    function closeRecovery() {
        setRecoveryOpen(false);
        setRecoveryEmail("");
    }
    function submitRecovery(event) {
        event.preventDefault();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recoveryEmail.trim())) return;
        closeRecovery();
        setSnackbarOpen(true);
    }
    return {
        email,
        setEmail,
        password,
        setPassword,
        showPassword,
        submitting,
        error,
        togglePassword: ()=>setShowPassword((visible)=>!visible),
        submit,
        recoveryOpen,
        openRecovery,
        closeRecovery,
        recoveryEmail,
        setRecoveryEmail,
        submitRecovery,
        snackbarOpen,
        setSnackbarOpen
    };
}
_s(useAuthService, "fk9asTSZAKIdZOdP6fZwxfh2neA=");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/frontend/src/services/authSession.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "clearAuthSession",
    ()=>clearAuthSession,
    "getAccessToken",
    ()=>getAccessToken,
    "getAuthSession",
    ()=>getAuthSession,
    "setAuthSession",
    ()=>setAuthSession,
    "subscribeAuthSession",
    ()=>subscribeAuthSession,
    "updateAuthSessionUser",
    ()=>updateAuthSessionUser
]);
let session = null;
function notify() {
    if ("TURBOPACK compile-time truthy", 1) {
        window.dispatchEvent(new Event("auth-session-change"));
    }
}
function setAuthSession({ accessToken, expiresIn, usuario }) {
    session = {
        accessToken,
        expiresAt: Date.now() + Number(expiresIn) * 1000,
        usuario
    };
    notify();
    return session;
}
function getAuthSession() {
    if (session && Date.now() >= session.expiresAt) {
        session = null;
        notify();
    }
    return session;
}
function getAccessToken() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    return getAuthSession()?.accessToken ?? null;
}
function updateAuthSessionUser(usuario) {
    const current = getAuthSession();
    if (!current || current.usuario.idUsuario !== usuario.idUsuario) return null;
    session = {
        ...current,
        usuario: {
            idUsuario: current.usuario.idUsuario,
            nome: usuario.nome,
            email: usuario.email,
            perfil: usuario.perfil
        }
    };
    notify();
    return session;
}
function clearAuthSession() {
    session = null;
    notify();
}
function subscribeAuthSession(callback) {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    window.addEventListener("auth-session-change", callback);
    return ()=>window.removeEventListener("auth-session-change", callback);
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=frontend_0se2bh5._.js.map