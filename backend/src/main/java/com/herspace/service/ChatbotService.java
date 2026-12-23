package com.herspace.service;

import com.herspace.config.JsonUtils;
import com.herspace.entity.ChatbotConversation;
import com.herspace.entity.ChatbotMessage;
import com.herspace.entity.Product;
import com.herspace.integration.GeminiClient;
import com.herspace.repository.ChatbotConversationRepository;
import com.herspace.repository.ChatbotMessageRepository;
import com.herspace.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class ChatbotService {

    private final ChatbotConversationRepository conversationRepository;
    private final ChatbotMessageRepository messageRepository;
    private final ProductRepository productRepository;
    private final CatalogService catalogService;
    private final GeminiClient geminiClient;

    public ChatbotService(
            ChatbotConversationRepository conversationRepository,
            ChatbotMessageRepository messageRepository,
            ProductRepository productRepository,
            CatalogService catalogService,
            GeminiClient geminiClient) {
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.productRepository = productRepository;
        this.catalogService = catalogService;
        this.geminiClient = geminiClient;
    }

    public Map<String, Object> getHistory(Long userId, String sessionKey) {
        ChatbotConversation conv = findConversation(userId, sessionKey).orElse(null);
        if (conv == null) {
            return Map.of("messages", Collections.emptyList(), "aiConfigured", geminiClient.isConfigured());
        }
        List<Map<String, Object>> messages = messageRepository.findByConversationIdOrderByIdAsc(conv.getId())
                .stream().map(this::toMessageMap).toList();
        return Map.of("conversationId", conv.getId(), "messages", messages, "aiConfigured", geminiClient.isConfigured());
    }

    @Transactional
    public Map<String, Object> sendMessage(Long userId, String sessionKey, String userMessage) {
        if (userMessage == null || userMessage.isBlank()) {
            throw new IllegalArgumentException("Please enter a message for the beauty assistant.");
        }
        String effectiveSession = (sessionKey == null || sessionKey.isBlank()) ? "anon_" + UUID.randomUUID() : sessionKey.trim();

        ChatbotConversation conv = findConversation(userId, effectiveSession).orElseGet(() -> {
            ChatbotConversation c = new ChatbotConversation();
            c.setUserId(userId);
            c.setSessionKey(effectiveSession);
            c.setTitle("Beauty Consultation");
            return conversationRepository.save(c);
        });

        ChatbotMessage userMsg = new ChatbotMessage();
        userMsg.setConversationId(conv.getId());
        userMsg.setRole(ChatbotMessage.Role.user);
        userMsg.setContent(userMessage.trim());
        messageRepository.save(userMsg);

        List<Product> catalog = productRepository.findByIsActiveTrueAndIsAiRecommendedTrue();
        String catalogContext = catalog.stream()
                .limit(18)
                .map(p -> "ID=" + p.getId() + " | " + p.getName() + " | ₹" + p.getPrice() + " | " + p.getSubcategory())
                .collect(Collectors.joining("\n"));

        String systemInstruction = """
                You are HerSpace AI, a warm and concise beauty and fashion shopping companion for HerSpace – The Fashion Hub.
                Recommend only products from the live catalog below when relevant, keeping advice friendly and under 120 words.
                Never diagnose medical skin or hair conditions; advise consulting a dermatologist for persistent issues.
                Catalog:
                """ + catalogContext;

        String reply = geminiClient.askBeautyAssistant(systemInstruction, userMessage.trim());

        List<Long> matchedIds = catalog.stream()
                .filter(p -> reply.toLowerCase().contains(p.getName().toLowerCase()))
                .limit(4)
                .map(Product::getId)
                .toList();

        ChatbotMessage botMsg = new ChatbotMessage();
        botMsg.setConversationId(conv.getId());
        botMsg.setRole(ChatbotMessage.Role.assistant);
        botMsg.setContent(reply);
        botMsg.setRecommendedProductIds(JsonUtils.toJson(matchedIds));
        ChatbotMessage savedBot = messageRepository.save(botMsg);

        List<Map<String, Object>> recommendedProducts = matchedIds.isEmpty()
                ? Collections.emptyList()
                : catalogService.enrichProducts(productRepository.findAllById(matchedIds));

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("reply", savedBot.getContent());
        out.put("message", toMessageMap(savedBot));
        out.put("recommendedProducts", recommendedProducts);
        return out;
    }

    @Transactional
    public Map<String, Object> clearHistory(Long userId, String sessionKey) {
        findConversation(userId, sessionKey).ifPresent(conv -> {
            messageRepository.deleteByConversationId(conv.getId());
        });
        return Map.of("ok", true);
    }

    private Optional<ChatbotConversation> findConversation(Long userId, String sessionKey) {
        if (userId != null) {
            var byUser = conversationRepository.findFirstByUserIdOrderByUpdatedAtDesc(userId);
            if (byUser.isPresent()) return byUser;
        }
        if (sessionKey != null && !sessionKey.isBlank()) {
            return conversationRepository.findFirstBySessionKeyOrderByUpdatedAtDesc(sessionKey.trim());
        }
        return Optional.empty();
    }

    private Map<String, Object> toMessageMap(ChatbotMessage m) {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("id", m.getId());
        out.put("role", m.getRole().name());
        out.put("content", m.getContent());
        out.put("recommendedProductIds", JsonUtils.readLongList(m.getRecommendedProductIds()));
        out.put("createdAt", m.getCreatedAt());
        return out;
    }
}
