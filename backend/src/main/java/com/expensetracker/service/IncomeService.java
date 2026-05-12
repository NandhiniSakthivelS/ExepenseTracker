package com.expensetracker.service;

import com.expensetracker.model.Income;
import com.expensetracker.repository.IncomeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class IncomeService {
    
    @Autowired
    private IncomeRepository incomeRepository;
    
    public List<Income> getAllIncomes() {
        return incomeRepository.findAll();
    }
    
    public Optional<Income> getIncomeById(Long id) {
        return incomeRepository.findById(id);
    }
    
    public Income saveIncome(Income income) {
        if (income.getDate() == null) {
            income.setDate(LocalDate.now());
        }
        return incomeRepository.save(income);
    }
    
    public Income updateIncome(Long id, Income incomeDetails) {
        Income income = incomeRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Income not found with id: " + id));
        
        if (incomeDetails.getSource() != null) {
            income.setSource(incomeDetails.getSource());
        }
        if (incomeDetails.getAmount() != null) {
            income.setAmount(incomeDetails.getAmount());
        }
        if (incomeDetails.getDate() != null) {
            income.setDate(incomeDetails.getDate());
        }
        if (incomeDetails.getDescription() != null) {
            income.setDescription(incomeDetails.getDescription());
        }
        
        return incomeRepository.save(income);
    }
    
    public void deleteIncome(Long id) {
        incomeRepository.deleteById(id);
    }
    
    public List<Income> getIncomesByDateRange(LocalDate startDate, LocalDate endDate) {
        return incomeRepository.findByDateBetween(startDate, endDate);
    }
    
    public Double getTotalIncome(LocalDate startDate, LocalDate endDate) {
        Double total = incomeRepository.getTotalIncomeBetweenDates(startDate, endDate);
        return total != null ? total : 0.0;
    }
}