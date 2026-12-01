"use client";

import { Alert, Button, CircularProgress, LinearProgress, Typography } from "@mui/material";
import useFichasDia from "@/services/useFichasDia";
import { diaUtilFichas, formatarAtualizacaoFichas } from "@/services/fichasService";

export default function FichasHoje() {
    const fichas = useFichasDia();
    const dados = fichas.dados;
    const fimDeSemana = dados && !diaUtilFichas(dados.data);
    const percentualRestante = dados
        ? Math.min(100, Math.max(0, (dados.restantes / dados.capacidade) * 100))
        : 0;

    return (
        <article id="fichas" className="holders info-card">
            <p className="tittle">FICHAS PRESENCIAIS</p>
            <p className="subText">Fichas restantes hoje</p>
            <p className="mainText" aria-live="polite" aria-atomic="true">
                <span data-testid="fichas-restantes">{dados?.restantes ?? "—"}</span>
            </p>
            <LinearProgress
                className="progress"
                variant="determinate"
                value={percentualRestante}
                aria-label="Proporção de fichas restantes da capacidade diária"
                sx={{ "& .MuiLinearProgress-bar": { backgroundColor: "#1D4ED8", borderRadius: "999px" } }}
            />
            <div id="progressText">
                <span className="paddingTextLight">{dados ? `capacidade total: ${dados.capacidade}` : ""}</span>
            </div>
            {fimDeSemana && <Typography component="p" variant="caption">Entregas de segunda a sexta-feira.</Typography>}
            {dados && <Typography component="p" variant="caption" color="text.secondary">{formatarAtualizacaoFichas(fichas.atualizadoEm)}</Typography>}
            {fichas.loading && <Typography component="p" variant="caption"><CircularProgress size={12} /> Carregando contagem...</Typography>}
            {fichas.error && (
                <>
                    <Alert severity="error" icon={false} sx={{ mt: 1, p: 1, fontSize: "0.75rem", overflowWrap: "anywhere" }}>{fichas.error}</Alert>
                    <Button size="small" onClick={fichas.recarregar}>Tentar novamente</Button>
                </>
            )}
        </article>
    );
}
