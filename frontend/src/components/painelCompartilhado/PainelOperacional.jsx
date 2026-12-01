"use client";

import { useEffect, useRef, useState } from "react";
import RegistrarDesperdicio from "../painelNutricionista/RegistrarDesperdicio/RegistrarDesperdicio";
import DashboardNutricionista from "../painelNutricionista/DashboardNutricionista/DashboardNutricionista";
import useFichasDia from "../../services/useFichasDia";
import {
    dataIsoFortaleza,
    diaUtilFichas,
    formatarAtualizacaoFichas,
    formatarDataFichas,
} from "../../services/fichasService";
import {
    dataDeIsoLocal,
    listarSemanasApi,
    mapearRefeicao,
    obterSegundaIso,
    salvarDesperdicioDiaApi,
} from "../../services/cardapiosApiService";
import {
    atualizarImpactoRestaurante,
    atualizarStatusRestaurante,
    consultarImpactoRestaurante,
    consultarStatusRestaurante,
} from "../../services/restauranteService";

function montarDadosDashboard(semana, dataIso) {
    const diaDaSemana = new Date(`${dataIso}T12:00:00Z`).getUTCDay();
    const indiceDia = diaDaSemana >= 1 && diaDaSemana <= 5 ? diaDaSemana - 1 : -1;
    const refeicao = indiceDia >= 0 ? semana?.cardapio?.[indiceDia] : null;
    const desperdicio = indiceDia >= 0 ? semana?.desperdicio?.[indiceDia] : null;

    return {
        data: formatarDataFichas(dataIso),
        dataIso,
        desperdicioKg: desperdicio == null ? null : Number(desperdicio),
        cardapio: mapearRefeicao(refeicao),
        permiteRegistrarDesperdicio: indiceDia >= 0,
    };
}

