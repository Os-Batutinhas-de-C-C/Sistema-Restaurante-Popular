package com.batutinhas.restaurante_pop.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDate;

@Entity
@Table(name = "restaurante_configuracoes")
public class RestauranteConfiguracao {
    @Id
    private Integer id;

    @Column(name = "status_aberto")
    private Boolean statusAberto;

    @Column(name = "impacto_refeicoes")
    private Long impactoRefeicoes;

    @Column(name = "data_inicio_acumulo", nullable = false)
    private LocalDate dataInicioAcumulo;

    protected RestauranteConfiguracao() {}

    public RestauranteConfiguracao(Integer id, LocalDate dataInicioAcumulo) {
        this.id = id;
        this.dataInicioAcumulo = dataInicioAcumulo;
    }

    public Integer getId() { return id; }
    public Boolean getStatusAberto() { return statusAberto; }
    public Long getImpactoRefeicoes() { return impactoRefeicoes; }
    public LocalDate getDataInicioAcumulo() { return dataInicioAcumulo; }

    public void setStatusAberto(Boolean statusAberto) { this.statusAberto = statusAberto; }
    public void setImpactoRefeicoes(Long impactoRefeicoes) { this.impactoRefeicoes = impactoRefeicoes; }
}
