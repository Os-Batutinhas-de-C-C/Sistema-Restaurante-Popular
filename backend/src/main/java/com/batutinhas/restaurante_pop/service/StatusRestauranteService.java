package com.batutinhas.restaurante_pop.service;

import com.batutinhas.restaurante_pop.dto.StatusRestauranteResponseDTO;
import com.batutinhas.restaurante_pop.model.RestauranteConfiguracao;
import com.batutinhas.restaurante_pop.repository.RestauranteConfiguracaoRepository;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;

@Service
public class StatusRestauranteService {
    private static final int CONFIGURACAO_ID = 1;
    private static final ZoneId ZONA_NEGOCIO = ZoneId.of("America/Fortaleza");
    private static final LocalTime ABRE = LocalTime.of(10, 30);
    private static final LocalTime FECHA = LocalTime.of(13, 30);

    private final RestauranteConfiguracaoRepository configuracaoRepository;
    private final ImpactoRestauranteService impactoRestauranteService;
    private final Clock clock;

    public StatusRestauranteService(
            RestauranteConfiguracaoRepository configuracaoRepository,
            ImpactoRestauranteService impactoRestauranteService,
            @Qualifier("fichasClock") Clock clock) {
        this.configuracaoRepository = configuracaoRepository;
        this.impactoRestauranteService = impactoRestauranteService;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public StatusRestauranteResponseDTO consultarStatus() {
        RestauranteConfiguracao configuracao = configuracaoRepository.findById(CONFIGURACAO_ID).orElse(null);
        if (configuracao != null && configuracao.getStatusAberto() != null) {
            return new StatusRestauranteResponseDTO(configuracao.getStatusAberto(), "manual");
        }
        return new StatusRestauranteResponseDTO(estaNoHorarioAutomatico(), "automatico");
    }

    @Transactional
    public StatusRestauranteResponseDTO atualizarStatus(Boolean aberto) {
        if (aberto == null) throw new IllegalArgumentException("Informe se o restaurante ficará aberto.");

        LocalDate hoje = LocalDate.ofInstant(clock.instant(), ZONA_NEGOCIO);
        if (!aberto) impactoRestauranteService.finalizarDia(hoje);

        RestauranteConfiguracao configuracao = configuracaoRepository.buscarSingletonParaAtualizacao()
                .orElseGet(() -> configuracaoRepository.saveAndFlush(new RestauranteConfiguracao(CONFIGURACAO_ID, hoje)));
        configuracao.setStatusAberto(aberto);
        return new StatusRestauranteResponseDTO(aberto, "manual");
    }

    private boolean estaNoHorarioAutomatico() {
        ZonedDateTime agora = ZonedDateTime.ofInstant(clock.instant(), ZONA_NEGOCIO);
        int diaSemana = agora.getDayOfWeek().getValue();
        LocalTime horario = agora.toLocalTime();
        return diaSemana <= 5 && !horario.isBefore(ABRE) && horario.isBefore(FECHA);
    }
}
