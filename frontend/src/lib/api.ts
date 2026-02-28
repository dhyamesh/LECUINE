import axios from 'axios'
import type { Equipment, EquipmentFormData, EquipmentType, MaintenanceFormData, MaintenanceLog, Page } from '@/types'

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
})

export const equipmentApi = {
  getAll: (params: {
    status?: string
    search?: string
    page?: number
    size?: number
    sortBy?: string
    sortDir?: string
  }) => api.get<Page<Equipment>>('/equipment', { params }).then(r => r.data),

  create: (data: EquipmentFormData) =>
    api.post<Equipment>('/equipment', data).then(r => r.data),

  update: (id: number, data: EquipmentFormData) =>
    api.put<Equipment>(`/equipment/${id}`, data).then(r => r.data),

  delete: (id: number) => api.delete(`/equipment/${id}`),

  getTypes: () =>
    api.get<{ type: EquipmentType }[]>('/equipment-types').then(r =>
      r.data.map(item => item.type as EquipmentType)
    ),
}

export const maintenanceApi = {
  create: (data: MaintenanceFormData) =>
    api.post<MaintenanceLog>('/maintenance', data).then(r => r.data),

  getByEquipment: (id: number) =>
    api.get<MaintenanceLog[]>(`/equipment/${id}/maintenance`).then(r => r.data),
}

export default api
