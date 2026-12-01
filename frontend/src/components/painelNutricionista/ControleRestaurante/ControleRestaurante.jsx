"use client";

import { useState } from "react";
import {
    Alert, Box, Button, Card, CardContent, Dialog, DialogActions,
    DialogContent, DialogTitle, TextField, Typography,
} from "@mui/material";
import styles from "./controleRestaurante.module.css";

export default function ControleRestaurante({
    status,
    statusLoading,
    statusError,
    onStatusChange,
    impacto,
    impactoInput,
    impactoLoading,
    impactoError,
    impactoSuccess,
    onImpactoInput,
    onImpactoSave,
}) {
    const [confirmOpen, setConfirmOpen] = useState(false);
    const proximoEstadoAberto = status ? !status.aberto : null;

    const confirmarAlteracao = async () => {
        const salvou = await onStatusChange(proximoEstadoAberto);
        if (salvou) setConfirmOpen(false);
    };

    const totalFormatado = impacto?.refeicoesServidas == null
        ? "Ainda não informado"
        : new Intl.NumberFormat("pt-BR").format(impacto.refeicoesServidas);

    return (
        <Card variant="outlined" className={styles.card}>
            <CardContent className={styles.content}>
                <Box className={styles.columns}>
                    <Box className={styles.statusSection}>
                        <Typography component="h2" className={styles.sectionTitle}>
                            STATUS DO RESTAURANTE
                        </Typography>
                        <Typography className={styles.statusValue} aria-live="polite">
                            {status ? (status.aberto ? "Aberto" : "Fechado") : "Carregando status..."}
                        </Typography>
                        <Typography className={styles.secondaryText}>
                            {status?.origem === "manual" ? "Alterado manualmente" : "Conforme o horário de funcionamento"}
                        </Typography>
                        <Button
                            variant="contained"
                            onClick={() => setConfirmOpen(true)}
                            disabled={!status || statusLoading}
                            className={styles.statusButton}
                        >
                            {statusLoading ? "Salvando..." : status?.aberto ? "Fechar restaurante" : "Abrir restaurante"}
                        </Button>
                        {statusError && <Alert severity="error" className={styles.alert}>{statusError}</Alert>}
                    </Box>

                    <Box component="form" className={styles.impactSection} onSubmit={onImpactoSave}>
                        <Typography component="h2" className={styles.sectionTitle}>
                            NOSSO IMPACTO
                        </Typography>
                        <Typography className={styles.statusValue}>{totalFormatado}</Typography>
                        <Typography className={styles.secondaryText}>Refeições servidas acumuladas</Typography>
                        <TextField
                            label="Total de refeições servidas"
                            type="number"
                            value={impactoInput}
                            onChange={onImpactoInput}
                            disabled={impactoLoading}
                            fullWidth
                            size="small"
                            error={Boolean(impactoError)}
                            helperText={impactoError || "Informe o total acumulado para iniciar ou ajustar o indicador."}
                            slotProps={{ htmlInput: { min: 0, step: 1, inputMode: "numeric" } }}
                        />
                        <Button type="submit" variant="outlined" disabled={impactoLoading}>
                            {impactoLoading ? "Salvando..." : "Salvar total"}
                        </Button>
                        {impactoSuccess && <Alert severity="success" className={styles.alert}>{impactoSuccess}</Alert>}
                    </Box>
                </Box>
            </CardContent>

            <Dialog open={confirmOpen} onClose={() => !statusLoading && setConfirmOpen(false)} fullWidth maxWidth="xs">
                <DialogTitle>
                    Confirmar {proximoEstadoAberto ? "abertura" : "fechamento"} do restaurante?
                </DialogTitle>
                <DialogContent>
                    <Typography>
                        {proximoEstadoAberto
                            ? "O status público será atualizado para aberto."
                            : "O restaurante será marcado como fechado e as fichas vendidas hoje serão adicionadas ao Nosso Impacto."}
                    </Typography>
                    {statusError && <Alert severity="error" sx={{ mt: 2 }}>{statusError}</Alert>}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setConfirmOpen(false)} disabled={statusLoading}>Cancelar</Button>
                    <Button onClick={confirmarAlteracao} variant="contained" disabled={statusLoading}>
                        Confirmar
                    </Button>
                </DialogActions>
            </Dialog>
        </Card>
    );
}
