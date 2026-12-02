package com.example.demo.controller;

import com.example.demo.dto.ApiResponse;
import com.example.demo.model.NeuroScore;
import com.example.demo.service.AnalyticalService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analysis")
public class AnalyticalController {

    private final AnalyticalService analyticalService;

    public AnalyticalController(AnalyticalService analyticalService) {
        this.analyticalService = analyticalService;
    }

    @GetMapping("/{sessionId}")
    public ResponseEntity<ApiResponse<NeuroScore>> getScore(@PathVariable Long sessionId) {
        NeuroScore score = analyticalService.getScoreBySession(sessionId);
        return ResponseEntity.ok(ApiResponse.ok("Analysis retrieved successfully", score));
    }
}
