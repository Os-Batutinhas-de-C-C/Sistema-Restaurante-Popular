package com.batutinhas.restaurante_pop.service;

import com.batutinhas.restaurante_pop.dto.FichasDiaResponseDTO;
import com.batutinhas.restaurante_pop.model.ImpactoFechamentoDiario;
import com.batutinhas.restaurante_pop.model.RestauranteConfiguracao;
import com.batutinhas.restaurante_pop.repository.ImpactoFechamentoDiarioRepository;
import com.batutinhas.restaurante_pop.repository.RestauranteConfiguracaoRepository;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;

@Service
public class ImpactoRestauranteService {
    private static final int CONFIGURACAO_ID = 1;
    private static final ZoneId ZONA_NEGOCIO = ZoneId.of("America/Fortaleza");

    private final RestauranteConfiguracaoRepository configuracaoRepository;
    private final ImpactoFechamentoDiarioRepository fechamentoRepository;
    private final FichasTransacaoService fichasTransacaoService;
    private final Clock clock;

    public ImpactoRestauranteService(
            RestauranteConfiguracaoRepository configuracaoRepository,
            ImpactoFechamentoDiarioRepository fechamentoRepository,
            FichasTransacaoService fichasTransacaoService,
            @Qualifier("fichasClock") Clock clock) {
        this.configuracaoRepository = configuracaoRepository;
        this.fechamentoRepository = fechamentoRepository;
        this.fichasTransacaoService = fichasTransacaoService;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public Long consultarImpacto() {
        return configuracaoRepository.findById(CONFIGURACAO_ID)
                .map(RestauranteConfiguracao::getImpactoRefeicoes)
                .orElse(null);
    }

    @Transactional
    public Long atualizarImpacto(Long refeicoesServidas) {
        if (refeicoesServidas == null || refeicoesServidas < 0) {
            throw new IllegalArgumentException("O total de refeições servidas precisa ser um inteiro não negativo.");
        }
        RestauranteConfiguracao configuracao = obterConfiguracaoBloqueada();
        configuracao.setImpactoRefeicoes(refeicoesServidas);
        return refeicoesServidas;
    }

    @Transactional
    public boolean finalizarDia(LocalDate data) {
        if (data == null) throw new IllegalArgumentException("A data de fechamento é obrigatória.");

        RestauranteConfiguracao configuracao = obterConfiguracaoBloqueada();
        if (data.isBefore(configuracao.getDataInicioAcumulo())) return false;
        if (fechamentoRepository.existsById(data)) return false;

        FichasDiaResponseDTO fichas = fichasTransacaoService.consultar(data);
        long acumuladoAtual = configuracao.getImpactoRefeicoes() == null
                ? 0L
                : configuracao.getImpactoRefeicoes();
        configuracao.setImpactoRefeicoes(Math.addExact(acumuladoAtual, fichas.entregues()));
        fechamentoRepository.save(new ImpactoFechamentoDiario(data, fichas.entregues()));
        return true;
    }

    @Transactional(readOnly = true)
    public LocalDate obterDataInicioAcumulo() {
        return configuracaoRepository.findById(CONFIGURACAO_ID)
                .map(RestauranteConfiguracao::getDataInicioAcumulo)
                .orElse(LocalDate.ofInstant(clock.instant(), ZONA_NEGOCIO));
    }

    private RestauranteConfiguracao obterConfiguracaoBloqueada() {
        return configuracaoRepository.buscarSingletonParaAtualizacao()
                .orElseGet(() -> configuracaoRepository.saveAndFlush(new RestauranteConfiguracao(
                        CONFIGURACAO_ID,
                        LocalDate.ofInstant(clock.instant(), ZONA_NEGOCIO))));
    }
}
