package com.herspace.repository;

import com.herspace.entity.Brand;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BrandRepository extends JpaRepository<Brand, Long> {
    Optional<Brand> findBySlugIgnoreCase(String slug);
    Optional<Brand> findByNameIgnoreCase(String name);
    List<Brand> findAllByOrderByIsFeaturedDescNameAsc();
    List<Brand> findByIsFeaturedTrueOrderByNameAsc();
}
