export interface EquipmentType {
  id: number
  name: string
}

export interface Equipment {
  id: number
  name: string
  type: EquipmentType
  status: 'Active' | 'Inactive' | 'Under Maintenance'
  lastCleanedDate: string | null
}

export interface MaintenanceLog {
  id: number
  equipmentId: number
  equipmentName: string
  maintenanceDate: string
  notes: string
  performedBy: string
}

export interface Page<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

export interface EquipmentFormData {
  name: string
  typeId: number
  status: string
  lastCleanedDate: string
}

export interface MaintenanceFormData {
  equipmentId: number
  maintenanceDate: string
  notes: string
  performedBy: string
}
