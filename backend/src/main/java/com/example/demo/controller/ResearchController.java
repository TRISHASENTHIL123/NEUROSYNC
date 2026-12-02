package com.example.demo.controller;

import com.example.demo.dto.ApiResponse;
import com.example.demo.service.ResearchService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/research")
public class ResearchController {

    private final ResearchService researchService;

    public ResearchController(ResearchService researchService) {
        this.researchService = researchService;
    }

    @GetMapping("/stats")
    @PreAuthorize("hasRole('RESEARCH_SCIENTIST') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStats() {
        Map<String, Object> stats = researchService.getStats();
        return ResponseEntity.ok(ApiResponse.ok("Research statistics retrieved", stats));
    }
}
