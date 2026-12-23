package com.herspace.repository;

import com.herspace.entity.BeautyArticle;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BeautyArticleRepository extends JpaRepository<BeautyArticle, Long> {
    List<BeautyArticle> findByIsPublishedTrueOrderByCreatedAtDesc();
}
