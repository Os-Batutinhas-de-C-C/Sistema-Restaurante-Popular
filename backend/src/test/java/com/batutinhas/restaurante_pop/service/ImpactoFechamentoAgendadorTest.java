package com.batutinhas.restaurante_pop.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZoneOffset;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ImpactoFechamentoAgendadorTest {
    private static final ZoneId FORTALEZA = ZoneId.of("America/Fortaleza");

    @Mock private ImpactoRestauranteService impactoService;

    @Test
    void recuperaDiasUteisComFechamentoPendenteSemProcessarFimDeSemana() {
        LocalDate inicio = LocalDate.of(2026, 11, 27); // sexta-feira
        Clock clock = Clock.fixed(Instant.parse("2026-12-01T17:00:00Z"), ZoneOffset.UTC);
        when(impactoService.obterDataInicioAcumulo()).thenReturn(inicio);
        ImpactoFechamentoAgendador agendador = new ImpactoFechamentoAgendador(impactoService, clock);

        agendador.recuperarFechamentosPendentes();

        verify(impactoService).finalizarDia(LocalDate.of(2026, 11, 27));
        verify(impactoService).finalizarDia(LocalDate.of(2026, 11, 30));
        verify(impactoService).finalizarDia(LocalDate.of(2026, 12, 1));
    }

    @Test
    void agendamentoFinalizaDataLocalAsTrezeETrinta() {
        Clock clock = Clock.fixed(Instant.parse("2026-12-01T16:30:00Z"), ZoneOffset.UTC);
        ImpactoFechamentoAgendador agendador = new ImpactoFechamentoAgendador(impactoService, clock);

        agendador.finalizarHojeNoHorarioDeFechamento();

        verify(impactoService).finalizarDia(LocalDate.of(2026, 12, 1));
    }
}
