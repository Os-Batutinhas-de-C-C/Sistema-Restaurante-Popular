import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react";
import ListaCardapios from "../../src/components/painelNutricionistaCardapio/ListaCardapios/ListaCardapios";

describe("ListaCardapios", () => {
    it("exibe os cinco dias pendentes e a ação para gerar a semana", () => {
        const cardapios = [
            "Segunda-feira",
            "Terça-feira",
            "Quarta-feira",
            "Quinta-feira",
            "Sexta-feira",
        ].map((nome, index) => ({
            nome,
            dia: `2026-11-${String(9 + index).padStart(2, "0")}`,
            data: `${String(9 + index).padStart(2, "0")}/11/2026`,
            refeicao: null,
        }));

        render(
            <ListaCardapios
                cardapios={cardapios}
                intervaloSelecionado={{ from: new Date(2026, 10, 9), to: new Date(2026, 10, 15) }}
                onSelectRange={() => {}}
                onPreviousRange={() => {}}
                onNextRange={() => {}}
                onGenerate={() => {}}
                onEdit={() => {}}
                onView={() => {}}
            />,
        );

        expect(screen.getAllByText("Pendente")).toHaveLength(5);
        expect(screen.getByRole("button", { name: /gerar cardápio da semana selecionada/i })).toBeInTheDocument();
    });

    it("encaminha a ação de gerar para o painel", () => {
        const onGenerate = jest.fn();
        render(
            <ListaCardapios
                cardapios={[]}
                intervaloSelecionado={{ from: new Date(2026, 10, 9), to: new Date(2026, 10, 15) }}
                onSelectRange={() => {}}
                onPreviousRange={() => {}}
                onNextRange={() => {}}
                onGenerate={onGenerate}
                onEdit={() => {}}
                onView={() => {}}
            />,
        );

        fireEvent.click(screen.getByRole("button", { name: /gerar cardápio da semana selecionada/i }));
        expect(onGenerate).toHaveBeenCalledTimes(1);
    });
});
