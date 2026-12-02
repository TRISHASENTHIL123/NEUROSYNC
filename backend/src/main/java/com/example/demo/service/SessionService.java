package com.example.demo.service;

import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.model.BioReading;
import com.example.demo.model.SessionStatus;
import com.example.demo.model.SleepSession;
import com.example.demo.model.User;
import com.example.demo.repository.BioReadingRepository;
import com.example.demo.repository.SleepSessionRepository;
import com.example.demo.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class SessionService {

    private final SleepSessionRepository sleepSessionRepository;
    private final BioReadingRepository bioReadingRepository;
    private final UserRepository userRepository;
    private final AnalyticalService analyticalService;

    public SessionService(SleepSessionRepository sleepSessionRepository,
                          BioReadingRepository bioReadingRepository,
                          UserRepository userRepository,
                          AnalyticalService analyticalService) {
        this.sleepSessionRepository = sleepSessionRepository;
        this.bioReadingRepository = bioReadingRepository;
        this.userRepository = userRepository;
        this.analyticalService = analyticalService;
    }

    @Transactional
    public SleepSession startSession(Long patientId, String deviceId) {
        User patient = userRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with ID: " + patientId));

        SleepSession session = SleepSession.builder()
                .patient(patient)
                .deviceId(deviceId != null ? deviceId : "DEV-DEFAULT")
                .startTime(LocalDateTime.now())
                .sessionStatus(SessionStatus.RECORDING)
                .build();

        return sleepSessionRepository.save(session);
    }

    @Transactional
    public void addReading(Long sessionId, BioReading reading) {
        SleepSession session = sleepSessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("SleepSession not found with ID: " + sessionId));

        reading.setSession(session);
        if (reading.getRecordedAt() == null) {
            reading.setRecordedAt(LocalDateTime.now());
        }
        bioReadingRepository.save(reading);
    }

    @Transactional
    public SleepSession stopSession(Long sessionId) {
        SleepSession session = sleepSessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("SleepSession not found with ID: " + sessionId));

        session.setEndTime(LocalDateTime.now());
        session.setSessionStatus(SessionStatus.ANALYZED);
        SleepSession savedSession = sleepSessionRepository.save(session);

        // Compute NeuroScore automatically upon stopping
        analyticalService.computeScore(savedSession);

        return savedSession;
    }

    public List<SleepSession> getSessionsByPatient(Long patientId) {
        return sleepSessionRepository.findByPatientIdOrderByStartTimeDesc(patientId);
    }

    public List<BioReading> getReadingsBySession(Long sessionId) {
        if (!sleepSessionRepository.existsById(sessionId)) {
            throw new ResourceNotFoundException("SleepSession not found with ID: " + sessionId);
        }
        return bioReadingRepository.findBySessionIdOrderByRecordedAtAsc(sessionId);
    }

    @Transactional
    public void updateSession(Long id, String deviceId) {
        SleepSession session = sleepSessionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SleepSession not found with ID: " + id));

        if (deviceId != null && !deviceId.trim().isEmpty()) {
            session.setDeviceId(deviceId.trim());
        }
        sleepSessionRepository.save(session);
    }

    @Transactional
    public void deleteSession(Long id) {
        SleepSession session = sleepSessionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SleepSession not found with ID: " + id));
        sleepSessionRepository.delete(session);
    }
}
