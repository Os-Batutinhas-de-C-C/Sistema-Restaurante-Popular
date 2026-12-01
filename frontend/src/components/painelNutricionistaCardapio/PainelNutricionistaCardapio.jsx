"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Box, Button, Skeleton, Snackbar, Stack } from "@mui/material";
import NavbarPainel from "../NavbarPainel/NavbarPainel";
import useFichasDia from "../../services/useFichasDia";
import { dataIsoFortaleza } from "../../services/fichasService";
import {
    filtrarCardapiosPorIntervalo,
    listarDadosCardapio,
    obterGraficosSemana,
    obterIntervaloSemanaAtual,
} from "../../services/cardapioService.js";
import { gerarCardapioSemanaApi, mapearSemanaParaDias, obterSegundaIso } from "../../services/cardapiosApiService";
import GraficosCardapio from "./GraficosCardapio/GraficosCardapio";
import ListaCardapios from "./ListaCardapios/ListaCardapios";
import ModalRefeicao from "./ModalRefeicao/ModalRefeicao";
import styles from "./painelNutricionistaCardapio.module.css";

function somarDias(data, quantidade) {
    const resultado = new Date(data);
    resultado.setDate(resultado.getDate() + quantidade);
    return resultado;
}

export default function PainelNutricionistaCardapio() {
    const router = useRouter();
    const fichasDia = useFichasDia();
    const [dataInicial] = useState(dataIsoFortaleza);
    const dataReferencia = fichasDia.dados?.data ?? fichasDia.dataReferencia ?? dataInicial;
    const [intervaloEscolhido, setIntervaloEscolhido] = useState(null);
    const intervaloSelecionado = useMemo(
        () => intervaloEscolhido ?? obterIntervaloSemanaAtual(dataReferencia),
        [intervaloEscolhido, dataReferencia],
    );
    const [refeicaoSelecionada, setRefeicaoSelecionada] = useState(null);
    const [semanas, setSemanas] = useState([]);
    const [todosCardapios, setTodosCardapios] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    const [generating, setGenerating] = useState(false);
    const [generationFeedback, setGenerationFeedback] = useState(null);
    const loadSequence = useRef(0);

    useEffect(() => {
        const sequence = ++loadSequence.current;
        let ativo = true;
        listarDadosCardapio()
            .then((resultado) => {
                if (ativo && sequence === loadSequence.current) {
                    setSemanas(resultado.semanas);
                    setTodosCardapios(resultado.cardapios);
                    setError("");
                }
            })
            .catch((erro) => {
                if (ativo && sequence === loadSequence.current) setError(erro?.message || "Não foi possível carregar os cardápios.");
            })
            .finally(() => {
                if (ativo && sequence === loadSequence.current) setLoading(false);
            });
        return () => {
            ativo = false;
            loadSequence.current += 1;
        };
    }, [refreshKey, dataReferencia]);

    const cardapios = useMemo(
        () => filtrarCardapiosPorIntervalo(todosCardapios, intervaloSelecionado),
        [todosCardapios, intervaloSelecionado],
    );
    const graficos = useMemo(
        () => obterGraficosSemana(semanas, intervaloSelecionado, fichasDia.dados, dataReferencia),
        [semanas, intervaloSelecionado, fichasDia.dados, dataReferencia],
    );

    const recarregar = () => {
        setLoading(true);
        setError("");
        setRefreshKey((atual) => atual + 1);
        fichasDia.recarregar();
    };

    const gerarCardapio = async () => {
        if (!intervaloSelecionado?.from || !intervaloSelecionado?.to || generating) return;
        setGenerating(true);
        try {
            const segunda = obterSegundaIso(intervaloSelecionado.from);
            const semanaGerada = await gerarCardapioSemanaApi(segunda);
            setSemanas((atuais) => [
                ...atuais.filter((semana) => semana.data !== semanaGerada.data),
                semanaGerada,
            ].sort((a, b) => a.data.localeCompare(b.data)));
            setTodosCardapios((atuais) => [
                ...atuais.filter(({ dia }) => obterSegundaIso(new Date(`${dia}T12:00:00`)) !== semanaGerada.data),
                ...mapearSemanaParaDias(semanaGerada),
            ]);
            setGenerationFeedback({ severity: "success", message: "Cardápio da semana gerado com sucesso." });
        } catch (erro) {
            setGenerationFeedback({ severity: "error", message: erro?.message || "Não foi possível gerar o cardápio da semana." });
        } finally {
            setGenerating(false);
        }
    };

    const navegarPeriodo = (quantidadeSemanas) => {
        setIntervaloEscolhido((atual) => {
            const referencia = atual ?? intervaloSelecionado;
            return {
                from: somarDias(referencia.from, quantidadeSemanas * 7),
                to: somarDias(referencia.to, quantidadeSemanas * 7),
            };
        });
    };

    return (
        <Box className={styles.page}>
            <NavbarPainel />
            <Box component="main" className={styles.main}>
                <Box className={styles.layout}>
                    <GraficosCardapio
                        graficos={graficos}
                        erroFichas={fichasDia.error}
                        carregandoFichas={fichasDia.loading}
                        onRefreshFichas={fichasDia.recarregar}
                    />
                    {loading ? (
                        <Stack spacing={1}><Skeleton variant="rounded" height={56} /><Skeleton variant="rounded" height={210} /></Stack>
                    ) : error ? (
                        <Alert severity="error" action={<Button color="inherit" size="small" onClick={recarregar}>Tentar novamente</Button>}>{error}</Alert>
                    ) : (
                        <ListaCardapios
                            cardapios={cardapios}
                            intervaloSelecionado={intervaloSelecionado}
                            onSelectRange={setIntervaloEscolhido}
                            onPreviousRange={() => navegarPeriodo(-1)}
                            onNextRange={() => navegarPeriodo(1)}
                            onGenerate={gerarCardapio}
                            generating={generating}
                            onEdit={(date) => router.push(`/painel-nutricionista-cardapio/gerenciar/${date}`)}
                            onView={setRefeicaoSelecionada}
                        />
                    )}
                </Box>
            </Box>
            <ModalRefeicao
                refeicao={refeicaoSelecionada}
                onClose={() => setRefeicaoSelecionada(null)}
            />
            <Snackbar
                open={Boolean(generationFeedback)}
                autoHideDuration={5000}
                onClose={() => setGenerationFeedback(null)}
                anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
            >
                {generationFeedback ? (
                    <Alert severity={generationFeedback.severity} variant="filled" onClose={() => setGenerationFeedback(null)}>
                        {generationFeedback.message}
                    </Alert>
                ) : undefined}
            </Snackbar>
        </Box>
    );
}
