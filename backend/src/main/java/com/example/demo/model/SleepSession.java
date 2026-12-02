package com.example.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "sleep_sessions")
public class SleepSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "sessions", "activePlans", "passwordHash"})
    private User patient;

    private LocalDateTime startTime;

    private LocalDateTime endTime;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SessionStatus sessionStatus;

    @NotBlank
    @Column(nullable = false)
    private String deviceId;

    @OneToMany(mappedBy = "session", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnoreProperties({"session"})
    private List<BioReading> readings = new ArrayList<>();

    @OneToOne(mappedBy = "session", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnoreProperties({"session"})
    private NeuroScore score;

    public SleepSession() {
    }

    public SleepSession(Long id, User patient, LocalDateTime startTime, LocalDateTime endTime, SessionStatus sessionStatus, String deviceId) {
        this.id = id;
        this.patient = patient;
        this.startTime = startTime;
        this.endTime = endTime;
        this.sessionStatus = sessionStatus;
        this.deviceId = deviceId;
    }

    public static SleepSessionBuilder builder() {
        return new SleepSessionBuilder();
    }

    public static class SleepSessionBuilder {
        private Long id;
        private User patient;
        private LocalDateTime startTime;
        private LocalDateTime endTime;
        private SessionStatus sessionStatus;
        private String deviceId;
        private List<BioReading> readings = new ArrayList<>();
        private NeuroScore score;

        public SleepSessionBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public SleepSessionBuilder patient(User patient) {
            this.patient = patient;
            return this;
        }

        public SleepSessionBuilder startTime(LocalDateTime startTime) {
            this.startTime = startTime;
            return this;
        }

        public SleepSessionBuilder endTime(LocalDateTime endTime) {
            this.endTime = endTime;
            return this;
        }

        public SleepSessionBuilder sessionStatus(SessionStatus sessionStatus) {
            this.sessionStatus = sessionStatus;
            return this;
        }

        public SleepSessionBuilder deviceId(String deviceId) {
            this.deviceId = deviceId;
            return this;
        }

        public SleepSessionBuilder readings(List<BioReading> readings) {
            this.readings = readings;
            return this;
        }

        public SleepSessionBuilder score(NeuroScore score) {
            this.score = score;
            return this;
        }

        public SleepSession build() {
            SleepSession session = new SleepSession(id, patient, startTime, endTime, sessionStatus, deviceId);
            if (readings != null) session.readings = readings;
            if (score != null) session.score = score;
            return session;
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getPatient() {
        return patient;
    }

    public void setPatient(User patient) {
        this.patient = patient;
    }

    public Long getPatientId() {
        return patient != null ? patient.getId() : null;
    }

    public String getPatientName() {
        return patient != null ? patient.getFullName() : null;
    }

    public LocalDateTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalDateTime startTime) {
        this.startTime = startTime;
    }

    public LocalDateTime getEndTime() {
        return endTime;
    }

    public void setEndTime(LocalDateTime endTime) {
        this.endTime = endTime;
    }

    public SessionStatus getSessionStatus() {
        return sessionStatus;
    }

    public void setSessionStatus(SessionStatus sessionStatus) {
        this.sessionStatus = sessionStatus;
    }

    public String getDeviceId() {
        return deviceId;
    }

    public void setDeviceId(String deviceId) {
        this.deviceId = deviceId;
    }

    public List<BioReading> getReadings() {
        return readings;
    }

    public void setReadings(List<BioReading> readings) {
        this.readings = readings;
    }

    public NeuroScore getScore() {
        return score;
    }

    public void setScore(NeuroScore score) {
        this.score = score;
    }
}
