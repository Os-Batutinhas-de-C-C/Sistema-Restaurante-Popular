package com.batutinhas.restaurante_pop.controller;

import com.batutinhas.restaurante_pop.dto.FichasDiaResponseDTO;
import com.batutinhas.restaurante_pop.dto.ApiErrorDTO;
import com.batutinhas.restaurante_pop.dto.FichasUpdateRequestDTO;
import com.batutinhas.restaurante_pop.service.FichasService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/fichas/hoje")
public class FichasController {
    private final FichasService fichasService;

    public FichasController(FichasService fichasService) {
        this.fichasService = fichasService;
    }

    @GetMapping
    public FichasDiaResponseDTO consultarHoje() {
        return fichasService.consultarHoje();
    }

    @PostMapping("/incrementos")
    public FichasDiaResponseDTO incrementarHoje() {
        return fichasService.incrementarHoje();
    }

    @PutMapping
    public ResponseEntity<?> atualizarHoje(@RequestBody FichasUpdateRequestDTO request) {
        if (request == null || request.entregues() == null || request.entregues().stripTrailingZeros().scale() > 0
                || request.entregues().signum() < 0
                || request.entregues().compareTo(BigDecimal.valueOf(FichasService.CAPACIDADE_DIARIA)) > 0) {
            return ResponseEntity.badRequest().body(new ApiErrorDTO(
                    "FICHAS_INVALID_QUANTITY", "A quantidade precisa estar entre 0 e 300 fichas inteiras."));
        }
        return ResponseEntity.ok(fichasService.atualizarHoje(request.entregues().intValueExact()));
    }
}
