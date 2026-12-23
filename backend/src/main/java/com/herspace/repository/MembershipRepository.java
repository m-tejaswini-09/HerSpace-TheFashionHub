package com.herspace.repository;

import com.herspace.entity.Membership;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MembershipRepository extends JpaRepository<Membership, Long> {
    Optional<Membership> findByTier(Membership.Tier tier);
    List<Membership> findAllByOrderByMinSpendAsc();
}
