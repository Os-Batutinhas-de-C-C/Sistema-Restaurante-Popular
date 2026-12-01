import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import ModalRefeicao from "../../src/components/painelNutricionistaCardapio/ModalRefeicao/ModalRefeicao";

describe("ModalRefeicao", () => {
    it("exibe o suco pelo campo normalizado e omite campos opcionais vazios", () => {
        render(
            <ModalRefeicao
                onClose={() => {}}
                refeicao={{
                    nome: "Segunda-feira",
                    data: "09/11/2026",
                    refeicao: {
                        pratoProteico: "Frango",
                        opcaoProteica: "",
                        acompanhamento1: "Arroz",
                        acompanhamento2: "",
                        guarnicao: "Feijão",
                        saladaDoDia: "",
                        sobremesa: "Banana",
                        sucoNatural: "Suco de acerola",
                        valorCalorico: "520",
                    },
                }}
            />,
        );

        expect(screen.getByText("Suco de acerola")).toBeInTheDocument();
        expect(screen.getByText("Prato principal:").parentElement).toHaveTextContent("Frango");
        expect(screen.queryByText("Opção proteica:")).not.toBeInTheDocument();
        expect(screen.getByText("Valor Calórico Estimado (kcal):").parentElement).toHaveTextContent("520");
    });
});
