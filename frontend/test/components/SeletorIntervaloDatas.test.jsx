import { describe, expect, it } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react";
import SeletorIntervaloDatas from "../../src/components/SeletorIntervaloDatas/SeletorIntervaloDatas";

describe("SeletorIntervaloDatas", () => {
    it("abre o calendário pelo botão e mantém o rótulo acessível", async () => {
        render(
            <SeletorIntervaloDatas
                value={{ from: new Date(2026, 10, 9), to: new Date(2026, 10, 13) }}
                onChange={() => {}}
            />,
        );

        expect(screen.getByLabelText("Selecione o período")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Abrir seletor de período" }));
        expect(await screen.findByRole("button", { name: "Ir para o mês anterior" })).toBeInTheDocument();
    });
});
