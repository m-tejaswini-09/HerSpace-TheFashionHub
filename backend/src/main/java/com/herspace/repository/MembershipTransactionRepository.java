package com.herspace.repository;

import com.herspace.entity.MembershipTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MembershipTransactionRepository extends JpaRepository<MembershipTransaction, Long> {
    List<MembershipTransaction> findByUserIdOrderByCreatedAtDesc(Long userId);
}
