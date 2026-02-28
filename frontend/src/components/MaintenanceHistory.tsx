import { useEffect, useState } from 'react'
import { maintenanceApi } from '@/lib/api'
import type { Equipment, MaintenanceLog } from '@/types'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'

interface MaintenanceHistoryProps {
  open: boolean
  onClose: () => void
  equipment: Equipment | null
}

export function MaintenanceHistory({ open, onClose, equipment }: MaintenanceHistoryProps) {
  const [logs, setLogs] = useState<MaintenanceLog[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open && equipment) {
      setLoading(true)
      maintenanceApi
        .getByEquipment(equipment.id)
        .then(setLogs)
        .finally(() => setLoading(false))
    }
  }, [open, equipment])

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Maintenance History — {equipment?.name}</DialogTitle>
        </DialogHeader>

        {loading ? (
          <p className="text-center text-muted-foreground py-8">Loading...</p>
        ) : logs.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No maintenance records found.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Performed By</TableHead>
                <TableHead>Notes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map(log => (
                <TableRow key={log.id}>
                  <TableCell>{log.maintenanceDate}</TableCell>
                  <TableCell>{log.performedBy}</TableCell>
                  <TableCell>{log.notes || '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </DialogContent>
    </Dialog>
  )
}
