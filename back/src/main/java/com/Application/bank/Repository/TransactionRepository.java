package com.Application.bank.Repository;

import com.Application.bank.Model.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    @Query("SELECT t FROM Transaction t WHERE t.sourceNumr IN :accountNumrs OR t.destinationNumr IN :accountNumrs")
    List<Transaction> findByUserAccounts(@Param("accountNumrs") List<String> accountNumrs);
}