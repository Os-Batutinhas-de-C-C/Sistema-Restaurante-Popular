package com.batutinhas.restaurante_pop.service;

import com.batutinhas.restaurante_pop.dto.FichasDiaResponseDTO;
import com.batutinhas.restaurante_pop.model.ImpactoFechamentoDiario;
import com.batutinhas.restaurante_pop.model.RestauranteConfiguracao;
import com.batutinhas.restaurante_pop.repository.ImpactoFechamentoDiarioRepository;
import com.batutinhas.restaurante_pop.repository.RestauranteConfiguracaoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ImpactoRestauranteServiceTest {
    private static final LocalDate DATA = LocalDate.of(2026, 12, 1);

    @Mock private RestauranteConfiguracaoRepository configuracaoRepository;
    @Mock private ImpactoFechamentoDiarioRepository fechamentoRepository;
    @Mock private FichasTransacaoService fichasTransacaoService;

    private RestauranteConfiguracao configuracao;
    private ImpactoRestauranteService service;

    @BeforeEach
    void configurar() {
        configuracao = new RestauranteConfiguracao(1, DATA);
        configuracao.setImpactoRefeicoes(100L);
        service = new ImpactoRestauranteService(
                configuracaoRepository,
                fechamentoRepository,
                fichasTransacaoService,
                Clock.fixed(DATA.atTime(15, 0).toInstant(ZoneOffset.UTC), ZoneOffset.UTC));
    }

    @Test
    void finalizaDataSomandoFichasUmaUnicaVez() {
        when(configuracaoRepository.buscarSingletonParaAtualizacao()).thenReturn(Optional.of(configuracao));
        when(fechamentoRepository.existsById(DATA)).thenReturn(false, true);
        when(fichasTransacaoService.consultar(DATA))
                .thenReturn(new FichasDiaResponseDTO(DATA, 57, 300, 243, true));

        assertTrue(service.finalizarDia(DATA));
        assertFalse(service.finalizarDia(DATA));

        assertEquals(157L, configuracao.getImpactoRefeicoes());
        ArgumentCaptor<ImpactoFechamentoDiario> fechamento = ArgumentCaptor.forClass(ImpactoFechamentoDiario.class);
        verify(fechamentoRepository).save(fechamento.capture());
        assertEquals(DATA, fechamento.getValue().getData());
        assertEquals(57, fechamento.getValue().getFichasAcumuladas());
        verify(fichasTransacaoService).consultar(DATA);
    }

    @Test
    void naoFinalizaDataAnteriorAoInicioDaAcumulacao() {
        configuracao = new RestauranteConfiguracao(1, DATA);
        when(configuracaoRepository.buscarSingletonParaAtualizacao()).thenReturn(Optional.of(configuracao));

        assertFalse(service.finalizarDia(DATA.minusDays(1)));

        verify(fechamentoRepository, never()).save(any());
        verify(fichasTransacaoService, never()).consultar(any());
    }

    @Test
    void comecaAcumuladoEmZeroQuandoAindaNaoHaviaValorInicial() {
        when(configuracaoRepository.buscarSingletonParaAtualizacao()).thenReturn(Optional.of(configuracao));
        configuracao.setImpactoRefeicoes(null);
        when(fechamentoRepository.existsById(DATA)).thenReturn(false);
        when(fichasTransacaoService.consultar(DATA))
                .thenReturn(new FichasDiaResponseDTO(DATA, 12, 300, 288, true));

        assertTrue(service.finalizarDia(DATA));

        assertEquals(12L, configuracao.getImpactoRefeicoes());
    }
}
