package com.example.demo.repository;

import com.example.demo.model.InterventionPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InterventionPlanRepository extends JpaRepository<InterventionPlan, Long> {

    @Query("SELECT p FROM InterventionPlan p WHERE p.patient.id = :patientId")
    List<InterventionPlan> findByPatientId(@Param("patientId") Long patientId);

    @Query("SELECT p FROM InterventionPlan p WHERE p.patient.id = :patientId ORDER BY p.createdAt DESC")
    List<InterventionPlan> findByPatientIdOrderByCreatedAtDesc(@Param("patientId") Long patientId);

    @Query("SELECT p FROM InterventionPlan p WHERE p.coach.id = :coachId")
    List<InterventionPlan> findByCoachId(@Param("coachId") Long coachId);

    @Query("SELECT p FROM InterventionPlan p WHERE p.coach.id = :coachId ORDER BY p.createdAt DESC")
    List<InterventionPlan> findByCoachIdOrderByCreatedAtDesc(@Param("coachId") Long coachId);
}
