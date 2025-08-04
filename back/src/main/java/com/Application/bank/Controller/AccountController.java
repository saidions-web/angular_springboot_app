package com.Application.bank.Controller;

import com.Application.bank.Model.Account;
import com.Application.bank.Model.Transaction;
import com.Application.bank.Repository.AccountRepository;
import com.Application.bank.Repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "http://localhost:4200")
@RestController
@RequestMapping("/api/accounts")
public class AccountController {

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @PostMapping("/transfer")
    public ResponseEntity<Map<String, Object>> transfer(
        @RequestBody Map<String, Object> request
    ) {
        try {
            Long userId = Long.valueOf(request.get("userId").toString());
            String sourceNumr = (String) request.get("sourceNumr");
            String destinationNumr = (String) request.get("destinationNumr");
            String accountKey = (String) request.get("accountKey");
            Double amount = Double.valueOf(request.get("amount").toString());

            System.out.println("Requête de virement: userId=" + userId + ", sourceNumr=" + sourceNumr + ", destinationNumr=" + destinationNumr + ", amount=" + amount);

            Account sourceAccount = accountRepository.findByNumrAndUserId(sourceNumr, userId)
                .orElseGet(() -> {
                    System.out.println("Compte source non trouvé ou n'appartient pas à l'utilisateur: " + sourceNumr);
                    return null;
                });

            if (sourceAccount == null) {
                Map<String, Object> response = new HashMap<>();
                response.put("error", "Compte source non trouvé ou n'appartient pas à l'utilisateur");
                return ResponseEntity.status(400).body(response);
            }

            if (!sourceAccount.getAccountKey().equals(accountKey)) {
                Map<String, Object> response = new HashMap<>();
                response.put("error", "Clé de compte incorrecte");
                return ResponseEntity.status(400).body(response);
            }

            Account destinationAccount = accountRepository.findByNumr(destinationNumr)
                .orElseGet(() -> {
                    System.out.println("Compte destination non trouvé: " + destinationNumr);
                    return null;
                });

            if (destinationAccount == null) {
                Map<String, Object> response = new HashMap<>();
                response.put("error", "Compte destination non trouvé");
                return ResponseEntity.status(400).body(response);
            }

            if (sourceAccount.getSolde_actuel() < amount) {
                Map<String, Object> response = new HashMap<>();
                response.put("error", "Solde insuffisant");
                return ResponseEntity.status(400).body(response);
            }

            sourceAccount.setSolde_actuel(sourceAccount.getSolde_actuel() - amount);
            destinationAccount.setSolde_actuel(destinationAccount.getSolde_actuel() + amount);

            accountRepository.save(sourceAccount);
            accountRepository.save(destinationAccount);

            Transaction transaction = new Transaction();
            transaction.setType("Virement interne");
            transaction.setMontant(amount);
            transaction.setSourceNumr(sourceNumr);
            transaction.setDestinationNumr(destinationNumr);
            transaction.setDate(LocalDateTime.now());
            transactionRepository.save(transaction);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Virement effectué avec succès");
            response.put("transaction", transaction);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            Map<String, Object> response = new HashMap<>();
            response.put("error", "Erreur lors du virement: " + e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<Map<String, Object>> getAccountsByUserId(@PathVariable Long userId) {
        System.out.println("Récupération des comptes pour userId: " + userId);
        List<Account> accounts = accountRepository.findByUserId(userId);
        Map<String, Object> response = new HashMap<>();
        response.put("accounts", accounts);
        response.put("message", accounts.isEmpty() ? "Aucun compte trouvé" : "Comptes récupérés avec succès");
        return ResponseEntity.ok(response);
    }
}