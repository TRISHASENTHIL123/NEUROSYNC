package com.example.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "accounts")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    @Email
    @NotBlank
    private String email;

    @Column(nullable = false)
    @NotBlank
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String passwordHash;

    @Column(nullable = false)
    @NotBlank
    private String fullName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DomainRole domainRole;

    private LocalDateTime registrationDate;

    @OneToMany(mappedBy = "patient", cascade = CascadeType.REMOVE, orphanRemoval = true)
    @JsonIgnore
    private List<SleepSession> sessions = new ArrayList<>();

    @OneToMany(mappedBy = "patient", cascade = CascadeType.PERSIST)
    @JsonIgnore
    private List<InterventionPlan> activePlans = new ArrayList<>();

    public User() {
    }

    public User(Long id, String email, String passwordHash, String fullName, DomainRole domainRole, LocalDateTime registrationDate) {
        this.id = id;
        this.email = email;
        this.passwordHash = passwordHash;
        this.fullName = fullName;
        this.domainRole = domainRole;
        this.registrationDate = registrationDate;
    }

    @PrePersist
    public void prePersist() {
        if (registrationDate == null) {
            registrationDate = LocalDateTime.now();
        }
    }

    public static UserBuilder builder() {
        return new UserBuilder();
    }

    public static class UserBuilder {
        private Long id;
        private String email;
        private String passwordHash;
        private String fullName;
        private DomainRole domainRole;
        private LocalDateTime registrationDate;
        private List<SleepSession> sessions = new ArrayList<>();
        private List<InterventionPlan> activePlans = new ArrayList<>();

        public UserBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public UserBuilder email(String email) {
            this.email = email;
            return this;
        }

        public UserBuilder passwordHash(String passwordHash) {
            this.passwordHash = passwordHash;
            return this;
        }

        public UserBuilder fullName(String fullName) {
            this.fullName = fullName;
            return this;
        }

        public UserBuilder domainRole(DomainRole domainRole) {
            this.domainRole = domainRole;
            return this;
        }

        public UserBuilder registrationDate(LocalDateTime registrationDate) {
            this.registrationDate = registrationDate;
            return this;
        }

        public UserBuilder sessions(List<SleepSession> sessions) {
            this.sessions = sessions;
            return this;
        }

        public UserBuilder activePlans(List<InterventionPlan> activePlans) {
            this.activePlans = activePlans;
            return this;
        }

        public User build() {
            User user = new User(id, email, passwordHash, fullName, domainRole, registrationDate);
            if (sessions != null) user.sessions = sessions;
            if (activePlans != null) user.activePlans = activePlans;
            return user;
        }
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public DomainRole getDomainRole() {
        return domainRole;
    }

    public void setDomainRole(DomainRole domainRole) {
        this.domainRole = domainRole;
    }

    public LocalDateTime getRegistrationDate() {
        return registrationDate;
    }

    public void setRegistrationDate(LocalDateTime registrationDate) {
        this.registrationDate = registrationDate;
    }

    public List<SleepSession> getSessions() {
        return sessions;
    }

    public void setSessions(List<SleepSession> sessions) {
        this.sessions = sessions;
    }

    public List<InterventionPlan> getActivePlans() {
        return activePlans;
    }

    public void setActivePlans(List<InterventionPlan> activePlans) {
        this.activePlans = activePlans;
    }
}
