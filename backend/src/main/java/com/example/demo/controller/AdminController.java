package com.example.demo.controller;

import com.example.demo.dto.ApiResponse;
import com.example.demo.model.DomainRole;
import com.example.demo.model.User;
import com.example.demo.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserRepository userRepository;

    public AdminController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<String>> getStats() {
        return ResponseEntity.ok(ApiResponse.ok("Admin stats retrieved", "System is stable"));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<User>>> getAllUsers() {
        return ResponseEntity.ok(ApiResponse.ok("All users retrieved", userRepository.findAll()));
    }

    @GetMapping("/patients")
    @PreAuthorize("hasRole('ADMIN') or hasRole('NEURO_COACH')")
    public ResponseEntity<ApiResponse<List<User>>> getPatients() {
        return ResponseEntity.ok(ApiResponse.ok("Patients retrieved", userRepository.findByDomainRole(DomainRole.SLEEP_PATIENT)));
    }
}
