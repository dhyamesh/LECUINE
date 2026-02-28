import { useEffect, useState, useCallback } from 'react'
import { equipmentApi } from '@/lib/api'
import type { Equipment } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { EquipmentForm } from '@/components/EquipmentForm'
import { MaintenanceForm } from '@/components/MaintenanceForm'
import { MaintenanceHistory } from '@/components/MaintenanceHistory'
import { useToast } from '@/hooks/use-toast'
import { Plus, Pencil, Trash2, Wrench, History, ChevronLeft, ChevronRight, ArrowUpDown } from 'lucide-react'

const STATUS_COLORS: Record<string, 'success' | 'warning' | 'inactive' | 'default'> = {
  Active: 'success',
  'Under Maintenance': 'warning',
  Inactive: 'inactive',
}

export function EquipmentPage() {
  const { toast } = useToast()
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [page, setPage] = useState(0)
  const [size] = useState(10)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [sortBy, setSortBy] = useState('id')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [loading, setLoading] = useState(false)

  const [formOpen, setFormOpen] = useState(false)
  const [editEquipment, setEditEquipment] = useState<Equipment | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Equipment | null>(null)
  const [maintenanceTarget, setMaintenanceTarget] = useState<Equipment | null>(null)
  const [historyTarget, setHistoryTarget] = useState<Equipment | null>(null)

  const fetchEquipment = useCallback(async () => {
    setLoading(true)
    try {
      const data = await equipmentApi.getAll({
        status: statusFilter || undefined,
        search: search || undefined,
        page,
        size,
        sortBy,
        sortDir,
      })
      setEquipment(data.content)
      setTotalPages(data.totalPages)
      setTotalElements(data.totalElements)
    } catch {
      toast({ variant: 'destructive', title: 'Failed to load equipment' })
    } finally {
      setLoading(false)
    }
  }, [page, size, search, statusFilter, sortBy, sortDir, toast])

  useEffect(() => { fetchEquipment() }, [fetchEquipment])

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await equipmentApi.delete(deleteTarget.id)
      toast({ title: 'Equipment deleted' })
      fetchEquipment()
    } catch {
      toast({ variant: 'destructive', title: 'Delete failed' })
    } finally {
      setDeleteTarget(null)
    }
  }

  const handleSort = (col: string) => {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortBy(col); setSortDir('asc') }
    setPage(0)
  }

  const SortIcon = ({ col }: { col: string }) => (
    <ArrowUpDown className={`inline h-3 w-3 ml-1 ${sortBy === col ? 'opacity-100' : 'opacity-30'}`} />
  )

  return (
    <div className="container mx-auto py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Equipment Manager</h1>
          <p className="text-muted-foreground">Manage equipment and maintenance lifecycle</p>
        </div>
        <Button onClick={() => { setEditEquipment(null); setFormOpen(true) }}>
          <Plus className="mr-2 h-4 w-4" /> Add Equipment
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Equipment List</CardTitle>
          <div className="flex gap-3 pt-2">
            <Input
              placeholder="Search by name..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(0) }}
              className="max-w-xs"
            />
            <Select value={statusFilter || 'all'} onValueChange={v => { setStatusFilter(v === 'all' ? '' : v); setPage(0) }}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
                <SelectItem value="Under Maintenance">Under Maintenance</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-center text-muted-foreground py-10">Loading...</p>
          ) : equipment.length === 0 ? (
            <p className="text-center text-muted-foreground py-10">No equipment found.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead onClick={() => handleSort('name')} className="cursor-pointer select-none">
                    Name <SortIcon col="name" />
                  </TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead onClick={() => handleSort('status')} className="cursor-pointer select-none">
                    Status <SortIcon col="status" />
                  </TableHead>
                  <TableHead onClick={() => handleSort('lastCleanedDate')} className="cursor-pointer select-none">
                    Last Cleaned <SortIcon col="lastCleanedDate" />
                  </TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {equipment.map(eq => (
                  <TableRow key={eq.id}>
                    <TableCell className="font-medium">{eq.name}</TableCell>
                    <TableCell>{eq.type.name}</TableCell>
                    <TableCell>
                      <Badge variant={STATUS_COLORS[eq.status] ?? 'default'}>
                        {eq.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{eq.lastCleanedDate ?? '—'}</TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" title="History" onClick={() => setHistoryTarget(eq)}>
                          <History className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" title="Log Maintenance" onClick={() => setMaintenanceTarget(eq)}>
                          <Wrench className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" title="Edit" onClick={() => { setEditEquipment(eq); setFormOpen(true) }}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" title="Delete" onClick={() => setDeleteTarget(eq)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4">
              <p className="text-sm text-muted-foreground">
                Showing {page * size + 1}–{Math.min((page + 1) * size, totalElements)} of {totalElements}
              </p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage(p => p - 1)} disabled={page === 0}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPage(p => p + 1)} disabled={page >= totalPages - 1}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <EquipmentForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSuccess={fetchEquipment}
        equipment={editEquipment}
      />

      {maintenanceTarget && (
        <MaintenanceForm
          open={!!maintenanceTarget}
          onClose={() => setMaintenanceTarget(null)}
          onSuccess={fetchEquipment}
          equipment={maintenanceTarget}
        />
      )}

      <MaintenanceHistory
        open={!!historyTarget}
        onClose={() => setHistoryTarget(null)}
        equipment={historyTarget}
      />

      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Equipment</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteTarget?.name}"? This will also remove all maintenance logs.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
