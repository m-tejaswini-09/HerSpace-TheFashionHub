package com.herspace.service;

import com.herspace.config.JsonUtils;
import com.herspace.entity.*;
import com.herspace.exception.ResourceNotFoundException;
import com.herspace.mapper.ProductMapper;
import com.herspace.repository.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class CatalogService {

    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final ProductImageRepository imageRepository;
    private final InventoryRepository inventoryRepository;
    private final ProductReviewRepository reviewRepository;
    private final BeautyArticleRepository articleRepository;
    private final PromoBannerRepository bannerRepository;

    public CatalogService(
            CategoryRepository categoryRepository,
            BrandRepository brandRepository,
            ProductRepository productRepository,
            ProductVariantRepository variantRepository,
            ProductImageRepository imageRepository,
            InventoryRepository inventoryRepository,
            ProductReviewRepository reviewRepository,
            BeautyArticleRepository articleRepository,
            PromoBannerRepository bannerRepository) {
        this.categoryRepository = categoryRepository;
        this.brandRepository = brandRepository;
        this.productRepository = productRepository;
        this.variantRepository = variantRepository;
        this.imageRepository = imageRepository;
        this.inventoryRepository = inventoryRepository;
        this.reviewRepository = reviewRepository;
        this.articleRepository = articleRepository;
        this.bannerRepository = bannerRepository;
    }

    public List<Map<String, Object>> listCategories() {
        List<Product> activeProducts = productRepository.findByIsActiveTrueOrderByIdAsc();
        Map<Long, Long> counts = activeProducts.stream()
                .collect(Collectors.groupingBy(Product::getCategoryId, Collectors.counting()));

        return categoryRepository.findAllByOrderByDisplayOrderAscIdAsc().stream()
                .map(c -> toCategoryMap(c, counts.getOrDefault(c.getId(), 0L)))
                .toList();
    }

    public Map<String, Object> getCategory(String idOrSlug) {
        Category c = findCategoryByIdOrSlug(idOrSlug);
        List<Map<String, Object>> products = enrichProducts(productRepository.findByCategoryIdAndIsActiveTrue(c.getId()));
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("category", toCategoryMap(c, products.size()));
        out.put("products", products);
        return out;
    }

    public List<Map<String, Object>> listBrands() {
        List<Product> activeProducts = productRepository.findByIsActiveTrueOrderByIdAsc();
        Map<Long, Long> counts = activeProducts.stream()
                .collect(Collectors.groupingBy(Product::getBrandId, Collectors.counting()));

        return brandRepository.findAllByOrderByIsFeaturedDescNameAsc().stream().map(b -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", b.getId());
            m.put("name", b.getName());
            m.put("slug", b.getSlug());
            m.put("origin", b.getOrigin());
            m.put("tagline", b.getTagline());
            m.put("description", b.getDescription());
            m.put("officialUrl", b.getOfficialUrl());
            m.put("isFeatured", Boolean.TRUE.equals(b.getIsFeatured()));
            m.put("productCount", counts.getOrDefault(b.getId(), 0L));
            return m;
        }).toList();
    }

    public Map<String, Object> listProducts(
            String q,
            String categoryParam,
            String brandParam,
            String subcategory,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            BigDecimal minRating,
            Boolean trending,
            Boolean bestseller,
            Boolean newArrival,
            Boolean inStockOnly,
            String sort) {

        Long categoryId = resolveCategoryId(categoryParam);
        Long brandId = resolveBrandId(brandParam);
        String cleanQ = (q == null || q.isBlank()) ? null : q.trim();
        String cleanSub = (subcategory == null || subcategory.isBlank()) ? null : subcategory.trim();

        List<Product> matches = productRepository.searchCatalog(
                cleanQ, categoryId, brandId, cleanSub, minPrice, maxPrice, minRating);

        List<Map<String, Object>> enriched = new ArrayList<>(enrichProducts(matches));

        if (Boolean.TRUE.equals(trending)) {
            enriched.removeIf(p -> !Boolean.TRUE.equals(p.get("isTrending")));
        }
        if (Boolean.TRUE.equals(bestseller)) {
            enriched.removeIf(p -> !Boolean.TRUE.equals(p.get("isBestseller")));
        }
        if (Boolean.TRUE.equals(newArrival)) {
            enriched.removeIf(p -> !Boolean.TRUE.equals(p.get("isNewArrival")));
        }
        if (Boolean.TRUE.equals(inStockOnly)) {
            enriched.removeIf(p -> !Boolean.TRUE.equals(p.get("inStock")));
        }

        applySort(enriched, sort);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("products", enriched);
        result.put("total", enriched.size());
        return result;
    }

    public Map<String, Object> getProductDetail(String idOrSlug) {
        Product p = findProductByIdOrSlug(idOrSlug);
        Map<String, Object> productMap = enrichProduct(p);

        List<ProductReview> reviews = reviewRepository
                .findByProductIdAndStatusOrderByCreatedAtDesc(p.getId(), ProductReview.Status.APPROVED);
        List<Map<String, Object>> reviewMaps = reviews.stream().map(r -> {
            Map<String, Object> rm = new LinkedHashMap<>();
            rm.put("id", r.getId());
            rm.put("productId", r.getProductId());
            rm.put("reviewerName", r.getReviewerName());
            rm.put("rating", r.getRating());
            rm.put("title", r.getTitle());
            rm.put("comment", r.getComment());
            rm.put("isVerifiedPurchase", Boolean.TRUE.equals(r.getIsVerifiedPurchase()));
            rm.put("status", r.getStatus().name());
            rm.put("createdAt", r.getCreatedAt());
            return rm;
        }).toList();

        List<Product> allSameCategory = productRepository.findByCategoryIdAndIsActiveTrue(p.getCategoryId());
        List<Map<String, Object>> similar = enrichProducts(
                allSameCategory.stream().filter(x -> !x.getId().equals(p.getId())).limit(4).toList()
        );

        List<Product> allActive = productRepository.findByIsActiveTrueOrderByIdAsc();
        List<Map<String, Object>> paired = enrichProducts(
                allActive.stream().filter(x -> !x.getCategoryId().equals(p.getCategoryId())).limit(4).toList()
        );

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("product", productMap);
        out.put("reviews", reviewMaps);
        out.put("similar", similar);
        out.put("paired", paired);
        return out;
    }

    public Map<String, Object> getHomePayload() {
        List<Map<String, Object>> categories = listCategories();
        List<Map<String, Object>> trending = enrichProducts(
                productRepository.findByIsActiveTrueAndIsTrendingTrue().stream().limit(8).toList());
        List<Map<String, Object>> bestsellers = enrichProducts(
                productRepository.findByIsActiveTrueAndIsBestsellerTrue().stream().limit(8).toList());
        List<Map<String, Object>> newArrivals = enrichProducts(
                productRepository.findByIsActiveTrueAndIsNewArrivalTrue().stream().limit(8).toList());
        List<Map<String, Object>> recommended = enrichProducts(
                productRepository.findByIsActiveTrueAndIsAiRecommendedTrue().stream().limit(8).toList());

        List<Map<String, Object>> banners = bannerRepository.findByIsActiveTrueOrderByDisplayOrderAscIdAsc()
                .stream().map(b -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", b.getId());
                    m.put("kicker", b.getKicker());
                    m.put("title", b.getTitle());
                    m.put("subtitle", b.getSubtitle());
                    m.put("ctaLabel", b.getCtaLabel());
                    m.put("targetPath", b.getTargetPath());
                    m.put("couponCode", b.getCouponCode());
                    return m;
                }).toList();

        List<Map<String, Object>> articles = articleRepository.findByIsPublishedTrueOrderByCreatedAtDesc()
                .stream().limit(6).map(a -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", a.getId());
                    m.put("slug", a.getSlug());
                    m.put("category", a.getCategory());
                    m.put("title", a.getTitle());
                    m.put("excerpt", a.getExcerpt());
                    m.put("body", a.getBody());
                    m.put("authorName", a.getAuthorName());
                    m.put("readTimeMinutes", a.getReadTimeMinutes());
                    m.put("coverImageUrl", a.getCoverImageUrl());
                    return m;
                }).toList();

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("banners", banners);
        out.put("categories", categories);
        out.put("trending", trending);
        out.put("bestsellers", bestsellers);
        out.put("newArrivals", newArrivals);
        out.put("aiRecommended", recommended);
        out.put("articles", articles);
        out.put("brands", listBrands().stream().filter(b -> Boolean.TRUE.equals(b.get("isFeatured"))).toList());
        return out;
    }

    public Map<String, Object> enrichProduct(Product p) {
        Brand brand = brandRepository.findById(p.getBrandId()).orElse(null);
        Category category = categoryRepository.findById(p.getCategoryId()).orElse(null);
        List<ProductImage> images = imageRepository.findByProductIdOrderByIsPrimaryDescSortOrderAscIdAsc(p.getId());
        List<ProductVariant> variants = variantRepository.findByProductIdOrderByIdAsc(p.getId());
        Inventory inventory = inventoryRepository.findByProductId(p.getId()).orElse(null);
        return ProductMapper.toEnrichedMap(p, brand, category, images, variants, inventory);
    }

    public List<Map<String, Object>> enrichProducts(List<Product> products) {
        if (products.isEmpty()) return Collections.emptyList();
        Map<Long, Brand> brandsById = brandRepository.findAll().stream()
                .collect(Collectors.toMap(Brand::getId, Function.identity(), (a, b) -> a));
        Map<Long, Category> catsById = categoryRepository.findAll().stream()
                .collect(Collectors.toMap(Category::getId, Function.identity(), (a, b) -> a));
        Map<Long, Inventory> invByProduct = inventoryRepository.findAll().stream()
                .collect(Collectors.toMap(Inventory::getProductId, Function.identity(), (a, b) -> a));

        return products.stream().map(p -> ProductMapper.toEnrichedMap(
                p,
                brandsById.get(p.getBrandId()),
                catsById.get(p.getCategoryId()),
                imageRepository.findByProductIdOrderByIsPrimaryDescSortOrderAscIdAsc(p.getId()),
                variantRepository.findByProductIdOrderByIdAsc(p.getId()),
                invByProduct.get(p.getId())
        )).toList();
    }

    public Product findProductByIdOrSlug(String idOrSlug) {
        if (idOrSlug != null && idOrSlug.chars().allMatch(Character::isDigit)) {
            return productRepository.findById(Long.parseLong(idOrSlug))
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found."));
        }
        return productRepository.findBySlugIgnoreCase(idOrSlug)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));
    }

    public Category findCategoryByIdOrSlug(String idOrSlug) {
        if (idOrSlug != null && idOrSlug.chars().allMatch(Character::isDigit)) {
            return categoryRepository.findById(Long.parseLong(idOrSlug))
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found."));
        }
        return categoryRepository.findBySlugIgnoreCase(idOrSlug)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found."));
    }

    private Long resolveCategoryId(String param) {
        if (param == null || param.isBlank()) return null;
        if (param.chars().allMatch(Character::isDigit)) return Long.parseLong(param);
        return categoryRepository.findBySlugIgnoreCase(param.trim()).map(Category::getId).orElse(-1L);
    }

    private Long resolveBrandId(String param) {
        if (param == null || param.isBlank()) return null;
        if (param.chars().allMatch(Character::isDigit)) return Long.parseLong(param);
        return brandRepository.findBySlugIgnoreCase(param.trim())
                .or(() -> brandRepository.findByNameIgnoreCase(param.trim()))
                .map(Brand::getId).orElse(-1L);
    }

    private void applySort(List<Map<String, Object>> list, String sort) {
        if (sort == null || sort.isBlank()) return;
        switch (sort.toLowerCase()) {
            case "price_asc" -> list.sort(Comparator.comparing(p -> toBigDecimal(p.get("price"))));
            case "price_desc" -> list.sort(Comparator.comparing((Map<String, Object> p) -> toBigDecimal(p.get("price"))).reversed());
            case "rating", "top_rated" -> list.sort(Comparator.comparing((Map<String, Object> p) -> toBigDecimal(p.get("ratingAvg"))).reversed());
            case "discount" -> list.sort(Comparator.comparingInt((Map<String, Object> p) -> ((Number) p.getOrDefault("discountPercent", 0)).intValue()).reversed());
            case "newest" -> list.sort(Comparator.comparing((Map<String, Object> p) -> Boolean.TRUE.equals(p.get("isNewArrival"))).reversed());
            case "popular", "bestseller" -> list.sort(Comparator.comparingInt((Map<String, Object> p) -> ((Number) p.getOrDefault("reviewCount", 0)).intValue()).reversed());
            default -> {}
        }
    }

    private BigDecimal toBigDecimal(Object val) {
        if (val instanceof BigDecimal bd) return bd;
        if (val instanceof Number n) return BigDecimal.valueOf(n.doubleValue());
        return BigDecimal.ZERO;
    }

    private Map<String, Object> toCategoryMap(Category c, long productCount) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", c.getId());
        m.put("parentId", c.getParentId());
        m.put("name", c.getName());
        m.put("slug", c.getSlug());
        m.put("description", c.getDescription());
        m.put("heroImageUrl", c.getHeroImageUrl());
        m.put("subcategories", JsonUtils.readStringList(c.getSubcategories()));
        m.put("displayOrder", c.getDisplayOrder());
        m.put("productCount", productCount);
        return m;
    }
}
