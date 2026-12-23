package com.herspace.repository;

import com.herspace.entity.ChatbotMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChatbotMessageRepository extends JpaRepository<ChatbotMessage, Long> {
    List<ChatbotMessage> findByConversationIdOrderByIdAsc(Long conversationId);
    void deleteByConversationId(Long conversationId);
}
