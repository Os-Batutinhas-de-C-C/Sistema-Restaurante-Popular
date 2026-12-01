import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Typography,
} from "@mui/material";
import styles from "./modalRefeicao.module.css";

export default function ModalRefeicao({ refeicao, onClose }) {
    const detalhes = refeicao ? [
        ["Prato principal", refeicao.refeicao.pratoProteico],
        ["Opção proteica", refeicao.refeicao.opcaoProteica],
        ["Acompanhamento 1", refeicao.refeicao.acompanhamento1],
        ["Acompanhamento 2", refeicao.refeicao.acompanhamento2],
        ["Guarnição", refeicao.refeicao.guarnicao],
        ["Salada", refeicao.refeicao.saladaDoDia],
        ["Sobremesa", refeicao.refeicao.sobremesa],
        ["Suco", refeicao.refeicao.sucoNatural],
        ["Valor Calórico Estimado (kcal)", refeicao.refeicao.valorCalorico],
    ].filter(([, valor]) => valor !== "" && valor != null) : [];

    return (
        <Dialog
            open={Boolean(refeicao)}
            onClose={onClose}
            aria-labelledby="meal-dialog-title"
            fullWidth
            maxWidth="sm"
        >
            {refeicao && (
                <>
                    <DialogTitle id="meal-dialog-title">
                        {refeicao.nome} · {refeicao.data}
                    </DialogTitle>
                    <DialogContent dividers>
                        {detalhes.map(([rotulo, valor]) => (
                            <Typography className={styles.detail} key={rotulo}>
                                <strong>{rotulo}:</strong> {valor}
                            </Typography>
                        ))}
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={onClose}>Fechar</Button>
                    </DialogActions>
                </>
            )}
        </Dialog>
    );
}
