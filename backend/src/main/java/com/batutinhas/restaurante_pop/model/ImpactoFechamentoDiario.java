package com.batutinhas.restaurante_pop.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDate;

@Entity
@Table(name = "impacto_fechamentos_diarios")
public class ImpactoFechamentoDiario {
    @Id
    @Column(name = "data")
    private LocalDate data;

    @Column(name = "fichas_acumuladas", nullable = false)
    private int fichasAcumuladas;

    protected ImpactoFechamentoDiario() {}

    public ImpactoFechamentoDiario(LocalDate data, int fichasAcumuladas) {
        this.data = data;
        this.fichasAcumuladas = fichasAcumuladas;
    }

    public LocalDate getData() { return data; }
    public int getFichasAcumuladas() { return fichasAcumuladas; }
}
