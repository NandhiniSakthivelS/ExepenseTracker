package com.expensetracker.model;

import lombok.Data;

@Data
public class CategorySummary {
    private String category;
    private Double totalAmount;
    private Double percentage;
    
    public CategorySummary() {}
    
    public CategorySummary(String category, Double totalAmount) {
        this.category = category;
        this.totalAmount = totalAmount;
    }
}