package com.batutinhas.restaurante_pop.service;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;

@Component
public class ImpactoFechamentoAgendador {
    private static final ZoneId ZONA_NEGOCIO = ZoneId.of("America/Fortaleza");
    private static final LocalTime HORARIO_FECHAMENTO = LocalTime.of(13, 30);

    private final ImpactoRestauranteService impactoRestauranteService;
    private final Clock clock;

    public ImpactoFechamentoAgendador(
            ImpactoRestauranteService impactoRestauranteService,
            @Qualifier("fichasClock") Clock clock) {
        this.impactoRestauranteService = impactoRestauranteService;
        this.clock = clock;
    }

    @Scheduled(cron = "0 30 13 * * MON-FRI", zone = "America/Fortaleza")
    public void finalizarHojeNoHorarioDeFechamento() {
        impactoRestauranteService.finalizarDia(LocalDate.ofInstant(clock.instant(), ZONA_NEGOCIO));
    }

    @EventListener(ApplicationReadyEvent.class)
    public void recuperarFechamentosPendentes() {
        LocalDate hoje = LocalDate.ofInstant(clock.instant(), ZONA_NEGOCIO);
        LocalDate dataInicio = impactoRestauranteService.obterDataInicioAcumulo();
        if (dataInicio.isAfter(hoje)) return;

        for (LocalDate data = dataInicio; !data.isAfter(hoje); data = data.plusDays(1)) {
            boolean diaUtil = data.getDayOfWeek().getValue() <= 5;
            boolean fechamentoAtrasado = data.isBefore(hoje)
                    || (data.equals(hoje) && !LocalTime.ofInstant(clock.instant(), ZONA_NEGOCIO)
                    .isBefore(HORARIO_FECHAMENTO));
            if (diaUtil && fechamentoAtrasado) impactoRestauranteService.finalizarDia(data);
        }
    }
}
