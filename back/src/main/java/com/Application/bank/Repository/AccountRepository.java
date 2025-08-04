package com.Application.bank.Repository;

import com.Application.bank.Model.Account;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface AccountRepository extends JpaRepository<Account, Long> {
    Optional<Account> findByNumrAndUserId(String numr, Long userId);
    Optional<Account> findByNumr(String numr);
    List<Account> findByUserId(Long userId);
	List<Account> findByClientCode(String clientCode);
}