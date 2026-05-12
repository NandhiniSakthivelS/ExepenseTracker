package com.expensetracker.repository;

import com.expensetracker.model.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    
    List<Expense> findByDateBetween(LocalDate startDate, LocalDate endDate);
    
    @Query("SELECT SUM(e.amount) FROM Expense e WHERE e.date BETWEEN :startDate AND :endDate")
    Double getTotalExpenseBetweenDates(@Param("startDate") LocalDate startDate, 
                                       @Param("endDate") LocalDate endDate);
    
    @Query("SELECT e.category, SUM(e.amount) as total " +
           "FROM Expense e " +
           "WHERE e.date BETWEEN :startDate AND :endDate " +
           "GROUP BY e.category " +
           "ORDER BY total DESC")
    List<Object[]> getCategorySummary(@Param("startDate") LocalDate startDate, 
                                      @Param("endDate") LocalDate endDate);
    
    // FIXED: Changed "i.date" to "e.date"
    @Query("SELECT MONTH(e.date) as month, YEAR(e.date) as year, SUM(e.amount) as total " +
           "FROM Expense e " +
           "GROUP BY YEAR(e.date), MONTH(e.date) " +
           "ORDER BY YEAR(e.date) DESC, MONTH(e.date) DESC")
    List<Object[]> getMonthlyExpenseSummary();
}