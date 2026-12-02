package com.example.demo.service;

import com.example.demo.model.NeuroScore;
import com.example.demo.repository.NeuroScoreRepository;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class ResearchService {

    private final NeuroScoreRepository neuroScoreRepository;

    public ResearchService(NeuroScoreRepository neuroScoreRepository) {
        this.neuroScoreRepository = neuroScoreRepository;
    }

    public Map<String, Object> getStats() {
        List<NeuroScore> allScores = neuroScoreRepository.findAll();

        long totalSessionsAnalyzed = allScores.size();
        double avgQuality = 0.0;
        long totalAnomalies = 0;

        int excellentCount = 0;
        int goodCount = 0;
        int fairCount = 0;
        int poorCount = 0;

        if (!allScores.isEmpty()) {
            double sumQuality = 0.0;
            for (NeuroScore score : allScores) {
                int qi = score.getQualityIndex() != null ? score.getQualityIndex() : 0;
                sumQuality += qi;

                if (score.isAnomalyDetected()) {
                    totalAnomalies++;
                }

                if (qi >= 90) {
                    excellentCount++;
                } else if (qi >= 70) {
                    goodCount++;
                } else if (qi >= 50) {
                    fairCount++;
                } else {
                    poorCount++;
                }
            }
            avgQuality = Math.round((sumQuality / totalSessionsAnalyzed) * 10.0) / 10.0;
        }

        Map<String, Integer> distribution = new LinkedHashMap<>();
        distribution.put("Excellent", excellentCount);
        distribution.put("Good", goodCount);
        distribution.put("Fair", fairCount);
        distribution.put("Poor", poorCount);

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalSessionsAnalyzed", totalSessionsAnalyzed);
        stats.put("averageQualityIndex", avgQuality);
        stats.put("totalAnomaliesDetected", totalAnomalies);
        stats.put("qualityDistribution", distribution);

        return stats;
    }
}
