package com.batutinhas.restaurante_pop.exception;

public class CardapioSugestaoException extends RuntimeException {
    private final String code;

    public CardapioSugestaoException(String code, String message) {
        super(message);
        this.code = code;
    }

    public String getCode() {
        return code;
    }
}
