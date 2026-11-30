package com.batutinhas.restaurante_pop.config;

import com.batutinhas.restaurante_pop.model.Refeicao;
import com.batutinhas.restaurante_pop.repository.RefeicaoRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Component
public class RefeicaoSuggestionInitializer implements CommandLineRunner {
    private static final int MINIMUM_REFEICOES = 5;

    private final RefeicaoRepository refeicaoRepository;

    public RefeicaoSuggestionInitializer(RefeicaoRepository refeicaoRepository) {
        this.refeicaoRepository = refeicaoRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        List<Refeicao> existentes = new java.util.ArrayList<>(refeicaoRepository.findAll());
        if (quantidadeDistinta(existentes) >= MINIMUM_REFEICOES) return;

        for (Refeicao sugestao : sugestoesIniciais()) {
            if (quantidadeDistinta(existentes) >= MINIMUM_REFEICOES) break;
            if (existentes.stream().anyMatch(sugestao::equals)) continue;

            var existente = refeicaoRepository.findByComposicao(
                    sugestao.getProteina(), sugestao.getGuarnicao(), sugestao.getAcompanhamento1(),
                    sugestao.getAcompanhamento2(), sugestao.getSuco(), sugestao.getSobremesa(),
                    sugestao.getOpcaoProteica(), sugestao.getSaladaDoDia()
            );
            if (existente.isPresent()) {
                existentes.add(existente.get());
                continue;
            }

            existentes.add(refeicaoRepository.save(sugestao));
        }

        if (quantidadeDistinta(existentes) < MINIMUM_REFEICOES) {
            throw new IllegalStateException("Não foi possível preparar refeições suficientes para a geração automática.");
        }
    }

    private static long quantidadeDistinta(List<Refeicao> refeicoes) {
        return refeicoes.stream().distinct().count();
    }

    private static List<Refeicao> sugestoesIniciais() {
        return List.of(
                criar("Frango ensopado", "Arroz integral", "Feijão carioca", "Abóbora cozida", "Suco de acerola", "Banana", "Ovo cozido", "Alface e tomate", 620),
                criar("Carne moída com legumes", "Purê de batata", "Arroz branco", "Feijão verde", "Suco de caju", "Laranja", "Omelete", "Repolho e cenoura", 680),
                criar("Peixe ao forno", "Macaxeira cozida", "Arroz com cenoura", "Feijão carioca", "Suco de goiaba", "Melancia", "Frango grelhado", "Alface e beterraba", 610),
                criar("Carne de panela", "Cuscuz", "Arroz branco", "Feijão preto", "Suco de manga", "Mamão", "Ovo mexido", "Couve e tomate", 700),
                criar("Frango assado", "Farofa de legumes", "Arroz integral", "Feijão verde", "Suco de maracujá", "Abacaxi", "Torta de legumes", "Pepino e alface", 650)
        );
    }

    private static Refeicao criar(
            String proteina,
            String guarnicao,
            String acompanhamento1,
            String acompanhamento2,
            String suco,
            String sobremesa,
            String opcaoProteica,
            String salada,
            double calorias
    ) {
        Refeicao refeicao = new Refeicao();
        refeicao.setProteina(proteina);
        refeicao.setGuarnicao(guarnicao);
        refeicao.setAcompanhamento1(acompanhamento1);
        refeicao.setAcompanhamento2(acompanhamento2);
        refeicao.setSuco(suco);
        refeicao.setSobremesa(sobremesa);
        refeicao.setOpcaoProteica(opcaoProteica);
        refeicao.setSaladaDoDia(salada);
        refeicao.setCalorias(calorias);
        return refeicao;
    }
}
