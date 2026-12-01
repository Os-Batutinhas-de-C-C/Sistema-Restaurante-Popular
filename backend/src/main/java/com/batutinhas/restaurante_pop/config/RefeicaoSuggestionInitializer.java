package com.batutinhas.restaurante_pop.config;

import com.batutinhas.restaurante_pop.model.Refeicao;
import com.batutinhas.restaurante_pop.model.Semana;
import com.batutinhas.restaurante_pop.repository.RefeicaoRepository;
import com.batutinhas.restaurante_pop.repository.SemanaRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Component
public class RefeicaoSuggestionInitializer implements CommandLineRunner {
    private static final int MINIMUM_REFEICOES = 5;

    private static final ZoneId ZONE_ID = ZoneId.of("America/Fortaleza");

    private final SemanaRepository semanaRepository;
    private final RefeicaoRepository refeicaoRepository;

    public RefeicaoSuggestionInitializer(SemanaRepository semanaRepository, RefeicaoRepository refeicaoRepository) {
        this.semanaRepository = semanaRepository;
        this.refeicaoRepository = refeicaoRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        LocalDate segundaAtual = LocalDate.now(ZONE_ID).with(DayOfWeek.MONDAY);
        List<Refeicao> historico = carregarRefeicoesHistoricas(segundaAtual);
        if (historico.size() >= MINIMUM_REFEICOES) return;

        for (Refeicao sugestao : sugestoesIniciais()) {
            if (historico.size() >= MINIMUM_REFEICOES) break;
            if (historico.stream().anyMatch(sugestao::equals)) continue;

            var existente = refeicaoRepository.findByComposicao(
                    sugestao.getProteina(), sugestao.getGuarnicao(), sugestao.getAcompanhamento1(),
                    sugestao.getAcompanhamento2(), sugestao.getSuco(), sugestao.getSobremesa(),
                    sugestao.getOpcaoProteica(), sugestao.getSaladaDoDia()
            );
            historico.add(existente.orElseGet(() -> refeicaoRepository.save(sugestao)));
        }

        if (historico.size() < MINIMUM_REFEICOES) {
            throw new IllegalStateException("Não foi possível preparar histórico suficiente para a geração automática.");
        }

        LocalDate dataSeed = segundaAtual.minusWeeks(2);
        while (semanaRepository.findByData(dataSeed).isPresent()) {
            dataSeed = dataSeed.minusWeeks(1);
        }
        Semana semanaHistorica = new Semana();
        semanaHistorica.setData(dataSeed);
        semanaHistorica.setCardapio(new ArrayList<>(historico.subList(0, MINIMUM_REFEICOES)));
        semanaRepository.save(semanaHistorica);
    }

    private List<Refeicao> carregarRefeicoesHistoricas(LocalDate antesDe) {
        return semanaRepository.findAllByDataBeforeOrderByDataAsc(antesDe).stream()
                .flatMap(semana -> semana.getCardapio().stream())
                .filter(Objects::nonNull)
                .distinct()
                .collect(Collectors.toCollection(ArrayList::new));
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
