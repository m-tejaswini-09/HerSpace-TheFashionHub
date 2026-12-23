package com.herspace.service;

import com.herspace.entity.CommunityPost;
import com.herspace.entity.NewsletterSubscriber;
import com.herspace.entity.User;
import com.herspace.exception.ResourceNotFoundException;
import com.herspace.repository.CommunityPostRepository;
import com.herspace.repository.NewsletterSubscriberRepository;
import com.herspace.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class CommunityService {

    private final CommunityPostRepository postRepository;
    private final NewsletterSubscriberRepository newsletterRepository;
    private final UserRepository userRepository;

    public CommunityService(
            CommunityPostRepository postRepository,
            NewsletterSubscriberRepository newsletterRepository,
            UserRepository userRepository) {
        this.postRepository = postRepository;
        this.newsletterRepository = newsletterRepository;
        this.userRepository = userRepository;
    }

    public List<Map<String, Object>> listApprovedPosts() {
        return postRepository.findByStatusOrderByCreatedAtDesc(CommunityPost.Status.APPROVED)
                .stream().map(this::toMap).toList();
    }

    @Transactional
    public Map<String, Object> createPost(Long userId, String category, String title, String body) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        CommunityPost post = new CommunityPost();
        post.setUserId(userId);
        post.setAuthorName(user.getFullName());
        post.setCategory(category == null || category.isBlank() ? "Skincare Tips" : category.trim());
        post.setTitle(title.trim());
        post.setBody(body.trim());
        post.setLikesCount(0);
        post.setStatus(CommunityPost.Status.APPROVED);
        return Map.of("post", toMap(postRepository.save(post)));
    }

    @Transactional
    public Map<String, Object> likePost(Long postId) {
        CommunityPost post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found."));
        post.setLikesCount(post.getLikesCount() + 1);
        return Map.of("post", toMap(postRepository.save(post)));
    }

    @Transactional
    public Map<String, Object> subscribeNewsletter(String rawEmail) {
        String email = rawEmail == null ? "" : rawEmail.trim().toLowerCase();
        if (!email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
            throw new IllegalArgumentException("Please enter a valid email address.");
        }
        if (!newsletterRepository.existsByEmailIgnoreCase(email)) {
            NewsletterSubscriber sub = new NewsletterSubscriber();
            sub.setEmail(email);
            newsletterRepository.save(sub);
        }
        return Map.of("ok", true, "message", "Welcome to the HerSpace insider list!");
    }

    public Map<String, Object> toMap(CommunityPost p) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", p.getId());
        m.put("userId", p.getUserId());
        m.put("authorName", p.getAuthorName());
        m.put("category", p.getCategory());
        m.put("title", p.getTitle());
        m.put("body", p.getBody());
        m.put("likesCount", p.getLikesCount());
        m.put("status", p.getStatus().name());
        m.put("createdAt", p.getCreatedAt());
        return m;
    }
}
