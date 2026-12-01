import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react";
import TabelaRelatorio from "../../src/components/painel-nutricionista-relatorios/TabelaRelatorio";

function dataIso(data) {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");
    return `${ano}-${mes}-${dia}`;
}

describe("TabelaRelatorio", () => {
    it("permite editar hoje e dias com ao menos uma métrica vazia", () => {
        const hoje = new Date();
        const diaAnterior = new Date(hoje);
        diaAnterior.setDate(hoje.getDate() - 1);
        const relatorios = [
            {
                id: "anterior-preenchido",
                data: dataIso(diaAnterior),
                dia: "Dia anterior preenchido",
                dataFormatada: "data anterior",
                refeicao: "Refeição",
                fichas: 20,
                desperdicioKg: 2,
                editavel: true,
            },
            {
                id: "anterior-sem-fichas",
                data: dataIso(diaAnterior),
                dia: "Dia anterior sem fichas",
                dataFormatada: "data anterior",
                refeicao: "Refeição",
                fichas: null,
                desperdicioKg: 2,
                editavel: true,
            },
            {
                id: "anterior-sem-desperdicio",
                data: dataIso(diaAnterior),
                dia: "Dia anterior sem desperdício",
                dataFormatada: "data anterior",
                refeicao: "Refeição",
                fichas: 20,
                desperdicioKg: null,
                editavel: true,
            },
            {
                id: "hoje",
                data: dataIso(hoje),
                dia: "Hoje",
                dataFormatada: "data atual",
                refeicao: "Refeição",
                fichas: 20,
                desperdicioKg: 2,
                editavel: true,
            },
        ];

        render(<TabelaRelatorio relatorios={relatorios} onEditar={() => {}} />);

        expect(screen.queryByRole("button", { name: "Editar dados de Dia anterior preenchido" }))
            .not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Editar dados de Dia anterior sem fichas" }))
            .toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Editar dados de Dia anterior sem desperdício" }))
            .toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Editar dados de Hoje" }))
            .toBeInTheDocument();
    });

    it("apresenta registros como cards em viewport móvel, com fichas, desperdício e ação de edição", () => {
        const onEditar = jest.fn();
        const hoje = new Date();
        const relatorio = {
            id: "segunda",
            data: dataIso(hoje),
            dia: "Segunda-feira",
            dataFormatada: hoje.toLocaleDateString("pt-BR"),
            refeicao: "Frango assado, arroz e feijão",
            fichas: 120,
            desperdicioKg: 4.5,
            editavel: true,
        };

        render(<TabelaRelatorio relatorios={[relatorio]} onEditar={onEditar} isMobile />);

        expect(screen.getByRole("article")).toHaveTextContent("Segunda-feira");
        expect(screen.getByText("Fichas").nextSibling).toHaveTextContent("120");
        expect(screen.getByText("Desperdício").nextSibling).toHaveTextContent("4.5 kg");
        expect(screen.queryByRole("table")).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Editar dados de Segunda-feira" }));
        expect(onEditar).toHaveBeenCalledWith(relatorio);
    });
});
