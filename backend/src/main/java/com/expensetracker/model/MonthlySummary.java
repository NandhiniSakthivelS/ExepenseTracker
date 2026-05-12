package com.expensetracker.model;

import lombok.Data;

@Data
public class MonthlySummary {
    private String month;
    private Double totalIncome;
    private Double totalExpense;
    private Double balance;
    
    public MonthlySummary() {}
    
    public MonthlySummary(String month, Double totalIncome, Double totalExpense) {
        this.month = month;
        this.totalIncome = totalIncome;
        this.totalExpense = totalExpense;
        this.balance = totalIncome - totalExpense;
    }
}