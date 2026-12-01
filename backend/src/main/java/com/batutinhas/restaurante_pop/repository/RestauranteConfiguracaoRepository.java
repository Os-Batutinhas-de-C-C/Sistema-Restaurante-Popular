package com.batutinhas.restaurante_pop.repository;

import com.batutinhas.restaurante_pop.model.RestauranteConfiguracao;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface RestauranteConfiguracaoRepository extends JpaRepository<RestauranteConfiguracao, Integer> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select config from RestauranteConfiguracao config where config.id = 1")
    Optional<RestauranteConfiguracao> buscarSingletonParaAtualizacao();
}
