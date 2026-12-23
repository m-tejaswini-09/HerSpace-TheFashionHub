package com.herspace.repository;

import com.herspace.entity.ChatbotConversation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ChatbotConversationRepository extends JpaRepository<ChatbotConversation, Long> {
    Optional<ChatbotConversation> findFirstByUserIdOrderByUpdatedAtDesc(Long userId);
    Optional<ChatbotConversation> findFirstBySessionKeyOrderByUpdatedAtDesc(String sessionKey);
}
