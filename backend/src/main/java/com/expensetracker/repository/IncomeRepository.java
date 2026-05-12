package com.expensetracker.repository;

import com.expensetracker.model.Income;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface IncomeRepository extends JpaRepository<Income, Long> {
    
    List<Income> findByDateBetween(LocalDate startDate, LocalDate endDate);
    
    @Query("SELECT SUM(i.amount) FROM Income i WHERE i.date BETWEEN :startDate AND :endDate")
    Double getTotalIncomeBetweenDates(@Param("startDate") LocalDate startDate, 
                                      @Param("endDate") LocalDate endDate);
    
    @Query("SELECT MONTH(i.date) as month, YEAR(i.date) as year, SUM(i.amount) as total " +
           "FROM Income i " +
           "GROUP BY YEAR(i.date), MONTH(i.date) " +
           "ORDER BY YEAR(i.date) DESC, MONTH(i.date) DESC")
    List<Object[]> getMonthlyIncomeSummary();
}