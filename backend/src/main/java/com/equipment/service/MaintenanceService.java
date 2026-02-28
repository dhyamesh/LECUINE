package com.equipment.service;

import com.equipment.dto.Dtos;
import com.equipment.exception.ResourceNotFoundException;
import com.equipment.model.Equipment;
import com.equipment.model.MaintenanceLog;
import com.equipment.repository.EquipmentRepository;
import com.equipment.repository.MaintenanceLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MaintenanceService {

    private final MaintenanceLogRepository maintenanceLogRepository;
    private final EquipmentRepository equipmentRepository;

    @Transactional
    public Dtos.MaintenanceResponse createMaintenance(Dtos.MaintenanceRequest request) {
        Equipment equipment = equipmentRepository.findById(request.getEquipmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Equipment not found with id: " + request.getEquipmentId()));

        MaintenanceLog log = new MaintenanceLog();
        log.setEquipment(equipment);
        log.setMaintenanceDate(request.getMaintenanceDate());
        log.setNotes(request.getNotes());
        log.setPerformedBy(request.getPerformedBy());

        // Business rule: update equipment status to Active and last cleaned date
        equipment.setStatus("Active");
        equipment.setLastCleanedDate(request.getMaintenanceDate());
        equipmentRepository.save(equipment);

        MaintenanceLog saved = maintenanceLogRepository.save(log);
        return toResponse(saved);
    }

    public List<Dtos.MaintenanceResponse> getMaintenanceByEquipment(Long equipmentId) {
        if (!equipmentRepository.existsById(equipmentId)) {
            throw new ResourceNotFoundException("Equipment not found with id: " + equipmentId);
        }
        return maintenanceLogRepository.findByEquipmentId(equipmentId).stream()
                .map(this::toResponse)
                .toList();
    }

    private Dtos.MaintenanceResponse toResponse(MaintenanceLog log) {
        Dtos.MaintenanceResponse r = new Dtos.MaintenanceResponse();
        r.setId(log.getId());
        r.setEquipmentId(log.getEquipment().getId());
        r.setEquipmentName(log.getEquipment().getName());
        r.setMaintenanceDate(log.getMaintenanceDate());
        r.setNotes(log.getNotes());
        r.setPerformedBy(log.getPerformedBy());
        return r;
    }
}
