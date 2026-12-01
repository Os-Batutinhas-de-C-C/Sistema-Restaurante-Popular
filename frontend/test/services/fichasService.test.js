import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import {
    atualizarTotalFichasHoje,
    diaUtilFichas,
    percentualFichas,
    validarFichasDia,
} from "../../src/services/fichasService";

beforeEach(() => { global.fetch = jest.fn(); });
afterEach(() => {
    jest.restoreAllMocks();
    delete global.fetch;
});

describe("fichasService", () => {
    it("identifica dias úteis e finais de semana", () => {
        expect(diaUtilFichas("2026-11-09")).toBe(true);
        expect(diaUtilFichas("2026-11-08")).toBe(false);
    });

    it("calcula o percentual sem ultrapassar 100%", () => {
        expect(percentualFichas({ entregues: 77, capacidade: 300 })).toBeCloseTo(25.666, 2);
        expect(percentualFichas({ entregues: 400, capacidade: 300 })).toBe(100);
        expect(percentualFichas(null)).toBe(0);
    });

    it("valida a contagem e a permissão de adicionar fichas", () => {
        expect(validarFichasDia({
            data: "2026-11-09",
            entregues: 77,
            capacidade: 300,
            restantes: 223,
            permiteAdicionar: true,
        })).toMatchObject({ entregues: 77, capacidade: 300 });

        expect(() => validarFichasDia({
            data: "2026-11-09",
            entregues: 77,
            capacidade: 300,
            restantes: 222,
            permiteAdicionar: true,
        })).toThrow("contagem de fichas inválida");
    });

    it("envia o total vendido como PUT e valida a contagem retornada", async () => {
        const resposta = {
            data: "2026-11-09", entregues: 125, capacidade: 300,
            restantes: 175, permiteAdicionar: true,
        };
        global.fetch.mockResolvedValue({
            ok: true,
            status: 200,
            headers: { get: () => "application/json" },
            text: async () => JSON.stringify(resposta),
        });

        await expect(atualizarTotalFichasHoje({ entregues: 125 })).resolves.toMatchObject({ entregues: 125 });
        expect(fetch).toHaveBeenCalledWith("/api/fichas/hoje", expect.objectContaining({
            method: "PUT",
            body: JSON.stringify({ entregues: 125 }),
        }));
    });

    it.each([-1, 301, 2.5, "10"])("rejeita total inválido (%s) antes de enviar", async (entregues) => {
        const chamada = global.fetch;
        await expect(atualizarTotalFichasHoje({ entregues })).rejects.toThrow("total inteiro");
        expect(chamada).not.toHaveBeenCalled();
    });
});
