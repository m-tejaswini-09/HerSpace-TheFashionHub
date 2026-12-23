package com.herspace.controller;

import com.herspace.config.SecurityContextUtils;
import com.herspace.service.CommunityService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class CommunityController {

    private final CommunityService communityService;

    public CommunityController(CommunityService communityService) {
        this.communityService = communityService;
    }

    public record CreatePostRequest(String category, @NotBlank String title, @NotBlank String body) {}
    public record NewsletterRequest(@NotBlank String email) {}

    @GetMapping("/community")
    public Map<String, Object> listPosts() {
        return Map.of("posts", communityService.listApprovedPosts());
    }

    @PostMapping("/community/posts")
    public ResponseEntity<Map<String, Object>> createPost(@Valid @RequestBody CreatePostRequest req) {
        Long userId = SecurityContextUtils.requireUserId();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(communityService.createPost(userId, req.category(), req.title(), req.body()));
    }

    @PostMapping("/community/posts/{id}/like")
    public Map<String, Object> likePost(@PathVariable Long id) {
        return communityService.likePost(id);
    }

    @PostMapping("/newsletter")
    public Map<String, Object> subscribe(@Valid @RequestBody NewsletterRequest req) {
        return communityService.subscribeNewsletter(req.email());
    }
}
