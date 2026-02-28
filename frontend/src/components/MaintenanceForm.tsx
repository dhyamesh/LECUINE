import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { maintenanceApi } from '@/lib/api'
import type { Equipment } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { useToast } from '@/hooks/use-toast'
import { useState } from 'react'

const schema = z.object({
  maintenanceDate: z.string().min(1, 'Date is required'),
  notes: z.string().optional(),
  performedBy: z.string().min(1, 'Performed by is required'),
})

type FormValues = z.infer<typeof schema>

interface MaintenanceFormProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  equipment: Equipment
}

export function MaintenanceForm({ open, onClose, onSuccess, equipment }: MaintenanceFormProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const onSubmit = async (data: FormValues) => {
    setLoading(true)
    try {
      await maintenanceApi.create({
        equipmentId: equipment.id,
        maintenanceDate: data.maintenanceDate,
        notes: data.notes ?? '',
        performedBy: data.performedBy,
      })
      toast({ title: 'Maintenance logged. Equipment is now Active.' })
      reset()
      onSuccess()
      onClose()
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } }
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error?.response?.data?.message ?? 'Failed to log maintenance',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Log Maintenance — {equipment.name}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="maintenanceDate">Maintenance Date</Label>
            <Input id="maintenanceDate" type="date" {...register('maintenanceDate')} />
            {errors.maintenanceDate && <p className="text-sm text-destructive">{errors.maintenanceDate.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="performedBy">Performed By</Label>
            <Input id="performedBy" placeholder="Technician name" {...register('performedBy')} />
            {errors.performedBy && <p className="text-sm text-destructive">{errors.performedBy.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" placeholder="Optional notes..." {...register('notes')} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Log Maintenance'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
