package com.batutinhas.restaurante_pop.service;

import com.batutinhas.restaurante_pop.model.Refeicao;
import com.batutinhas.restaurante_pop.model.Semana;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.HashSet;
import java.util.concurrent.ThreadLocalRandom;

final class CardapioSugestaoSelector {
    private CardapioSugestaoSelector() {
    }

    static Optional<List<Refeicao>> selecionarSemana(List<Semana> historico) {
        Map<String, Refeicao> unicas = new LinkedHashMap<>();
        if (historico != null) {
            for (Semana semana : historico) {
                if (semana == null) continue;
                for (Refeicao refeicao : semana.getCardapio()) {
                    if (completa(refeicao)) unicas.putIfAbsent(chave(refeicao), refeicao);
                }
            }
        }

        if (unicas.size() < Semana.QUANTIDADE_DIAS_UTEIS) return Optional.empty();
        List<Refeicao> candidatas = new ArrayList<>(unicas.values());
        java.util.Collections.shuffle(candidatas);
        return Optional.of(new ArrayList<>(candidatas.subList(0, Semana.QUANTIDADE_DIAS_UTEIS)));
    }

    static Optional<Refeicao> sugerirDia(
            List<Semana> historico,
            Semana semanaSelecionada,
            int indiceDia,
            Long idSugestaoAnterior
    ) {
        if (indiceDia < 0 || indiceDia >= Semana.QUANTIDADE_DIAS_UTEIS) return Optional.empty();

        Map<String, Refeicao> unicas = new LinkedHashMap<>();
        if (historico != null) {
            for (Semana semana : historico) {
                if (semana == null) continue;
                for (Refeicao refeicao : semana.getCardapio()) {
                    if (completa(refeicao)) unicas.putIfAbsent(chave(refeicao), refeicao);
                }
            }
        }

        Set<String> usadasNosOutrosDias = new HashSet<>();
        if (semanaSelecionada != null) {
            List<Refeicao> cardapio = semanaSelecionada.getCardapio();
            for (int indice = 0; indice < cardapio.size(); indice++) {
                Refeicao refeicao = cardapio.get(indice);
                if (indice != indiceDia && completa(refeicao)) usadasNosOutrosDias.add(chave(refeicao));
            }
        }

        List<Refeicao> candidatas = unicas.values().stream()
                .filter(refeicao -> !usadasNosOutrosDias.contains(chave(refeicao)))
                .toList();
        if (candidatas.isEmpty()) return Optional.empty();

        List<Refeicao> alternativas = idSugestaoAnterior == null
                ? candidatas
                : candidatas.stream().filter(refeicao -> refeicao.getIdRefeicao() != idSugestaoAnterior).toList();
        List<Refeicao> elegiveis = alternativas.isEmpty() ? candidatas : alternativas;
        return Optional.of(elegiveis.get(ThreadLocalRandom.current().nextInt(elegiveis.size())));
    }

    private static boolean completa(Refeicao refeicao) {
        return refeicao != null
                && preenchido(refeicao.getProteina())
                && preenchido(refeicao.getOpcaoProteica())
                && preenchido(refeicao.getAcompanhamento1())
                && preenchido(refeicao.getAcompanhamento2())
                && preenchido(refeicao.getGuarnicao())
                && preenchido(refeicao.getSaladaDoDia())
                && preenchido(refeicao.getSobremesa())
                && preenchido(refeicao.getSuco())
                && Double.isFinite(refeicao.getCalorias())
                && refeicao.getCalorias() >= 0;
    }

    private static boolean preenchido(String valor) {
        return valor != null && !valor.trim().isEmpty();
    }

    private static String chave(Refeicao refeicao) {
        return String.join("\u001f",
                normalizar(refeicao.getProteina()),
                normalizar(refeicao.getOpcaoProteica()),
                normalizar(refeicao.getAcompanhamento1()),
                normalizar(refeicao.getAcompanhamento2()),
                normalizar(refeicao.getGuarnicao()),
                normalizar(refeicao.getSaladaDoDia()),
                normalizar(refeicao.getSobremesa()),
                normalizar(refeicao.getSuco())
        );
    }

    private static String normalizar(String valor) {
        return valor.trim().toLowerCase(Locale.forLanguageTag("pt-BR"));
    }
}
