import {
    Box,
    Card,
    IconButton,
    Stack,
    Typography,
} from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import SeletorSemana from "../../SeletorSemana/SeletorSemana";
import styles from "./listaCardapios.module.css";

export default function ListaCardapios({
    cardapios,
    intervaloSelecionado,
    onSelectRange,
    onPreviousRange,
    onNextRange,
    onGenerate,
    generating,
    onEdit,
    onView,
}) {
    return (
        <Card component="section" variant="outlined" className={styles.card}>
            <Box className={styles.header}>
                <Typography component="h1" variant="h5" className={styles.title}>Cardápios</Typography>
                <SeletorSemana
                    intervaloSelecionado={intervaloSelecionado}
                    onSelectRange={onSelectRange}
                    onPreviousRange={onPreviousRange}
                    onNextRange={onNextRange}
                    onGenerate={onGenerate}
                    generating={generating}
                />
            </Box>
            <Stack component="ul" className={styles.list}>
                {cardapios.length > 0 ? cardapios.map((cardapio) => (
                    <Box component="li" className={styles.row} key={cardapio.dia}>
                        <Box className={styles.day}>
                            <Typography className={styles.dayName}>{cardapio.nome}</Typography>
                            <Typography className={styles.dayDate}>{cardapio.data}</Typography>
                        </Box>
                        <Typography className={`${styles.summary} ${!cardapio.refeicao ? styles.pending : ""}`}>
                            <span className={styles.summaryDesktop}>
                                {cardapio.refeicao?.resumo ?? "Pendente"}
                            </span>
                            <span className={styles.summaryMobile}>
                                {cardapio.refeicao ? (() => {
                                    const itens = cardapio.refeicao.resumoItens ?? cardapio.refeicao.resumo?.split(", ") ?? [];
                                    return `${itens.slice(0, 4).join(", ")}${itens.length > 4 ? ", …" : ""}`;
                                })() : "Pendente"}
                            </span>
                        </Typography>
                        <Stack direction="row" className={styles.actions}>
                            <IconButton
                                className={styles.actionButton}
                                aria-label={`Editar cardápio de ${cardapio.nome}`}
                                onClick={() => onEdit(cardapio.dia)}
                            >
                                <EditOutlinedIcon sx={{ fontSize: "var(--rp-action-icon-glyph-size)" }} />
                            </IconButton>
                            <IconButton
                                className={styles.actionButton}
                                aria-label={`Visualizar cardápio de ${cardapio.nome}`}
                                onClick={() => cardapio.refeicao && onView(cardapio)}
                            >
                                <VisibilityOutlinedIcon sx={{ fontSize: "var(--rp-action-icon-glyph-size)" }} />
                            </IconButton>
                        </Stack>
                    </Box>
                )) : (
                    <Typography component="li" className={styles.empty}>
                        {intervaloSelecionado?.from && !intervaloSelecionado?.to
                            ? "Selecione a data final do período."
                            : "Nenhum cardápio encontrado neste período."}
                    </Typography>
                )}
            </Stack>
        </Card>
    );
}
