package com.example.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

import java.time.LocalDateTime;

@Entity
@Table(name = "bio_readings")
public class BioReading {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id", nullable = false)
    @JsonIgnore
    private SleepSession session;

    private Integer heartRate;

    private Integer respirationRate;

    @Min(0)
    @Max(100)
    private Double spO2;

    private LocalDateTime recordedAt;

    public BioReading() {
    }

    public BioReading(Long id, SleepSession session, Integer heartRate, Integer respirationRate, Double spO2, LocalDateTime recordedAt) {
        this.id = id;
        this.session = session;
        this.heartRate = heartRate;
        this.respirationRate = respirationRate;
        this.spO2 = spO2;
        this.recordedAt = recordedAt;
    }

    @PrePersist
    public void prePersist() {
        if (recordedAt == null) {
            recordedAt = LocalDateTime.now();
        }
    }

    public static BioReadingBuilder builder() {
        return new BioReadingBuilder();
    }

    public static class BioReadingBuilder {
        private Long id;
        private SleepSession session;
        private Integer heartRate;
        private Integer respirationRate;
        private Double spO2;
        private LocalDateTime recordedAt;

        public BioReadingBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public BioReadingBuilder session(SleepSession session) {
            this.session = session;
            return this;
        }

        public BioReadingBuilder heartRate(Integer heartRate) {
            this.heartRate = heartRate;
            return this;
        }

        public BioReadingBuilder respirationRate(Integer respirationRate) {
            this.respirationRate = respirationRate;
            return this;
        }

        public BioReadingBuilder spO2(Double spO2) {
            this.spO2 = spO2;
            return this;
        }

        public BioReadingBuilder recordedAt(LocalDateTime recordedAt) {
            this.recordedAt = recordedAt;
            return this;
        }

        public BioReading build() {
            return new BioReading(id, session, heartRate, respirationRate, spO2, recordedAt);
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

    public Integer getHeartRate() {
        return heartRate;
    }

    public void setHeartRate(Integer heartRate) {
        this.heartRate = heartRate;
    }

    public Integer getRespirationRate() {
        return respirationRate;
    }

    public void setRespirationRate(Integer respirationRate) {
        this.respirationRate = respirationRate;
    }

    public Double getSpO2() {
        return spO2;
    }

    public void setSpO2(Double spO2) {
        this.spO2 = spO2;
    }

    public LocalDateTime getRecordedAt() {
        return recordedAt;
    }

    public void setRecordedAt(LocalDateTime recordedAt) {
        this.recordedAt = recordedAt;
    }
}
