"use client";

import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import { Box, Button, CircularProgress, Stack } from "@mui/material";
import SeletorIntervaloDatas from "../SeletorIntervaloDatas/SeletorIntervaloDatas";
import styles from "./seletorSemana.module.css";

export default function SeletorSemana({ intervaloSelecionado, onSelectRange, onPreviousRange, onNextRange, onGenerate, generating = false }) {
    const intervalo = intervaloSelecionado;

    return (
        <Stack className={styles.controls}>
            <SeletorIntervaloDatas value={intervalo} onChange={onSelectRange} />
            <Box className={styles.navigation}>
                <Button variant="contained" onClick={onPreviousRange} disabled={!intervalo?.from || !intervalo?.to} aria-label="Ver período anterior">‹ Anterior</Button>
                {onGenerate && (
                    <Button
                        variant="contained"
                        onClick={onGenerate}
                        disabled={!intervalo?.from || !intervalo?.to || generating}
                        aria-label="Gerar cardápio da semana selecionada"
                        startIcon={generating ? <CircularProgress color="inherit" size={16} /> : <AutoAwesomeIcon />}
                    >
                        {generating ? "Gerando..." : "Gerar Cardápio"}
                    </Button>
                )}
                <Button variant="contained" onClick={onNextRange} disabled={!intervalo?.from || !intervalo?.to} aria-label="Ver próximo período">Próxima ›</Button>
            </Box>
        </Stack>
    );
}
