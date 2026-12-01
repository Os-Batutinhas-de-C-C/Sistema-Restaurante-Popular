import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import PainelCaixa from "../../src/components/painelCaixa";

jest.mock("../../src/services/useFichasDia", () => ({
    __esModule: true,
    default: jest.fn(),
}));

import useFichasDia from "../../src/services/useFichasDia";

const dados = {
    data: "2026-11-03", entregues: 42, capacidade: 300, restantes: 258, permiteAdicionar: true,
};

function criarFichas(overrides = {}) {
    return {
        dados,
        loading: false,
        error: "",
        erroRegistro: "",
        sucesso: "",
        atualizadoEm: null,
        adicionando: false,
        atualizandoTotal: false,
        recarregar: jest.fn(),
        adicionar: jest.fn(),
        atualizarTotal: jest.fn().mockResolvedValue(true),
        limparSucesso: jest.fn(),
        ...overrides,
    };
}

describe("PainelCaixa: total vendido", () => {
    beforeEach(() => useFichasDia.mockReturnValue(criarFichas()));
    afterEach(() => jest.clearAllMocks());

    it("inicializa o total atual e envia o novo total em lote", async () => {
        render(<PainelCaixa />);
        const campo = screen.getByRole("spinbutton", { name: /total de fichas vendidas hoje/i });
        await waitFor(() => expect(campo).toHaveValue(42));
        fireEvent.change(campo, { target: { value: "120" } });
        fireEvent.click(screen.getByRole("button", { name: /salvar total/i }));

        await waitFor(() => expect(useFichasDia.mock.results[0].value.atualizarTotal).toHaveBeenCalledWith(120));
        expect(campo).toHaveValue(120);
    });

    it("rejeita valor acima da capacidade e preserva o valor digitado após falha", async () => {
        const fichas = criarFichas({ atualizarTotal: jest.fn().mockResolvedValue(false) });
        useFichasDia.mockReturnValue(fichas);
        render(<PainelCaixa />);
        const campo = screen.getByRole("spinbutton", { name: /total de fichas vendidas hoje/i });
        await waitFor(() => expect(campo).toHaveValue(42));
        fireEvent.change(campo, { target: { value: "301" } });
        fireEvent.click(screen.getByRole("button", { name: /salvar total/i }));
        expect(await screen.findByText("Informe um número inteiro entre 0 e 300.")).toBeInTheDocument();
        expect(fichas.atualizarTotal).not.toHaveBeenCalled();

        fireEvent.change(campo, { target: { value: "180" } });
        fireEvent.click(screen.getByRole("button", { name: /salvar total/i }));
        await waitFor(() => expect(fichas.atualizarTotal).toHaveBeenCalledWith(180));
        expect(campo).toHaveValue(180);
    });

    it("desabilita o envio enquanto a atualização está carregando", () => {
        useFichasDia.mockReturnValue(criarFichas({ atualizandoTotal: true }));
        render(<PainelCaixa />);
        expect(screen.getByRole("button", { name: /salvando/i })).toBeDisabled();
    });
});
