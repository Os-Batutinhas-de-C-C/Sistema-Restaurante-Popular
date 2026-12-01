package com.batutinhas.restaurante_pop.controller;

import com.batutinhas.restaurante_pop.dto.ApiErrorDTO;
import com.batutinhas.restaurante_pop.dto.StatusRestauranteResponseDTO;
import com.batutinhas.restaurante_pop.dto.StatusRestauranteUpdateDTO;
import com.batutinhas.restaurante_pop.service.StatusRestauranteService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/status-restaurante")
public class StatusRestauranteController {
    private final StatusRestauranteService statusRestauranteService;

    public StatusRestauranteController(StatusRestauranteService statusRestauranteService) {
        this.statusRestauranteService = statusRestauranteService;
    }

    @GetMapping
    public StatusRestauranteResponseDTO consultar() {
        return statusRestauranteService.consultarStatus();
    }

    @PutMapping
    public ResponseEntity<?> atualizar(@RequestBody StatusRestauranteUpdateDTO request) {
        if (request == null || request.aberto() == null) {
            return ResponseEntity.badRequest().body(new ApiErrorDTO(
                    "STATUS_INVALID", "Informe se o restaurante ficará aberto."));
        }
        return ResponseEntity.ok(statusRestauranteService.atualizarStatus(request.aberto()));
    }
}
