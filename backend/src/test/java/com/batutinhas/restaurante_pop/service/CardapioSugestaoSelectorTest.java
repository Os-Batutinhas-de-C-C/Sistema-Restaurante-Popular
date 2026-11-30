package com.batutinhas.restaurante_pop.service;

import com.batutinhas.restaurante_pop.model.Refeicao;
import com.batutinhas.restaurante_pop.model.Semana;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

class CardapioSugestaoSelectorTest {
    @Test
    void selecionaCincoComposicoesCompletasDistintasIgnorandoCaixaEspacosECalorias() {
        List<Refeicao> refeicoes = refeicoesDistintas();
        Refeicao duplicadaComFormatoDiferente = refeicao(" PRATO 1 ", 900);
        duplicadaComFormatoDiferente.setOpcaoProteica("opção 1");
        duplicadaComFormatoDiferente.setAcompanhamento1("acompanhamento 1");
        duplicadaComFormatoDiferente.setAcompanhamento2("acompanhamento 1b");
        duplicadaComFormatoDiferente.setGuarnicao("guarnição 1");
        duplicadaComFormatoDiferente.setSaladaDoDia("salada 1");
        duplicadaComFormatoDiferente.setSobremesa("sobremesa 1");
        duplicadaComFormatoDiferente.setSuco("suco 1");
        refeicoes.add(duplicadaComFormatoDiferente);

        Optional<List<Refeicao>> resultado = CardapioSugestaoSelector.selecionarSemana(List.of(
                semana(refeicoes.subList(0, 5)), semana(List.of(duplicadaComFormatoDiferente))));

        assertTrue(resultado.isPresent());
        assertEquals(5, resultado.get().size());
        assertEquals(5, resultado.get().stream().map(CardapioSugestaoSelectorTest::chave).distinct().count());
        assertTrue(resultado.get().stream().allMatch(CardapioSugestaoSelectorTest::completa));
    }

    @Test
    void rejeitaHistoricoComMenosDeCincoComposicoesCompletas() {
        List<Refeicao> refeicoes = refeicoesDistintas();
        refeicoes.removeLast();
        Refeicao incompleta = refeicao("incompleta", 450);
        incompleta.setSaladaDoDia("   ");
        refeicoes.add(incompleta);

        assertTrue(CardapioSugestaoSelector.selecionarSemana(List.of(semana(refeicoes))).isEmpty());
    }

    @Test
    void sugestaoDiariaExcluiOutrosDiasEEvitaSugestaoAnteriorQuandoHaAlternativa() {
        List<Refeicao> candidatas = new ArrayList<>(refeicoesDistintas());
        candidatas.add(refeicao("prato 6", 456));
        for (int i = 0; i < candidatas.size(); i++) {
            ReflectionTestUtils.setField(candidatas.get(i), "id_refeicao", (long) i + 1);
        }
        Semana atual = semana(List.of(candidatas.get(0), candidatas.get(1), candidatas.get(2),
                candidatas.get(3), candidatas.get(4)));
        List<Semana> historico = List.of(semana(candidatas.subList(0, 5)), semana(List.of(candidatas.get(5))));

        Refeicao sugestao = CardapioSugestaoSelector.sugerirDia(historico, atual, 0, 1L).orElseThrow();

        assertSame(candidatas.get(5), sugestao);
    }

    @Test
    void sugestaoDiariaFalhaQuandoTodasAsRefeicoesElegiveisEstaoNosOutrosDias() {
        List<Refeicao> candidatas = refeicoesDistintas().subList(0, 4);
        Semana atual = semana(java.util.Arrays.asList(null, candidatas.get(0), candidatas.get(1), candidatas.get(2), candidatas.get(3)));

        assertTrue(CardapioSugestaoSelector.sugerirDia(List.of(semana(candidatas)), atual, 0, null).isEmpty());
    }

    @Test
    void sugestaoDiariaPermiteRepetirAnteriorQuandoNaoHaOutraOpcao() {
        Refeicao unica = refeicoesDistintas().getFirst();
        ReflectionTestUtils.setField(unica, "id_refeicao", 7L);

        assertSame(unica, CardapioSugestaoSelector.sugerirDia(List.of(semana(List.of(unica))), null, 0, 7L).orElseThrow());
    }

    private static List<Refeicao> refeicoesDistintas() {
        List<Refeicao> refeicoes = new ArrayList<>();
        for (int i = 1; i <= 5; i++) refeicoes.add(refeicao("prato " + i, 400 + i));
        return refeicoes;
    }

    private static Refeicao refeicao(String proteina, double calorias) {
        Refeicao refeicao = new Refeicao();
        refeicao.setProteina(proteina);
        refeicao.setOpcaoProteica("opção " + proteina.substring(proteina.length() - 1));
        refeicao.setAcompanhamento1("acompanhamento " + proteina.substring(proteina.length() - 1));
        refeicao.setAcompanhamento2("acompanhamento 1b");
        refeicao.setGuarnicao("guarnição " + proteina.substring(proteina.length() - 1));
        refeicao.setSaladaDoDia("salada " + proteina.substring(proteina.length() - 1));
        refeicao.setSobremesa("sobremesa " + proteina.substring(proteina.length() - 1));
        refeicao.setSuco("suco " + proteina.substring(proteina.length() - 1));
        refeicao.setCalorias(calorias);
        return refeicao;
    }

    private static Semana semana(List<Refeicao> refeicoes) {
        Semana semana = new Semana();
        List<Refeicao> posicoes = new ArrayList<>(refeicoes);
        while (posicoes.size() < Semana.QUANTIDADE_DIAS_UTEIS) posicoes.add(null);
        semana.setCardapio(posicoes);
        return semana;
    }

    private static boolean completa(Refeicao refeicao) {
        return List.of(refeicao.getProteina(), refeicao.getOpcaoProteica(), refeicao.getAcompanhamento1(),
                refeicao.getAcompanhamento2(), refeicao.getGuarnicao(), refeicao.getSaladaDoDia(),
                refeicao.getSobremesa(), refeicao.getSuco()).stream().allMatch(valor -> !valor.isBlank());
    }

    private static String chave(Refeicao refeicao) {
        return String.join("|", refeicao.getProteina().trim().toLowerCase(),
                refeicao.getOpcaoProteica().trim().toLowerCase(),
                refeicao.getAcompanhamento1().trim().toLowerCase(),
                refeicao.getAcompanhamento2().trim().toLowerCase(),
                refeicao.getGuarnicao().trim().toLowerCase(),
                refeicao.getSaladaDoDia().trim().toLowerCase(),
                refeicao.getSobremesa().trim().toLowerCase(), refeicao.getSuco().trim().toLowerCase());
    }
}
