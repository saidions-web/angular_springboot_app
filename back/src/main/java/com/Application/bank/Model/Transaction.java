package com.Application.bank.Model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Column;

import java.time.LocalDateTime;

@Entity
@Table(name = "transactions")
public class Transaction {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private long id;

    private String type;

    private double montant;

    private LocalDateTime date;

    @Column(name = "source_numr")
    private String sourceNumr;

    @Column(name = "destination_numr")
    private String destinationNumr;

    // Constructeur par défaut (requis par JPA)
    public Transaction() {
        this.date = LocalDateTime.now();
    }

    // Constructeur avec paramètres
    public Transaction(String type, double montant, String sourceNumr, String destinationNumr) {
        this.type = type;
        this.montant = montant;
        this.sourceNumr = sourceNumr;
        this.destinationNumr = destinationNumr;
        this.date = LocalDateTime.now();
    }

    // Getters et setters
    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public double getMontant() {
        return montant;
    }

    public void setMontant(double montant) {
        this.montant = montant;
    }

    public LocalDateTime getDate() {
        return date;
    }

    public void setDate(LocalDateTime date) {
        this.date = date;
    }

    public String getSourceNumr() {
        return sourceNumr;
    }

    public void setSourceNumr(String sourceNumr) {
        this.sourceNumr = sourceNumr;
    }

    public String getDestinationNumr() {
        return destinationNumr;
    }

    public void setDestinationNumr(String destinationNumr) {
        this.destinationNumr = destinationNumr;
    }
}