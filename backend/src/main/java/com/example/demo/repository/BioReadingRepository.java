package com.example.demo.repository;

import com.example.demo.model.BioReading;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BioReadingRepository extends JpaRepository<BioReading, Long> {

    @Query("SELECT b FROM BioReading b WHERE b.session.id = :sessionId")
    List<BioReading> findBySessionId(@Param("sessionId") Long sessionId);

    @Query("SELECT b FROM BioReading b WHERE b.session.id = :sessionId ORDER BY b.recordedAt ASC")
    List<BioReading> findBySessionIdOrderByRecordedAtAsc(@Param("sessionId") Long sessionId);

    @Query("SELECT AVG(b.heartRate) FROM BioReading b WHERE b.session.id = :sessionId")
    Double findAverageHeartRateBySessionId(@Param("sessionId") Long sessionId);
}
