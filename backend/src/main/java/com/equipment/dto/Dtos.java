package com.equipment.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;

public class Dtos {

    @Data
    public static class EquipmentRequest {
        @NotBlank(message = "Name is required")
        private String name;

        @NotNull(message = "Type is required")
        private Long typeId;

        @NotBlank(message = "Status is required")
        private String status;

        private LocalDate lastCleanedDate;
    }

    @Data
    public static class EquipmentResponse {
        private Long id;
        private String name;
        private TypeDto type;
        private String status;
        private LocalDate lastCleanedDate;

        @Data
        public static class TypeDto {
            private Long id;
            private String name;
        }
    }

    @Data
    public static class MaintenanceRequest {
        @NotNull(message = "Equipment ID is required")
        private Long equipmentId;

        @NotNull(message = "Maintenance date is required")
        private LocalDate maintenanceDate;

        private String notes;

        @NotBlank(message = "Performed by is required")
        private String performedBy;
    }

    @Data
    public static class MaintenanceResponse {
        private Long id;
        private Long equipmentId;
        private String equipmentName;
        private LocalDate maintenanceDate;
        private String notes;
        private String performedBy;
    }

    @Data
    public static class ErrorResponse {
        private String message;
        private int status;

        public ErrorResponse(String message, int status) {
            this.message = message;
            this.status = status;
        }
    }
}
