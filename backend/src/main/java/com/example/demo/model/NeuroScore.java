package com.example.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

@Entity
@Table(name = "neuro_scores")
public class NeuroScore {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id", nullable = false, unique = true)
    @JsonIgnore
    private SleepSession session;

    @Min(0)
    @Max(100)
    private Integer qualityIndex;

    private Double deepSleepPercentage;

    private Double remSleepPercentage;

    private boolean anomalyDetected;

    public NeuroScore() {
    }

    public NeuroScore(Long id, SleepSession session, Integer qualityIndex, Double deepSleepPercentage, Double remSleepPercentage, boolean anomalyDetected) {
        this.id = id;
        this.session = session;
        this.qualityIndex = qualityIndex;
        this.deepSleepPercentage = deepSleepPercentage;
        this.remSleepPercentage = remSleepPercentage;
        this.anomalyDetected = anomalyDetected;
    }

    public static NeuroScoreBuilder builder() {
        return new NeuroScoreBuilder();
    }

    public static class NeuroScoreBuilder {
        private Long id;
        private SleepSession session;
        private Integer qualityIndex;
        private Double deepSleepPercentage;
        private Double remSleepPercentage;
        private boolean anomalyDetected;

        public NeuroScoreBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public NeuroScoreBuilder session(SleepSession session) {
            this.session = session;
            return this;
        }

        public NeuroScoreBuilder qualityIndex(Integer qualityIndex) {
            this.qualityIndex = qualityIndex;
            return this;
        }

        public NeuroScoreBuilder deepSleepPercentage(Double deepSleepPercentage) {
            this.deepSleepPercentage = deepSleepPercentage;
            return this;
        }

        public NeuroScoreBuilder remSleepPercentage(Double remSleepPercentage) {
            this.remSleepPercentage = remSleepPercentage;
            return this;
        }

        public NeuroScoreBuilder anomalyDetected(boolean anomalyDetected) {
            this.anomalyDetected = anomalyDetected;
            return this;
        }

        public NeuroScore build() {
            return new NeuroScore(id, session, qualityIndex, deepSleepPercentage, remSleepPercentage, anomalyDetected);
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public SleepSession getSession() {
        return session;
    }

    public void setSession(SleepSession session) {
        this.session = session;
    }

    public Long getSessionId() {
        return session != null ? session.getId() : null;
    }

    public Integer getQualityIndex() {
        return qualityIndex;
    }

    public void setQualityIndex(Integer qualityIndex) {
        this.qualityIndex = qualityIndex;
    }

    public Double getDeepSleepPercentage() {
        return deepSleepPercentage;
    }

    public void setDeepSleepPercentage(Double deepSleepPercentage) {
        this.deepSleepPercentage = deepSleepPercentage;
    }

    public Double getRemSleepPercentage() {
        return remSleepPercentage;
    }

    public void setRemSleepPercentage(Double remSleepPercentage) {
        this.remSleepPercentage = remSleepPercentage;
    }

    public boolean isAnomalyDetected() {
        return anomalyDetected;
    }

    public void setAnomalyDetected(boolean anomalyDetected) {
        this.anomalyDetected = anomalyDetected;
    }
}
