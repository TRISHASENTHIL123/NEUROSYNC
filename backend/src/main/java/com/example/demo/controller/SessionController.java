package com.example.demo.controller;

import com.example.demo.dto.ApiResponse;
import com.example.demo.model.BioReading;
import com.example.demo.model.SleepSession;
import com.example.demo.service.SessionService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sessions")
public class SessionController {

    private final SessionService sessionService;

    public SessionController(SessionService sessionService) {
        this.sessionService = sessionService;
    }

    @PostMapping("/start")
    public ResponseEntity<ApiResponse<SleepSession>> startSession(
            @RequestParam Long patientId,
            @RequestParam(required = false, defaultValue = "DEV-RING-01") String deviceId) {
        SleepSession session = sessionService.startSession(patientId, deviceId);
        return ResponseEntity.ok(ApiResponse.ok("Session started successfully", session));
    }

    @PostMapping("/{id}/readings")
    public ResponseEntity<ApiResponse<Void>> addReading(
            @PathVariable Long id,
            @RequestBody BioReading reading) {
        sessionService.addReading(id, reading);
        return ResponseEntity.ok(ApiResponse.ok("Reading added"));
    }

    @PostMapping("/{id}/stop")
    public ResponseEntity<ApiResponse<SleepSession>> stopSession(@PathVariable Long id) {
        SleepSession session = sessionService.stopSession(id);
        return ResponseEntity.ok(ApiResponse.ok("Session stopped successfully", session));
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<ApiResponse<List<SleepSession>>> getSessionsByPatient(@PathVariable Long patientId) {
        List<SleepSession> sessions = sessionService.getSessionsByPatient(patientId);
        return ResponseEntity.ok(ApiResponse.ok("Sessions retrieved", sessions));
    }

    @GetMapping("/{id}/readings")
    public ResponseEntity<ApiResponse<List<BioReading>>> getReadingsBySession(@PathVariable Long id) {
        List<BioReading> readings = sessionService.getReadingsBySession(id);
        return ResponseEntity.ok(ApiResponse.ok("Readings retrieved", readings));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('SLEEP_PATIENT')")
    public ResponseEntity<ApiResponse<Void>> updateSession(
            @PathVariable Long id,
            @RequestParam(required = false) String deviceId) {
        sessionService.updateSession(id, deviceId);
        return ResponseEntity.ok(ApiResponse.ok("Session updated successfully."));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('SLEEP_PATIENT')")
    public ResponseEntity<ApiResponse<Void>> deleteSession(@PathVariable Long id) {
        sessionService.deleteSession(id);
        return ResponseEntity.ok(ApiResponse.ok("Session deleted successfully."));
    }
}
