package com.herspace.integration;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Component
public class GeminiClient {

    private static final Logger log = LoggerFactory.getLogger(GeminiClient.class);

    private final String apiKey;
    private final String model;
    private final RestClient restClient;

    public GeminiClient(
            @Value("${herspace.gemini.api-key:}") String apiKey,
            @Value("${herspace.gemini.model:gemini-2.5-flash}") String model) {
        this.apiKey = apiKey;
        this.model = (model == null || model.isBlank()) ? "gemini-2.5-flash" : model.trim();
        this.restClient = RestClient.builder()
                .baseUrl("https://generativelanguage.googleapis.com")
                .build();
    }

    public boolean isConfigured() {
        return apiKey != null && !apiKey.isBlank();
    }

    @SuppressWarnings("unchecked")
    public String askBeautyAssistant(String systemInstruction, String userPrompt) {
        if (!isConfigured()) {
            throw new IllegalStateException("GEMINI_API_KEY is not configured on the backend server.");
        }

        Map<String, Object> payload = Map.of(
                "system_instruction", Map.of("parts", List.of(Map.of("text", systemInstruction))),
                "contents", List.of(Map.of("role", "user", "parts", List.of(Map.of("text", userPrompt))))
        );

        try {
            Map<String, Object> response = restClient.post()
                    .uri("/v1beta/models/{model}:generateContent", model)
                    .header("x-goog-api-key", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .body(Map.class);

            if (response == null) {
                throw new IllegalStateException("Empty response from Gemini API.");
            }

            List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
            if (candidates == null || candidates.isEmpty()) {
                throw new IllegalStateException("Gemini returned no candidates.");
            }

            Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
            if (content == null) {
                throw new IllegalStateException("Gemini returned empty content.");
            }

            List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
            if (parts == null || parts.isEmpty()) {
                throw new IllegalStateException("Gemini returned no text parts.");
            }

            Object text = parts.get(0).get("text");
            if (text == null || text.toString().isBlank()) {
                throw new IllegalStateException("Gemini returned blank text.");
            }
            return text.toString().trim();
        } catch (IllegalStateException ex) {
            throw ex;
        } catch (Exception ex) {
            log.error("Gemini API request failed: {}", ex.getMessage());
            throw new IllegalStateException("AI beauty assistant is temporarily unavailable. Please try again.");
        }
    }
}
