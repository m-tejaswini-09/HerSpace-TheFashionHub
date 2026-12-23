package com.herspace.repository;

import com.herspace.entity.CommunityPost;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CommunityPostRepository extends JpaRepository<CommunityPost, Long> {
    List<CommunityPost> findByStatusOrderByCreatedAtDesc(CommunityPost.Status status);
    List<CommunityPost> findAllByOrderByCreatedAtDesc();
}
