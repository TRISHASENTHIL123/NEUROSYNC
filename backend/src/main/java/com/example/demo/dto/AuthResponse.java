package com.example.demo.dto;

import com.example.demo.model.DomainRole;

public class AuthResponse {
    private String token;
    private Long id;
    private String email;
    private String fullName;
    private DomainRole domainRole;

    public AuthResponse() {
    }

    public AuthResponse(String token, Long id, String email, String fullName, DomainRole domainRole) {
        this.token = token;
        this.id = id;
        this.email = email;
        this.fullName = fullName;
        this.domainRole = domainRole;
    }

    public static AuthResponseBuilder builder() {
        return new AuthResponseBuilder();
    }

    public static class AuthResponseBuilder {
        private String token;
        private Long id;
        private String email;
        private String fullName;
        private DomainRole domainRole;

        public AuthResponseBuilder token(String token) {
            this.token = token;
            return this;
        }

        public AuthResponseBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public AuthResponseBuilder email(String email) {
            this.email = email;
            return this;
        }

        public AuthResponseBuilder fullName(String fullName) {
            this.fullName = fullName;
            return this;
        }

        public AuthResponseBuilder domainRole(DomainRole domainRole) {
            this.domainRole = domainRole;
            return this;
        }

        public AuthResponse build() {
            return new AuthResponse(token, id, email, fullName, domainRole);
        }
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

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
}
