package com.batutinhas.restaurante_pop.service;

import com.batutinhas.restaurante_pop.dto.StatusRestauranteResponseDTO;
import com.batutinhas.restaurante_pop.model.RestauranteConfiguracao;
import com.batutinhas.restaurante_pop.repository.RestauranteConfiguracaoRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StatusRestauranteServiceTest {
    @Mock private RestauranteConfiguracaoRepository configuracaoRepository;
    @Mock private ImpactoRestauranteService impactoRestauranteService;

    @Test
    void fechamentoManualFinalizaImpactoAntesDeAtualizarStatus() {
        LocalDate hoje = LocalDate.of(2026, 12, 1);
        RestauranteConfiguracao configuracao = new RestauranteConfiguracao(1, hoje);
        Clock clock = Clock.fixed(Instant.parse("2026-12-01T17:00:00Z"), ZoneOffset.UTC);
        when(configuracaoRepository.buscarSingletonParaAtualizacao()).thenReturn(Optional.of(configuracao));
        StatusRestauranteService service = new StatusRestauranteService(
                configuracaoRepository, impactoRestauranteService, clock);

        StatusRestauranteResponseDTO resposta = service.atualizarStatus(false);

        verify(impactoRestauranteService).finalizarDia(hoje);
        assertEquals(Boolean.FALSE, configuracao.getStatusAberto());
        assertEquals(new StatusRestauranteResponseDTO(false, "manual"), resposta);
    }

    @Test
    void usaHorarioAutomaticoEmFortalezaQuandoNaoHaOverride() {
        LocalDate hoje = LocalDate.of(2026, 12, 1);
        RestauranteConfiguracao configuracao = new RestauranteConfiguracao(1, hoje);
        Clock clock = Clock.fixed(Instant.parse("2026-12-01T15:00:00Z"), ZoneOffset.UTC);
        when(configuracaoRepository.findById(1)).thenReturn(Optional.of(configuracao));
        StatusRestauranteService service = new StatusRestauranteService(
                configuracaoRepository, impactoRestauranteService, clock);

        StatusRestauranteResponseDTO resposta = service.consultarStatus();

        assertEquals(new StatusRestauranteResponseDTO(true, "automatico"), resposta);
    }
}
