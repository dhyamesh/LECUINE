import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { equipmentApi } from '@/lib/api'
import type { Equipment, EquipmentType } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { useToast } from '@/hooks/use-toast'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  typeId: z.string().min(1, 'Type is required'),
  status: z.string().min(1, 'Status is required'),
  lastCleanedDate: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface EquipmentFormProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  equipment?: Equipment | null
}

export function EquipmentForm({ open, onClose, onSuccess, equipment }: EquipmentFormProps) {
  const { toast } = useToast()
  const [types, setTypes] = useState<EquipmentType[]>([])
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const selectedStatus = watch('status')
  const selectedTypeId = watch('typeId')

  useEffect(() => {
    equipmentApi.getTypes().then(setTypes)
  }, [])

  useEffect(() => {
    if (open) {
      if (equipment) {
        reset({
          name: equipment.name,
          typeId: String(equipment.type.id),
          status: equipment.status,
          lastCleanedDate: equipment.lastCleanedDate ?? '',
        })
      } else {
        reset({ name: '', typeId: '', status: '', lastCleanedDate: '' })
      }
    }
  }, [open, equipment, reset])

  const onSubmit = async (data: FormValues) => {
    setLoading(true)
    try {
      const payload = {
        name: data.name,
        typeId: Number(data.typeId),
        status: data.status,
        lastCleanedDate: data.lastCleanedDate || null as unknown as string,
      }
      if (equipment) {
        await equipmentApi.update(equipment.id, payload)
        toast({ title: 'Equipment updated successfully' })
      } else {
        await equipmentApi.create(payload)
        toast({ title: 'Equipment added successfully' })
      }
      onSuccess()
      onClose()
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } }
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error?.response?.data?.message ?? 'Something went wrong',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{equipment ? 'Edit Equipment' : 'Add Equipment'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" placeholder="Equipment name" {...register('name')} />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Type</Label>
            <Select value={selectedTypeId} onValueChange={v => setValue('typeId', v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {types.map(t => (
                  <SelectItem key={t.id} value={String(t.id)}>{t.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.typeId && <p className="text-sm text-destructive">{errors.typeId.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={selectedStatus} onValueChange={v => setValue('status', v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
                <SelectItem value="Under Maintenance">Under Maintenance</SelectItem>
              </SelectContent>
            </Select>
            {errors.status && <p className="text-sm text-destructive">{errors.status.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="lastCleanedDate">Last Cleaned Date</Label>
            <Input id="lastCleanedDate" type="date" {...register('lastCleanedDate')} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : equipment ? 'Update' : 'Add'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
