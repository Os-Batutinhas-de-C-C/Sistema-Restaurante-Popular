package com.batutinhas.restaurante_pop.controller;

import com.batutinhas.restaurante_pop.dto.ApiErrorDTO;
import com.batutinhas.restaurante_pop.dto.ImpactoRestauranteResponseDTO;
import com.batutinhas.restaurante_pop.dto.ImpactoRestauranteUpdateDTO;
import com.batutinhas.restaurante_pop.service.ImpactoRestauranteService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/impacto-restaurante")
public class ImpactoRestauranteController {
    private final ImpactoRestauranteService impactoRestauranteService;

    public ImpactoRestauranteController(ImpactoRestauranteService impactoRestauranteService) {
        this.impactoRestauranteService = impactoRestauranteService;
    }

    @GetMapping
    public ImpactoRestauranteResponseDTO consultar() {
        return new ImpactoRestauranteResponseDTO(impactoRestauranteService.consultarImpacto());
    }

    @PutMapping
    public ResponseEntity<?> atualizar(@RequestBody ImpactoRestauranteUpdateDTO request) {
        if (request == null || request.refeicoesServidas() == null || request.refeicoesServidas() < 0) {
            return ResponseEntity.badRequest().body(new ApiErrorDTO(
                    "IMPACTO_INVALID", "Informe um total inteiro não negativo de refeições servidas."));
        }
        Long total = impactoRestauranteService.atualizarImpacto(request.refeicoesServidas());
        return ResponseEntity.ok(new ImpactoRestauranteResponseDTO(total));
    }
}
