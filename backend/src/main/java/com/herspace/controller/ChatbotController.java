package com.herspace.controller;

import com.herspace.config.SecurityContextUtils;
import com.herspace.service.ChatbotService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/chatbot")
public class ChatbotController {

    private final ChatbotService chatbotService;

    public ChatbotController(ChatbotService chatbotService) {
        this.chatbotService = chatbotService;
    }

    public record ChatRequest(@NotBlank String message) {}

    @GetMapping("/history")
    public Map<String, Object> history(@RequestHeader(value = "X-Session-Key", required = false) String sessionKey) {
        return chatbotService.getHistory(SecurityContextUtils.currentUserIdOrNull(), sessionKey);
    }

    @PostMapping("/message")
    public Map<String, Object> sendMessage(
            @RequestHeader(value = "X-Session-Key", required = false) String sessionKey,
            @Valid @RequestBody ChatRequest request) {
        return chatbotService.sendMessage(SecurityContextUtils.currentUserIdOrNull(), sessionKey, request.message());
    }

    @DeleteMapping("/history")
    public Map<String, Object> clear(@RequestHeader(value = "X-Session-Key", required = false) String sessionKey) {
        return chatbotService.clearHistory(SecurityContextUtils.currentUserIdOrNull(), sessionKey);
    }
}
