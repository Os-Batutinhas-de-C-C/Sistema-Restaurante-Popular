package com.batutinhas.restaurante_pop.repository;

import com.batutinhas.restaurante_pop.model.ImpactoFechamentoDiario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;

public interface ImpactoFechamentoDiarioRepository extends JpaRepository<ImpactoFechamentoDiario, LocalDate> {}
