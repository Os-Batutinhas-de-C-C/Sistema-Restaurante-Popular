package com.batutinhas.restaurante_pop.config;

import com.batutinhas.restaurante_pop.model.Refeicao;
import com.batutinhas.restaurante_pop.repository.RefeicaoRepository;
import org.junit.jupiter.api.Test;

import java.util.Optional;
import java.util.concurrent.atomic.AtomicLong;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class RefeicaoSuggestionInitializerTest {
    private final RefeicaoRepository repository = mock(RefeicaoRepository.class);
    private final RefeicaoSuggestionInitializer initializer = new RefeicaoSuggestionInitializer(repository);

    @Test
    void seedsFiveSuggestionsWhenCatalogIsEmptyAndSkipsSeedingOnNextStartup() {
        AtomicLong count = new AtomicLong();
        when(repository.findAll()).thenAnswer(invocation -> java.util.stream.IntStream.range(0, (int) count.get())
                .mapToObj(index -> {
                    Refeicao refeicao = new Refeicao();
                    refeicao.setProteina("Existente " + index);
                    return refeicao;
                }).toList());
        when(repository.findByComposicao(any(), any(), any(), any(), any(), any(), any(), any()))
                .thenReturn(Optional.empty());
        when(repository.save(any(Refeicao.class))).thenAnswer(invocation -> {
            count.incrementAndGet();
            return invocation.getArgument(0);
        });

        initializer.run();
        initializer.run();

        assertEquals(5, count.get());
        verify(repository, org.mockito.Mockito.times(5)).save(any(Refeicao.class));
    }

    @Test
    void doesNotModifyCatalogWhenItAlreadyHasFiveMeals() {
        when(repository.findAll()).thenReturn(java.util.List.of(refeicao("A"), refeicao("B"), refeicao("C"), refeicao("D"), refeicao("E")));

        initializer.run();

        verify(repository, never()).save(any());
        verify(repository, never()).findByComposicao(any(), any(), any(), any(), any(), any(), any(), any());
    }

    @Test
    void completesPartialCatalogOnlyWithEnoughDistinctSuggestions() {
        var existing = java.util.List.of(refeicao("Existente 1"), refeicao("Existente 2"),
                refeicao("Existente 3"), refeicao("Existente 4"));
        when(repository.findAll()).thenReturn(existing);
        when(repository.findByComposicao(any(), any(), any(), any(), any(), any(), any(), any()))
                .thenReturn(Optional.empty());
        when(repository.save(any(Refeicao.class))).thenAnswer(invocation -> invocation.getArgument(0));

        initializer.run();

        verify(repository).save(any(Refeicao.class));
    }

    private static Refeicao refeicao(String proteina) {
        Refeicao refeicao = new Refeicao();
        refeicao.setProteina(proteina);
        return refeicao;
    }
}
