package com.example.demo.config;

import com.example.demo.model.*;
import com.example.demo.repository.BioReadingRepository;
import com.example.demo.repository.InterventionPlanRepository;
import com.example.demo.repository.SleepSessionRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.AnalyticalService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final SleepSessionRepository sessionRepository;
    private final BioReadingRepository readingRepository;
    private final InterventionPlanRepository planRepository;
    private final PasswordEncoder passwordEncoder;
    private final AnalyticalService analyticalService;

    public DataInitializer(UserRepository userRepository,
                           SleepSessionRepository sessionRepository,
                           BioReadingRepository readingRepository,
                           InterventionPlanRepository planRepository,
                           PasswordEncoder passwordEncoder,
                           AnalyticalService analyticalService) {
        this.userRepository = userRepository;
        this.sessionRepository = sessionRepository;
        this.readingRepository = readingRepository;
        this.planRepository = planRepository;
        this.passwordEncoder = passwordEncoder;
        this.analyticalService = analyticalService;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() == 0) {
            log.info("Seeding initial NeuroSync users...");

            User patient = userRepository.save(User.builder()
                    .email("patient@neurosync.com")
                    .fullName("Alex Mercer")
                    .passwordHash(passwordEncoder.encode("password123"))
                    .domainRole(DomainRole.SLEEP_PATIENT)
                    .registrationDate(LocalDateTime.now().minusDays(30))
                    .build());

            User coach = userRepository.save(User.builder()
                    .email("coach@neurosync.com")
                    .fullName("Dr. Sarah Chen")
                    .passwordHash(passwordEncoder.encode("password123"))
                    .domainRole(DomainRole.NEURO_COACH)
                    .registrationDate(LocalDateTime.now().minusDays(60))
                    .build());

            userRepository.save(User.builder()
                    .email("scientist@neurosync.com")
                    .fullName("Elena Rostova")
                    .passwordHash(passwordEncoder.encode("password123"))
                    .domainRole(DomainRole.RESEARCH_SCIENTIST)
                    .registrationDate(LocalDateTime.now().minusDays(90))
                    .build());

            userRepository.save(User.builder()
                    .email("admin@neurosync.com")
                    .fullName("System Admin")
                    .passwordHash(passwordEncoder.encode("password123"))
                    .domainRole(DomainRole.SYSTEM_ADMIN)
                    .registrationDate(LocalDateTime.now().minusDays(120))
                    .build());

            log.info("Users seeded successfully.");

            // Seed sample completed sleep session
            SleepSession session1 = sessionRepository.save(SleepSession.builder()
                    .patient(patient)
                    .deviceId("SOMNO-RING-01")
                    .startTime(LocalDateTime.now().minusHours(8))
                    .endTime(LocalDateTime.now())
                    .sessionStatus(SessionStatus.ANALYZED)
                    .build());

            // Add readings for session 1
            readingRepository.save(BioReading.builder()
                    .session(session1)
                    .heartRate(62)
                    .respirationRate(14)
                    .spO2(98.0)
                    .recordedAt(LocalDateTime.now().minusHours(7))
                    .build());

            readingRepository.save(BioReading.builder()
                    .session(session1)
                    .heartRate(58)
                    .respirationRate(13)
                    .spO2(97.5)
                    .recordedAt(LocalDateTime.now().minusHours(5))
                    .build());

            readingRepository.save(BioReading.builder()
                    .session(session1)
                    .heartRate(64)
                    .respirationRate(15)
                    .spO2(96.0)
                    .recordedAt(LocalDateTime.now().minusHours(2))
                    .build());

            // Compute score
            session1.getReadings().addAll(readingRepository.findBySessionId(session1.getId()));
            analyticalService.computeScore(session1);

            // Seed sample active coaching plan
            planRepository.save(InterventionPlan.builder()
                    .patient(patient)
                    .coach(coach)
                    .planName("Circadian Realignment Protocol")
                    .instructionSet("1. Discontinue blue-light screen exposure at least 45 minutes prior to sleep.\n2. Maintain ambient room temperature at 18-20°C.\n3. Implement 10 minutes of 4-7-8 breathing practice upon entering bed.")
                    .isActive(true)
                    .status(PlanStatus.ACCEPTED)
                    .createdAt(LocalDateTime.now().minusDays(5))
                    .build());

            log.info("Sample clinical data initialized successfully.");
        }
    }
}