export default function PainelOperacional({ titulo }) {
    const fichas = useFichasDia();
    const [dataInicial] = useState(dataIsoFortaleza);
    const dataIso = fichas.dados?.data ?? fichas.dataReferencia ?? dataInicial;
    const dataSegunda = obterSegundaIso(dataDeIsoLocal(dataIso));
    const [isWasteDialogOpen, setIsWasteDialogOpen] = useState(false);
    const [dadosSemana, setDadosSemana] = useState({
        referencia: null, semana: null, loading: true, error: "", atualizadoEm: null,
    });
    const [refreshKey, setRefreshKey] = useState(0);
    const [statusRestaurante, setStatusRestaurante] = useState(null);
    const [statusRestauranteLoading, setStatusRestauranteLoading] = useState(true);
    const [statusRestauranteError, setStatusRestauranteError] = useState("");
    const [impactoRestaurante, setImpactoRestaurante] = useState(null);
    const [impactoInput, setImpactoInput] = useState("");
    const [impactoLoading, setImpactoLoading] = useState(false);
    const [impactoError, setImpactoError] = useState("");
    const [impactoSuccess, setImpactoSuccess] = useState("");
    const impactoEditado = useRef(false);

    useEffect(() => {
        let ativo = true;
        listarSemanasApi()
            .then((semanas) => {
                if (!ativo) return;
                const semana = semanas.find((item) => item.data === dataSegunda) ?? null;
                setDadosSemana({ referencia: dataSegunda, semana, loading: false, error: "", atualizadoEm: new Date() });
            })
            .catch((erro) => {
                if (ativo) setDadosSemana({
                    referencia: dataSegunda, semana: null, loading: false,
                    error: erro?.message || "Não foi possível carregar os dados do painel.", atualizadoEm: null,
                });
            });
        return () => { ativo = false; };
    }, [dataSegunda, refreshKey]);

    useEffect(() => {
        let ativo = true;
        const carregarControles = async () => {
            const [statusResult, impactoResult] = await Promise.allSettled([
                consultarStatusRestaurante(),
                consultarImpactoRestaurante(),
            ]);
            if (!ativo) return;
            if (statusResult.status === "fulfilled") {
                setStatusRestaurante(statusResult.value);
                setStatusRestauranteError("");
            } else {
                setStatusRestauranteError(statusResult.reason?.message || "Não foi possível carregar o status.");
            }
            if (impactoResult.status === "fulfilled") {
                setImpactoRestaurante(impactoResult.value);
                setImpactoError("");
                if (!impactoEditado.current) {
                    setImpactoInput(impactoResult.value.refeicoesServidas == null
                        ? ""
                        : String(impactoResult.value.refeicoesServidas));
                }
            } else {
                setImpactoError(impactoResult.reason?.message || "Não foi possível carregar o total de impacto.");
            }
            setStatusRestauranteLoading(false);
        };
        carregarControles();
        const intervalo = window.setInterval(carregarControles, 60_000);
        return () => {
            ativo = false;
            window.clearInterval(intervalo);
        };
    }, [refreshKey]);

    const semanaAtual = dadosSemana.referencia === dataSegunda ? dadosSemana.semana : null;
    const dadosDashboard = {
        ...montarDadosDashboard(semanaAtual, dataIso),
        titulo,
        atualizadoEm: formatarAtualizacaoFichas(fichas.atualizadoEm ?? dadosSemana.atualizadoEm),
        fichasEntregues: fichas.dados?.entregues ?? null,
        fichasTotais: fichas.dados?.capacidade ?? null,
        fichasRestantes: fichas.dados?.restantes ?? null,
        fichasDiaUtil: fichas.dados ? diaUtilFichas(fichas.dados.data) : null,
        fichasCarregando: fichas.loading,
    };

    const recarregar = () => {
        setDadosSemana((anterior) => ({ ...anterior, loading: true, error: "" }));
        setRefreshKey((atual) => atual + 1);
        fichas.recarregar();
    };

    const alterarStatus = async (aberto) => {
        setStatusRestauranteLoading(true);
        setStatusRestauranteError("");
        try {
            const status = await atualizarStatusRestaurante(aberto);
            setStatusRestaurante(status);
            try {
                const impacto = await consultarImpactoRestaurante();
                setImpactoRestaurante(impacto);
                setImpactoError("");
                if (!impactoEditado.current) {
                    setImpactoInput(impacto.refeicoesServidas == null ? "" : String(impacto.refeicoesServidas));
                }
            } catch (erroImpacto) {
                setImpactoError(erroImpacto?.message || "Status atualizado; não foi possível recarregar o impacto.");
            }
            return true;
        } catch (erro) {
            setStatusRestauranteError(erro?.message || "Não foi possível atualizar o status do restaurante.");
            return false;
        } finally {
            setStatusRestauranteLoading(false);
        }
    };

    const salvarImpacto = async (evento) => {
        evento.preventDefault();
        setImpactoError("");
        setImpactoSuccess("");
        const valor = impactoInput.trim();
        if (!/^\d+$/.test(valor) || !Number.isSafeInteger(Number(valor))) {
            setImpactoError("Informe um número inteiro não negativo.");
            return;
        }
        setImpactoLoading(true);
        try {
            const impacto = await atualizarImpactoRestaurante(Number(valor));
            setImpactoRestaurante(impacto);
            setImpactoInput(String(impacto.refeicoesServidas));
            impactoEditado.current = false;
            setImpactoSuccess("Total salvo.");
        } catch (erro) {
            setImpactoError(erro?.message || "Não foi possível salvar o total de impacto.");
        } finally {
            setImpactoLoading(false);
        }
    };

    const registrarDesperdicio = async (value) => {
        const segundaDoRegistro = dataSegunda;
        const semana = await salvarDesperdicioDiaApi(dataIso, value);
        setDadosSemana((anterior) => {
            if (anterior.referencia && anterior.referencia !== segundaDoRegistro) return anterior;
            return { referencia: segundaDoRegistro, semana, loading: false, error: "", atualizadoEm: new Date() };
        });
    };

    const erroSemana = dadosSemana.referencia === dataSegunda ? dadosSemana.error : "";
    return (
        <>
            <DashboardNutricionista
                dadosDashboard={dadosDashboard}
                onWasteClick={() => setIsWasteDialogOpen(true)}
                onRefresh={recarregar}
                statusRestaurante={statusRestaurante}
                statusRestauranteLoading={statusRestauranteLoading}
                statusRestauranteError={statusRestauranteError}
                onStatusChange={alterarStatus}
                impactoRestaurante={impactoRestaurante}
                impactoInput={impactoInput}
                impactoLoading={impactoLoading}
                impactoError={impactoError}
                impactoSuccess={impactoSuccess}
                onImpactoInput={(evento) => {
                    impactoEditado.current = true;
                    setImpactoInput(evento.target.value);
                    setImpactoError("");
                    setImpactoSuccess("");
                }}
                onImpactoSave={salvarImpacto}
                loading={dadosSemana.loading || dadosSemana.referencia !== dataSegunda || fichas.loading}
                error={[erroSemana, fichas.error].filter(Boolean).join(" ")}
            />
            <RegistrarDesperdicio
                open={isWasteDialogOpen}
                dataIso={dataIso}
                disabled={!dadosDashboard.permiteRegistrarDesperdicio}
                onClose={() => setIsWasteDialogOpen(false)}
                onSubmit={registrarDesperdicio}
            />
        </>
    );
}
