"use client";

import { useEffect, useRef, useState } from "react";
import { Alert, Button, Card, CardContent, CircularProgress, LinearProgress, Snackbar, TextField } from "@mui/material";
import useFichasDia from "@/services/useFichasDia";
import { diaUtilFichas, formatarAtualizacaoFichas, formatarDataFichas, percentualFichas } from "@/services/fichasService";
import styles from "./style.module.css";

const ConteudoDoPainel = () => {
  const fichas = useFichasDia();
  const [totalVendido, setTotalVendido] = useState("");
  const [erroTotal, setErroTotal] = useState("");
  const dataDoCampo = useRef(null);
  const dados = fichas.dados;
  const fimDeSemana = dados && !diaUtilFichas(dados.data);
  const limiteAtingido = dados && dados.entregues >= dados.capacidade;

  useEffect(() => {
    if (dados?.data && dataDoCampo.current !== dados.data) {
      dataDoCampo.current = dados.data;
      setTotalVendido(String(dados.entregues));
      setErroTotal("");
    }
  }, [dados?.data, dados?.entregues]);

  const enviarTotal = async (event) => {
    event.preventDefault();
    if (!dados) return;
    if (!/^\d+$/.test(totalVendido) || Number(totalVendido) > dados.capacidade) {
      setErroTotal(`Informe um número inteiro entre 0 e ${dados.capacidade}.`);
      return;
    }
    setErroTotal("");
    const atualizado = await fichas.atualizarTotal(Number(totalVendido));
    if (atualizado) setTotalVendido(String(Number(totalVendido)));
  };

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.titleGroup}>
            <h1 className={styles.title}>Contagem de Fichas</h1>
            <p className={styles.date}>{formatarDataFichas(dados?.data ?? fichas.dataReferencia)}</p>
          </div>
          <button
            type="button"
            className={styles.updatedButton}
            onClick={fichas.recarregar}
            disabled={fichas.loading || fichas.atualizandoTotal}
            aria-label="Atualizar contagem de fichas"
          >
            <img src="/icons/clock.svg" alt="" className={styles.updatedIcon} />
            <span className={styles.updatedText}>{formatarAtualizacaoFichas(fichas.atualizadoEm)}</span>
          </button>
        </header>

        {fichas.loading && <Alert severity="info">Carregando contagem de fichas...</Alert>}
        {fichas.error && (
          <Alert severity="error" action={<Button color="inherit" size="small" onClick={fichas.recarregar}>Tentar novamente</Button>}>
            {fichas.error}
          </Alert>
        )}
        {fichas.erroRegistro && <Alert severity="error">{fichas.erroRegistro}</Alert>}
        {fimDeSemana && <Alert severity="info">A entrega de fichas funciona de segunda a sexta-feira.</Alert>}
        {!fimDeSemana && limiteAtingido && <Alert severity="warning">Limite de {dados.capacidade} fichas atingido hoje.</Alert>}

        <div className={styles.row}>
          <Card component="section" variant="outlined" className={styles.card}>
            <CardContent className={styles.cardContent}>
              <div className={styles.cardBody}>
                <h2 className={styles.label}>FICHAS ENTREGUES</h2>

                <div className={styles.valueRow} aria-live="polite" aria-atomic="true">
                  <span className={styles.value} data-testid="fichas-entregues">{dados?.entregues ?? "—"}</span>
                  <span className={styles.total}>/ <span data-testid="fichas-capacidade">{dados?.capacidade ?? "—"}</span></span>
                </div>

                <div className={styles.progressBlock}>
                  <LinearProgress
                    variant="determinate"
                    value={percentualFichas(dados)}
                    aria-label="Capacidade diária de fichas entregues"
                    className={styles.progress}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <form className={styles.actionBox} onSubmit={enviarTotal} noValidate>
            <TextField
              className={styles.ticketInput}
              label="Total de fichas vendidas hoje"
              type="number"
              value={totalVendido}
              onChange={(event) => {
                setTotalVendido(event.target.value);
                setErroTotal("");
              }}
              slotProps={{ htmlInput: { min: 0, max: dados?.capacidade ?? 300, step: 1, inputMode: "numeric" } }}
              helperText={erroTotal || ""}
              error={Boolean(erroTotal)}
              disabled={fichas.loading || !dados || Boolean(fimDeSemana) || fichas.atualizandoTotal}
              fullWidth
              size="small"
            />
            <Button
              type="submit"
              variant="contained"
              disabled={fichas.loading || !dados || Boolean(fimDeSemana) || fichas.atualizandoTotal}
              startIcon={fichas.atualizandoTotal ? <CircularProgress size={18} color="inherit" /> : null}
            >
              {fichas.atualizandoTotal ? "SALVANDO..." : "SALVAR TOTAL"}
            </Button>
          </form>
        </div>
      </div>
      <Snackbar open={Boolean(fichas.sucesso)} autoHideDuration={4000} onClose={fichas.limparSucesso}>
        <Alert severity="success" variant="filled" onClose={fichas.limparSucesso}>{fichas.sucesso}</Alert>
      </Snackbar>
    </main>
  );
};

export default ConteudoDoPainel;
