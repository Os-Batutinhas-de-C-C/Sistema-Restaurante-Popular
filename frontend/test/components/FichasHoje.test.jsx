import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import FichasHoje from "../../src/components/mainPage/main/FichasHoje";

jest.mock("../../src/services/useFichasDia", () => ({
    __esModule: true,
    default: jest.fn(),
}));

import useFichasDia from "../../src/services/useFichasDia";

describe("FichasHoje", () => {
    beforeEach(() => useFichasDia.mockReset());

    it.each([[223, 77], [0, 300]])("destaca somente %i fichas restantes", (restantes, entregues) => {
        useFichasDia.mockReturnValue({
            dados: { data: "2026-11-03", entregues, capacidade: 300, restantes, permiteAdicionar: restantes > 0 },
            loading: false, error: "", atualizadoEm: null, recarregar: jest.fn(),
        });
        render(<FichasHoje />);
        expect(screen.getByTestId("fichas-restantes")).toHaveTextContent(String(restantes));
        expect(screen.queryByTestId("fichas-entregues")).not.toBeInTheDocument();
        expect(screen.queryByTestId("fichas-capacidade")).not.toBeInTheDocument();
    });

    it("não inventa quantidade enquanto carrega nem após erro", () => {
        useFichasDia.mockReturnValue({
            dados: null, loading: false, error: "Falha de rede", atualizadoEm: null, recarregar: jest.fn(),
        });
        render(<FichasHoje />);
        expect(screen.getByTestId("fichas-restantes")).toHaveTextContent("—");
        expect(screen.getByText("Falha de rede")).toBeInTheDocument();
    });
});
