package com.example.demo.controller;

import com.example.demo.dto.ApiResponse;
import com.example.demo.model.InterventionPlan;
import com.example.demo.model.PlanStatus;
import com.example.demo.service.CoachingService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/coaching/plans")
public class CoachingController {

    private final CoachingService coachingService;
    private final ObjectMapper objectMapper;

    public CoachingController(CoachingService coachingService, ObjectMapper objectMapper) {
        this.coachingService = coachingService;
        this.objectMapper = objectMapper;
    }

    private String extractInstructionSet(String body) {
        if (body == null || body.trim().isEmpty()) {
            return "";
        }
        try {
            JsonNode node = objectMapper.readTree(body);
            if (node.has("instructionSet")) {
                return node.get("instructionSet").asText();
            }
        } catch (Exception ignored) {
            // Not a JSON object with instructionSet, treat as raw text
        }
        return body.trim();
    }

    @PostMapping
    @PreAuthorize("hasRole('NEURO_COACH') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<InterventionPlan>> createPlan(
            @RequestParam Long coachId,
            @RequestParam Long patientId,
            @RequestParam String planName,
            @RequestBody(required = false) String instructionSet) {
        String parsedInstructions = extractInstructionSet(instructionSet);
        InterventionPlan plan = coachingService.createPlan(coachId, patientId, planName, parsedInstructions);
        return ResponseEntity.ok(ApiResponse.ok("Plan created", plan));
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<ApiResponse<List<InterventionPlan>>> getPlansByPatient(@PathVariable Long patientId) {
        List<InterventionPlan> plans = coachingService.getPlansByPatient(patientId);
        return ResponseEntity.ok(ApiResponse.ok("Plans retrieved", plans));
    }

    @GetMapping("/coach/{coachId}")
    @PreAuthorize("hasRole('NEURO_COACH') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<InterventionPlan>>> getPlansByCoach(@PathVariable Long coachId) {
        List<InterventionPlan> plans = coachingService.getPlansByCoach(coachId);
        return ResponseEntity.ok(ApiResponse.ok("Coach plans retrieved", plans));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<InterventionPlan>> getPlanById(@PathVariable Long id) {
        InterventionPlan plan = coachingService.getPlanById(id);
        return ResponseEntity.ok(ApiResponse.ok("Plan retrieved", plan));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('NEURO_COACH') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<InterventionPlan>> updatePlan(
            @PathVariable Long id,
            @RequestParam(required = false) String planName,
            @RequestBody(required = false) String instructionSet) {
        String parsedInstructions = extractInstructionSet(instructionSet);
        InterventionPlan updated = coachingService.updatePlan(id, planName, parsedInstructions);
        return ResponseEntity.ok(ApiResponse.ok("InterventionPlan updated successfully.", updated));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<Void>> updatePlanStatus(
            @PathVariable Long id,
            @RequestParam PlanStatus status) {
        coachingService.updatePlanStatus(id, status);
        return ResponseEntity.ok(ApiResponse.ok("Plan status updated"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('NEURO_COACH') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deletePlan(@PathVariable Long id) {
        coachingService.deletePlan(id);
        return ResponseEntity.ok(ApiResponse.ok("InterventionPlan deleted successfully."));
    }
}
