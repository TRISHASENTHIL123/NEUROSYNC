package com.example.demo.service;

import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.model.InterventionPlan;
import com.example.demo.model.PlanStatus;
import com.example.demo.model.User;
import com.example.demo.repository.InterventionPlanRepository;
import com.example.demo.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CoachingService {

    private final InterventionPlanRepository interventionPlanRepository;
    private final UserRepository userRepository;

    public CoachingService(InterventionPlanRepository interventionPlanRepository, UserRepository userRepository) {
        this.interventionPlanRepository = interventionPlanRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public InterventionPlan createPlan(Long coachId, Long patientId, String planName, String instructionSet) {
        User coach = userRepository.findById(coachId)
                .orElseThrow(() -> new ResourceNotFoundException("Coach not found with ID: " + coachId));

        User patient = userRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with ID: " + patientId));

        InterventionPlan plan = InterventionPlan.builder()
                .coach(coach)
                .patient(patient)
                .planName(planName)
                .instructionSet(instructionSet)
                .isActive(true)
                .status(PlanStatus.PENDING)
                .createdAt(LocalDateTime.now())
                .build();

        return interventionPlanRepository.save(plan);
    }

    public List<InterventionPlan> getPlansByPatient(Long patientId) {
        return interventionPlanRepository.findByPatientIdOrderByCreatedAtDesc(patientId);
    }

    public List<InterventionPlan> getPlansByCoach(Long coachId) {
        return interventionPlanRepository.findByCoachIdOrderByCreatedAtDesc(coachId);
    }

    public InterventionPlan getPlanById(Long id) {
        return interventionPlanRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("InterventionPlan not found with ID: " + id));
    }

    @Transactional
    public InterventionPlan updatePlan(Long id, String planName, String instructionSet) {
        InterventionPlan plan = getPlanById(id);

        if (planName != null && !planName.trim().isEmpty()) {
            plan.setPlanName(planName.trim());
        }
        if (instructionSet != null && !instructionSet.trim().isEmpty()) {
            plan.setInstructionSet(instructionSet.trim());
        }

        return interventionPlanRepository.save(plan);
    }

    @Transactional
    public void updatePlanStatus(Long id, PlanStatus status) {
        InterventionPlan plan = getPlanById(id);
        plan.setStatus(status);
        if (status == PlanStatus.REJECTED) {
            plan.setActive(false);
        }
        interventionPlanRepository.save(plan);
    }

    @Transactional
    public void deletePlan(Long id) {
        InterventionPlan plan = getPlanById(id);
        interventionPlanRepository.delete(plan);
    }
}
