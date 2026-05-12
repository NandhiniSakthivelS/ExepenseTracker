package com.expensetracker.service;

import com.expensetracker.model.CategorySummary;
import com.expensetracker.model.MonthlySummary;
import com.expensetracker.repository.ExpenseRepository;
import com.expensetracker.repository.IncomeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
public class AnalyticsService {
    
    @Autowired
    private IncomeRepository incomeRepository;
    
    @Autowired
    private ExpenseRepository expenseRepository;
    
    private final DateTimeFormatter monthFormatter = DateTimeFormatter.ofPattern("MMM yyyy");
    
    public List<CategorySummary> getCategorySummary(LocalDate startDate, LocalDate endDate) {
        List<Object[]> results = expenseRepository.getCategorySummary(startDate, endDate);
        List<CategorySummary> summaries = new ArrayList<>();
        
        Double totalExpense = expenseRepository.getTotalExpenseBetweenDates(startDate, endDate);
        if (totalExpense == null) totalExpense = 0.0;
        
        for (Object[] result : results) {
            String category = (String) result[0];
            Double amount = ((Number) result[1]).doubleValue();
            Double percentage = totalExpense > 0 ? (amount / totalExpense) * 100 : 0;
            
            CategorySummary summary = new CategorySummary(category, amount);
            summary.setPercentage(percentage);
            summaries.add(summary);
        }
        
        return summaries;
    }
    
    public List<MonthlySummary> getMonthlySummary(int months) {
        List<MonthlySummary> summaries = new ArrayList<>();
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusMonths(months - 1).withDayOfMonth(1);
        
        List<Object[]> incomeResults = incomeRepository.getMonthlyIncomeSummary();
        List<Object[]> expenseResults = expenseRepository.getMonthlyExpenseSummary();
        
        for (int i = 0; i < months; i++) {
            YearMonth yearMonth = YearMonth.from(startDate.plusMonths(i));
            String monthName = yearMonth.format(monthFormatter);
            
            Double income = findAmountForMonth(incomeResults, yearMonth);
            Double expense = findAmountForMonth(expenseResults, yearMonth);
            
            summaries.add(new MonthlySummary(monthName, 
                income != null ? income : 0.0, 
                expense != null ? expense : 0.0));
        }
        
        return summaries;
    }
    
    private Double findAmountForMonth(List<Object[]> results, YearMonth yearMonth) {
        for (Object[] result : results) {
            Integer month = (Integer) result[0];
            Integer year = (Integer) result[1];
            if (yearMonth.getYear() == year && yearMonth.getMonthValue() == month) {
                return ((Number) result[2]).doubleValue();
            }
        }
        return null;
    }
    
    public Double getCurrentBalance() {
        LocalDate startOfMonth = LocalDate.now().withDayOfMonth(1);
        LocalDate today = LocalDate.now();
        
        Double totalIncome = incomeRepository.getTotalIncomeBetweenDates(startOfMonth, today);
        Double totalExpense = expenseRepository.getTotalExpenseBetweenDates(startOfMonth, today);
        
        return (totalIncome != null ? totalIncome : 0) - 
               (totalExpense != null ? totalExpense : 0);
    }
}