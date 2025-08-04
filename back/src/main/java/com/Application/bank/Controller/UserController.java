package com.Application.bank.Controller;

import com.Application.bank.Model.Account;
import com.Application.bank.Model.User;
import com.Application.bank.Repository.AccountRepository;
import com.Application.bank.Repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:4200")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AccountRepository accountRepository;

    // GET: List all users
    @GetMapping
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // GET: Get user by ID
    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        return userRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // POST: Register user and link accounts by client code
    @PostMapping
    public ResponseEntity<?> createUser(@RequestBody User userRequest) {
        try {
            // Validate email
            if (userRequest.getMail() == null || userRepository.findByMail(userRequest.getMail()).isPresent()) {
                return ResponseEntity.status(409).body(" Cet email est déjà utilisé ou non fourni");
            }
            // Validate CIN
            if (userRequest.getCin() == null || userRepository.findByCin(userRequest.getCin()).isPresent()) {
                return ResponseEntity.status(409).body(" Ce CIN est déjà utilisé ou non fourni");
            }
            // Validate client code
            if (userRequest.getClientCode() == null || userRequest.getClientCode().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Le code client est requis");
            }
            if (userRequest.getClientCode().trim().length() != 9) {
                return ResponseEntity.badRequest().body(" Le code client doit contenir exactement 8 caractères");
            }

            // Create new user
            User newUser = new User();
            newUser.setName(userRequest.getName());
            newUser.setMail(userRequest.getMail());
            newUser.setPassword(userRequest.getPassword()); // Plain text password
            newUser.setCin(userRequest.getCin());
            newUser.setClientCode(userRequest.getClientCode());

            // Find and link all accounts with the same client code
            List<Account> accountsByClientCode = accountRepository.findByClientCode(userRequest.getClientCode());
            if (accountsByClientCode.isEmpty()) {
                return ResponseEntity.status(404).body(" Aucun compte trouvé pour le code client : " + userRequest.getClientCode());
            }

            for (Account account : accountsByClientCode) {
                if (account.getUser() == null) {
                    account.setUser(newUser);
                    newUser.getAccounts().add(account);
                }
            }

            // Save user (cascades to accounts)
            userRepository.save(newUser);

            return ResponseEntity.ok(" Inscription réussie et comptes bancaires liés");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(" Erreur interne : " + e.getMessage());
        }
    }

    // PUT: Update user
    @PutMapping("/{id}")
    public ResponseEntity<User> updateUser(@PathVariable Long id, @RequestBody User userDetails) {
        return userRepository.findById(id)
                .map(user -> {
                    user.setName(userDetails.getName());
                    user.setPassword(userDetails.getPassword());
                    user.setMail(userDetails.getMail());
                    user.setCin(userDetails.getCin());
                    if (userDetails.getClientCode() != null && userDetails.getClientCode().length() == 8) {
                        user.setClientCode(userDetails.getClientCode());
                    }
                    return ResponseEntity.ok(userRepository.save(user));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // DELETE: Delete user
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteUser(@PathVariable Long id) {
        if (userRepository.existsById(id)) {
            userRepository.deleteById(id);
            return ResponseEntity.ok(" Utilisateur supprimé");
        }
        return ResponseEntity.status(404).body(" Utilisateur non trouvé");
    }

    // POST: Login
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody User loginRequest) {
        Map<String, Object> response = new HashMap<>();
        try {
            User user = userRepository.findByMail(loginRequest.getMail()).orElse(null);
            if (user != null && user.getPassword().equals(loginRequest.getPassword())) {
                response.put("message", " Connexion réussie");
                response.put("userId", user.getId());
                return ResponseEntity.ok(response);
            } else {
                response.put("message", "Identifiants invalides");
                return ResponseEntity.status(401).body(response);
            }
        } catch (Exception e) {
            response.put("message", "Erreur serveur: " + e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }
}