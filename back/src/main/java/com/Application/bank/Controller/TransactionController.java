package com.Application.bank.Controller;

import com.Application.bank.Model.Account;
import com.Application.bank.Model.Transaction;
import com.Application.bank.Repository.AccountRepository;
import com.Application.bank.Repository.TransactionRepository;
import com.Application.bank.Repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@CrossOrigin(origins = "http://localhost:4200")
@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/user/{userId}")
    public ResponseEntity<Map<String, Object>> getUserTransactions(@PathVariable Long userId) {
        try {
            if (!userRepository.existsById(userId)) {
                Map<String, Object> response = new HashMap<>();
                response.put("error", "Utilisateur non trouvé pour l'ID: " + userId);
                return ResponseEntity.status(404).body(response);
            }

            List<String> accountNumrs = accountRepository.findByUserId(userId)
                .stream()
                .map(Account::getNumr)
                .collect(Collectors.toList());

            if (accountNumrs.isEmpty()) {
                Map<String, Object> response = new HashMap<>();
                response.put("transactions", List.of());
                response.put("message", "Aucun compte trouvé pour cet utilisateur");
                return ResponseEntity.ok(response);
            }

            List<Transaction> transactions = transactionRepository.findByUserAccounts(accountNumrs);

            List<Map<String, Object>> transactionList = transactions.stream()
                .map(t -> {
                    String transactionTypeValue = accountNumrs.contains(t.getSourceNumr()) ? "Débit" : "Crédit";
                    Map<String, Object> transactionMap = new HashMap<>();
                    transactionMap.put("id", t.getId());
                    transactionMap.put("date", t.getDate().toString());
                    transactionMap.put("libelle", t.getType());
                    transactionMap.put("montant", t.getMontant());
                    transactionMap.put("transactionType", transactionTypeValue);
                    transactionMap.put("sourceNumr", t.getSourceNumr() != null ? t.getSourceNumr() : "");
                    transactionMap.put("destinationNumr", t.getDestinationNumr() != null ? t.getDestinationNumr() : "");
                    return transactionMap;
                })
                .collect(Collectors.toList());

            Map<String, Object> response = new HashMap<>();
            response.put("transactions", transactionList);
            response.put("message", transactionList.isEmpty() ? "Aucune transaction trouvée" : "Transactions récupérées avec succès");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            Map<String, Object> response = new HashMap<>();
            response.put("error", "Erreur interne lors du chargement des transactions: " + e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }
}