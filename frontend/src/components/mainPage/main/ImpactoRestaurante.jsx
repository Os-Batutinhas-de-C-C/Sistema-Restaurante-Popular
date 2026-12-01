"use client";

import { useEffect, useState } from "react";
import { consultarImpactoRestaurante } from "../../../services/restauranteService";

export default function ImpactoRestaurante() {
    const [impacto, setImpacto] = useState(null);
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        let ativo = true;
        const carregar = async () => {
            try {
                const resultado = await consultarImpactoRestaurante();
                if (!ativo) return;
                setImpacto(resultado);
                setErro("");
            } catch {
                if (ativo) setErro("Não foi possível carregar o impacto agora.");
            } finally {
                if (ativo) setCarregando(false);
            }
        };
        carregar();
        const intervalo = window.setInterval(carregar, 60_000);
        return () => {
            ativo = false;
            window.clearInterval(intervalo);
        };
    }, []);

    const valor = impacto?.refeicoesServidas;
    const total = valor == null ? "Ainda não informado" : new Intl.NumberFormat("pt-BR").format(valor);
    const mensagem = carregando ? "Carregando..." : erro || total;
    const valorDisponivel = !carregando && !erro && valor != null;

    return (
        <article className="holders info-card impact-card" aria-labelledby="impacto-titulo">
            <p className="tittle" id="impacto-titulo">NOSSO IMPACTO</p>
            <div className="impact-metric" aria-live="polite">
                <p className={valorDisponivel ? "impact-number" : "impact-message"}>
                    {mensagem}
                </p>
                {valorDisponivel && <p className="impact-label">Refeições servidas</p>}
                {!erro && !carregando && valor == null && (
                    <p className="impact-label">O total acumulado será informado em breve.</p>
                )}
            </div>
        </article>
    );
}
