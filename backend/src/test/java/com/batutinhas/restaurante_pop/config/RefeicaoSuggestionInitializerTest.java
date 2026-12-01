package com.batutinhas.restaurante_pop.config;

import com.batutinhas.restaurante_pop.model.Refeicao;
import com.batutinhas.restaurante_pop.model.Semana;
import com.batutinhas.restaurante_pop.repository.RefeicaoRepository;
import com.batutinhas.restaurante_pop.repository.SemanaRepository;
import org.junit.jupiter.api.Test;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class RefeicaoSuggestionInitializerTest {
    private final RefeicaoRepository refeicaoRepository = mock(RefeicaoRepository.class);
    private final SemanaRepository semanaRepository = mock(SemanaRepository.class);
    private final RefeicaoSuggestionInitializer initializer =
            new RefeicaoSuggestionInitializer(semanaRepository, refeicaoRepository);

    @Test
    void seedsHistoricalWeekWhenHistoryIsEmptyAndSkipsSeedingOnNextStartup() {
        AtomicReference<Semana> semanaSalva = new AtomicReference<>();
        when(semanaRepository.findAllByDataBeforeOrderByDataAsc(any()))
                .thenAnswer(invocation -> semanaSalva.get() == null ? List.of() : List.of(semanaSalva.get()));
        when(semanaRepository.findByData(any())).thenReturn(Optional.empty());
        when(semanaRepository.save(any(Semana.class))).thenAnswer(invocation -> {
            Semana semana = invocation.getArgument(0);
            semanaSalva.set(semana);
            return semana;
        });
        when(refeicaoRepository.findByComposicao(any(), any(), any(), any(), any(), any(), any(), any()))
                .thenReturn(Optional.empty());
        when(refeicaoRepository.save(any(Refeicao.class))).thenAnswer(invocation -> invocation.getArgument(0));

        initializer.run();
        initializer.run();

        assertNotNull(semanaSalva.get());
        assertEquals(5, semanaSalva.get().getCardapio().stream().filter(java.util.Objects::nonNull).count());
        assertEquals(5, semanaSalva.get().getCardapio().stream().distinct().count());
        assertEquals(DayOfWeek.MONDAY, semanaSalva.get().getData().getDayOfWeek());
        assertTrue(semanaSalva.get().getData().isBefore(LocalDate.now(ZoneId.of("America/Fortaleza"))));
        verify(semanaRepository).save(any(Semana.class));
        verify(refeicaoRepository, org.mockito.Mockito.times(5)).save(any(Refeicao.class));
    }

    @Test
    void doesNotSeedWhenHistoryAlreadyHasFiveDistinctMeals() {
        Semana historica = semanaHistorica(LocalDate.now(ZoneId.of("America/Fortaleza"))
                .with(DayOfWeek.MONDAY).minusWeeks(2), List.of(
                refeicao("A"), refeicao("B"), refeicao("C"), refeicao("D"), refeicao("E")));
        when(semanaRepository.findAllByDataBeforeOrderByDataAsc(any())).thenReturn(List.of(historica));

        initializer.run();

        verify(semanaRepository, never()).save(any());
        verify(refeicaoRepository, never()).save(any());
        verify(refeicaoRepository, never()).findByComposicao(any(), any(), any(), any(), any(), any(), any(), any());
    }

    @Test
    void completesPartialHistoryWithDistinctMealsAndLinksThemToSeedWeek() {
        var existing = List.of(refeicao("Existente 1"), refeicao("Existente 2"),
                refeicao("Existente 3"), refeicao("Existente 4"));
        Semana historicaParcial = semanaHistorica(LocalDate.now(ZoneId.of("America/Fortaleza"))
                .with(DayOfWeek.MONDAY).minusWeeks(2), Arrays.asList(existing.get(0), existing.get(1), existing.get(2), existing.get(3), null));
        when(semanaRepository.findAllByDataBeforeOrderByDataAsc(any())).thenReturn(List.of(historicaParcial));
        when(semanaRepository.findByData(any())).thenReturn(Optional.empty());
        when(semanaRepository.save(any(Semana.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(refeicaoRepository.findByComposicao(any(), any(), any(), any(), any(), any(), any(), any()))
                .thenReturn(Optional.empty());
        when(refeicaoRepository.save(any(Refeicao.class))).thenAnswer(invocation -> invocation.getArgument(0));

        initializer.run();

        var captor = org.mockito.ArgumentCaptor.forClass(Semana.class);
        verify(semanaRepository).save(captor.capture());
        assertEquals(5, captor.getValue().getCardapio().stream().filter(java.util.Objects::nonNull).count());
        assertEquals(5, captor.getValue().getCardapio().stream().distinct().count());
        verify(refeicaoRepository).save(any(Refeicao.class));
    }

    private static Semana semanaHistorica(LocalDate data, List<Refeicao> cardapio) {
        Semana semana = new Semana();
        semana.setData(data);
        semana.setCardapio(new ArrayList<>(cardapio));
        return semana;
    }

    private static Refeicao refeicao(String proteina) {
        Refeicao refeicao = new Refeicao();
        refeicao.setProteina(proteina);
        return refeicao;
    }
}
