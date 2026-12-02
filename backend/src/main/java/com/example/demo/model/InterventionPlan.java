package com.example.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

import java.time.LocalDateTime;

@Entity
@Table(name = "intervention_plans")
public class InterventionPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "sessions", "activePlans", "passwordHash"})
    private User patient;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "coach_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "sessions", "activePlans", "passwordHash"})
    private User coach;

    @NotBlank
    @Column(nullable = false)
    private String planName;

    @NotBlank
    @Column(columnDefinition = "TEXT", nullable = false)
    private String instructionSet;

    private boolean isActive;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PlanStatus status;

    private LocalDateTime createdAt;

    public InterventionPlan() {
    }

    public InterventionPlan(Long id, User patient, User coach, String planName, String instructionSet, boolean isActive, PlanStatus status, LocalDateTime createdAt) {
        this.id = id;
        this.patient = patient;
        this.coach = coach;
        this.planName = planName;
        this.instructionSet = instructionSet;
        this.isActive = isActive;
        this.status = status;
        this.createdAt = createdAt;
    }

    @PrePersist
    public void prePersist() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (status == null) {
            status = PlanStatus.PENDING;
        }
    }

    public static InterventionPlanBuilder builder() {
        return new InterventionPlanBuilder();
    }

    public static class InterventionPlanBuilder {
        private Long id;
        private User patient;
        private User coach;
        private String planName;
        private String instructionSet;
        private boolean isActive = true;
        private PlanStatus status = PlanStatus.PENDING;
        private LocalDateTime createdAt;

        public InterventionPlanBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public InterventionPlanBuilder patient(User patient) {
            this.patient = patient;
            return this;
        }

        public InterventionPlanBuilder coach(User coach) {
            this.coach = coach;
            return this;
        }

        public InterventionPlanBuilder planName(String planName) {
            this.planName = planName;
            return this;
        }

        public InterventionPlanBuilder instructionSet(String instructionSet) {
            this.instructionSet = instructionSet;
            return this;
        }

        public InterventionPlanBuilder isActive(boolean isActive) {
            this.isActive = isActive;
            return this;
        }

        public InterventionPlanBuilder status(PlanStatus status) {
            this.status = status;
            return this;
        }

        public InterventionPlanBuilder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public InterventionPlan build() {
            return new InterventionPlan(id, patient, coach, planName, instructionSet, isActive, status, createdAt);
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

    public User getCoach() {
        return coach;
    }

    public void setCoach(User coach) {
        this.coach = coach;
    }

    public Long getCoachId() {
        return coach != null ? coach.getId() : null;
    }

    public String getCoachName() {
        return coach != null ? coach.getFullName() : null;
    }

    public String getPlanName() {
        return planName;
    }

    public void setPlanName(String planName) {
        this.planName = planName;
    }

    public String getInstructionSet() {
        return instructionSet;
    }

    public void setInstructionSet(String instructionSet) {
        this.instructionSet = instructionSet;
    }

    public boolean isActive() {
        return isActive;
    }

    public void setActive(boolean active) {
        isActive = active;
    }

    public PlanStatus getStatus() {
        return status;
    }

    public void setStatus(PlanStatus status) {
        this.status = status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
