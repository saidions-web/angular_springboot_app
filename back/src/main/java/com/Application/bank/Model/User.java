package com.Application.bank.Model;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private long id;
    private String name;
    private String password;
    @Column(name = "mail", unique = true, nullable = false)
    private String mail;
    @Column(name = "cin", unique = true, nullable = false)
    private String cin;
    @Column(name = "client_code", nullable = false)
    private String clientCode;

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference
    private List<Account> accounts = new ArrayList<>();

    public User() {}

    public User(String name, String password, String mail, String cin, String clientCode) {
        this.name = name;
        this.password = password;
        this.mail = mail;
        this.cin = cin;
        this.clientCode = clientCode;
    }

    // Getters and Setters
    public long getId() { return id; }
    public void setId(long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getMail() { return mail; }
    public void setMail(String mail) { this.mail = mail; }
    public String getCin() { return cin; }
    public void setCin(String cin) { this.cin = cin; }
    public String getClientCode() { return clientCode; }
    public void setClientCode(String clientCode) { this.clientCode = clientCode; }
    public List<Account> getAccounts() { return accounts; }
    public void setAccounts(List<Account> accounts) { this.accounts = accounts; }

    @Override
    public String toString() {
        return "User{id=" + id + ", name='" + name + "', mail='" + mail + "', password='" + password + "', cin='" + cin + "', clientCode='" + clientCode + "', accounts=" + accounts + "}";
    }
}