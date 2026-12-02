package com.example.demo.repository;

import com.example.demo.model.NeuroScore;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface NeuroScoreRepository extends JpaRepository<NeuroScore, Long> {

    @Query("SELECT n FROM NeuroScore n WHERE n.session.id = :sessionId")
    Optional<NeuroScore> findBySessionId(@Param("sessionId") Long sessionId);

    @Query("SELECT AVG(n.qualityIndex) FROM NeuroScore n")
    Double findAverageQualityIndex();

    @Query("SELECT COUNT(n) FROM NeuroScore n WHERE n.anomalyDetected = true")
    Long countAnomalies();
}
