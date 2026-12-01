import { ApiError, apiRequest } from "./apiClient";

function validarStatusRestaurante(data) {
    if (
        !data || typeof data.aberto !== "boolean" ||
        !["manual", "automatico"].includes(data.origem)
    ) {
        throw new ApiError("O servidor retornou um status do restaurante inválido.", { code: "INVALID_RESPONSE" });
    }
    return { aberto: data.aberto, origem: data.origem };
}

function validarImpactoRestaurante(data) {
    if (
        !data || !(data.refeicoesServidas === null ||
            (Number.isSafeInteger(data.refeicoesServidas) && data.refeicoesServidas >= 0))
    ) {
        throw new ApiError("O servidor retornou um total de impacto inválido.", { code: "INVALID_RESPONSE" });
    }
    return { refeicoesServidas: data.refeicoesServidas };
}

export async function consultarStatusRestaurante(options = {}) {
    const { data } = await apiRequest("/status-restaurante", { ...options, auth: false });
    return validarStatusRestaurante(data);
}

export async function atualizarStatusRestaurante(aberto, options = {}) {
    if (typeof aberto !== "boolean") {
        throw new ApiError("Informe se o restaurante ficará aberto.", { code: "STATUS_INVALID" });
    }
    const { data } = await apiRequest("/status-restaurante", {
        ...options,
        method: "PUT",
        body: { aberto },
    });
    return validarStatusRestaurante(data);
}

export async function consultarImpactoRestaurante(options = {}) {
    const { data } = await apiRequest("/impacto-restaurante", { ...options, auth: false });
    return validarImpactoRestaurante(data);
}

export async function atualizarImpactoRestaurante(refeicoesServidas, options = {}) {
    if (!Number.isSafeInteger(refeicoesServidas) || refeicoesServidas < 0) {
        throw new ApiError("Informe um total inteiro não negativo de refeições servidas.", {
            code: "IMPACTO_INVALID",
        });
    }
    const { data } = await apiRequest("/impacto-restaurante", {
        ...options,
        method: "PUT",
        body: { refeicoesServidas },
    });
    return validarImpactoRestaurante(data);
}
