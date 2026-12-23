package com.herspace.repository;

import com.herspace.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    Optional<Category> findBySlugIgnoreCase(String slug);
    List<Category> findAllByOrderByDisplayOrderAscIdAsc();
    List<Category> findByParentIdOrderByDisplayOrderAsc(Long parentId);
}
