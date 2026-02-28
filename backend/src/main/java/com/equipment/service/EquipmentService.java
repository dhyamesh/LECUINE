package com.equipment.service;

import com.equipment.dto.Dtos;
import com.equipment.exception.BusinessRuleException;
import com.equipment.exception.ResourceNotFoundException;
import com.equipment.model.Equipment;
import com.equipment.model.EquipmentType;
import com.equipment.repository.EquipmentRepository;
import com.equipment.repository.EquipmentTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class EquipmentService {

    private final EquipmentRepository equipmentRepository;
    private final EquipmentTypeRepository equipmentTypeRepository;

    public Page<Dtos.EquipmentResponse> getAllEquipment(String status, String search, Pageable pageable) {
        return equipmentRepository.findByFilters(status, search, pageable)
                .map(this::toResponse);
    }

    @Transactional
    public Dtos.EquipmentResponse createEquipment(Dtos.EquipmentRequest request) {
        EquipmentType type = equipmentTypeRepository.findById(request.getTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("Equipment type not found with id: " + request.getTypeId()));

        validateStatusRule(request.getStatus(), request.getLastCleanedDate());

        Equipment equipment = new Equipment();
        equipment.setName(request.getName());
        equipment.setType(type);
        equipment.setStatus(request.getStatus());
        equipment.setLastCleanedDate(request.getLastCleanedDate());

        return toResponse(equipmentRepository.save(equipment));
    }

    @Transactional
    public Dtos.EquipmentResponse updateEquipment(Long id, Dtos.EquipmentRequest request) {
        Equipment equipment = equipmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Equipment not found with id: " + id));

        EquipmentType type = equipmentTypeRepository.findById(request.getTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("Equipment type not found with id: " + request.getTypeId()));

        validateStatusRule(request.getStatus(), request.getLastCleanedDate());

        equipment.setName(request.getName());
        equipment.setType(type);
        equipment.setStatus(request.getStatus());
        equipment.setLastCleanedDate(request.getLastCleanedDate());

        return toResponse(equipmentRepository.save(equipment));
    }

    @Transactional
    public void deleteEquipment(Long id) {
        if (!equipmentRepository.existsById(id)) {
            throw new ResourceNotFoundException("Equipment not found with id: " + id);
        }
        equipmentRepository.deleteById(id);
    }

    public List<Dtos.EquipmentResponse> getAllTypes() {
        return equipmentTypeRepository.findAll().stream()
                .map(t -> {
                    Dtos.EquipmentResponse r = new Dtos.EquipmentResponse();
                    Dtos.EquipmentResponse.TypeDto typeDto = new Dtos.EquipmentResponse.TypeDto();
                    typeDto.setId(t.getId());
                    typeDto.setName(t.getName());
                    r.setType(typeDto);
                    return r;
                })
                .toList();
    }

    private void validateStatusRule(String status, LocalDate lastCleanedDate) {
        if ("Active".equals(status)) {
            if (lastCleanedDate == null) {
                throw new BusinessRuleException(
                        "Equipment cannot be marked as 'Active' without a Last Cleaned Date.");
            }
            if (lastCleanedDate.isBefore(LocalDate.now().minusDays(30))) {
                throw new BusinessRuleException(
                        "Equipment cannot be marked as 'Active' because the Last Cleaned Date is older than 30 days. " +
                        "Please log a maintenance event to update the cleaned date.");
            }
        }
    }

    public Dtos.EquipmentResponse toResponse(Equipment e) {
        Dtos.EquipmentResponse r = new Dtos.EquipmentResponse();
        r.setId(e.getId());
        r.setName(e.getName());
        r.setStatus(e.getStatus());
        r.setLastCleanedDate(e.getLastCleanedDate());
        Dtos.EquipmentResponse.TypeDto typeDto = new Dtos.EquipmentResponse.TypeDto();
        typeDto.setId(e.getType().getId());
        typeDto.setName(e.getType().getName());
        r.setType(typeDto);
        return r;
    }
}
