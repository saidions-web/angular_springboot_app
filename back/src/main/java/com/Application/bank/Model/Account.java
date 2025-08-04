package com.Application.bank.Model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;

@Entity
@Table(name = "account")
public class Account {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(unique = true, nullable = false)
    private String numr;
    @Column(nullable = false)
    private String type;
    @Column(nullable = false)
    private String accountKey;
    private double solde_actuel;
    @Column(name = "client_code")
    private String clientCode;
    @ManyToOne(fetch = FetchType.LAZY)
    
    @JoinColumn(name = "user_id")
    @JsonBackReference
    private User user;

    public Account() {}

    public Account(String numr, String type, String accountKey, double solde_actuel, String clientCode, User user) {
        this.numr = numr;
        this.type = type;
        this.accountKey = accountKey;
        this.solde_actuel = solde_actuel;
        this.clientCode = clientCode;
        this.user = user;
    }

    // Getters / Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNumr() { return numr; }
    public void setNumr(String numr) { this.numr = numr; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getAccountKey() { return accountKey; }
    public void setAccountKey(String accountKey) { this.accountKey = accountKey; }

    public double getSolde_actuel() { return solde_actuel; }
    public void setSolde_actuel(double solde_actuel) { this.solde_actuel = solde_actuel; }

    public String getClientCode() { return clientCode; }
    public void setClientCode(String clientCode) { this.clientCode = clientCode; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
}