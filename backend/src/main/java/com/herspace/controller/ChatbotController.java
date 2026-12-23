package com.herspace.controller;

import com.herspace.entity.Product;
import com.herspace.integration.GeminiClient;
import com.herspace.repository.ProductRepository;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/chatbot")
public class ChatbotController {

    private final ProductRepository productRepository;
    private final GeminiClient geminiClient;

    public ChatbotController(ProductRepository productRepository, GeminiClient geminiClient) {
        this.productRepository = productRepository;
        this.geminiClient = geminiClient;
    }

    public record ChatRequest(@NotBlank String message) {}

    @PostMapping("/message")
    public ResponseEntity<Map<String, Object>> sendMessage(@RequestBody ChatRequest request) {
        List<Product> catalog = productRepository.findByIsActiveTrueAndIsAiRecommendedTrue();
        String catalogContext = catalog.stream()
                .limit(12)
                .map(p -> p.getName() + " | ₹" + p.getPrice() + " | " + p.getSubcategory())
                .collect(Collectors.joining("\n"));

        String systemInstruction = """
                You are HerSpace AI, a warm personal beauty companion.
                Only recommend products from the HerSpace catalog provided below.
                Never diagnose medical conditions; refer persistent concerns to a dermatologist.
                Catalog:
                """ + catalogContext;

        String reply = geminiClient.askBeautyAssistant(systemInstruction, request.message());
        return ResponseEntity.ok(Map.of("reply", reply));
    }
}
