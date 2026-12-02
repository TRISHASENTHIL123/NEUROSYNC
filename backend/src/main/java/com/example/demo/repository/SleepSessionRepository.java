package com.example.demo.repository;

import com.example.demo.model.SessionStatus;
import com.example.demo.model.SleepSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SleepSessionRepository extends JpaRepository<SleepSession, Long> {

    @Query("SELECT s FROM SleepSession s WHERE s.patient.id = :patientId")
    List<SleepSession> findByPatientId(@Param("patientId") Long patientId);

    @Query("SELECT s FROM SleepSession s WHERE s.patient.id = :patientId ORDER BY s.startTime DESC")
    List<SleepSession> findByPatientIdOrderByStartTimeDesc(@Param("patientId") Long patientId);

    List<SleepSession> findBySessionStatus(SessionStatus sessionStatus);
}
