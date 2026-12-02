package com.example.demo.service;

import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.model.BioReading;
import com.example.demo.model.NeuroScore;
import com.example.demo.model.SleepSession;
import com.example.demo.repository.NeuroScoreRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AnalyticalService {

    private final NeuroScoreRepository neuroScoreRepository;

    public AnalyticalService(NeuroScoreRepository neuroScoreRepository) {
        this.neuroScoreRepository = neuroScoreRepository;
    }

    @Transactional
    public NeuroScore computeScore(SleepSession session) {
        List<BioReading> readings = session.getReadings();

        double avgHeartRate = 60.0;
        boolean anomalyDetected = false;

        if (readings != null && !readings.isEmpty()) {
            double totalHr = 0.0;
            int validHrCount = 0;

            for (BioReading r : readings) {
                if (r.getHeartRate() != null) {
                    totalHr += r.getHeartRate();
                    validHrCount++;
                    if (r.getHeartRate() > 100 || r.getHeartRate() < 40) {
                        anomalyDetected = true;
                    }
                }
                if (r.getSpO2() != null && r.getSpO2() < 90.0) {
                    anomalyDetected = true;
                }
            }

            if (validHrCount > 0) {
                avgHeartRate = totalHr / validHrCount;
            }
        }

        // Quality Index = 100 - |60 - avgHeartRate| clamped between 0 and 100
        int rawScore = (int) Math.round(100.0 - Math.abs(60.0 - avgHeartRate));
        int qualityIndex = Math.max(0, Math.min(100, rawScore));

        // Sleep stage percentages based on quality index
        double deepSleepPercentage = Math.round((15.0 + (qualityIndex * 0.12)) * 10.0) / 10.0;
        double remSleepPercentage = Math.round((20.0 + (qualityIndex * 0.08)) * 10.0) / 10.0;

        NeuroScore score = neuroScoreRepository.findBySessionId(session.getId())
                .orElse(NeuroScore.builder().session(session).build());

        score.setQualityIndex(qualityIndex);
        score.setDeepSleepPercentage(deepSleepPercentage);
        score.setRemSleepPercentage(remSleepPercentage);
        score.setAnomalyDetected(anomalyDetected);

        return neuroScoreRepository.save(score);
    }

    public NeuroScore getScoreBySession(Long sessionId) {
        return neuroScoreRepository.findBySessionId(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("NeuroScore not found for session ID: " + sessionId));
    }
}
