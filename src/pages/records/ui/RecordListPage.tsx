import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import { Alert, Button, FormControlLabel, MenuItem, Paper, Snackbar, Switch, TextField, Box, Link } from '@mui/material'
import { DataGrid, type GridColDef } from '@mui/x-data-grid'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link as RouterLink, useSearchParams } from 'react-router'
import { listOwners, type Owner } from '@/entities/owner'
import { listPets, type Pet } from '@/entities/pet'
import {
  deleteRecords,
  DUE_SOON_DAYS,
  DueChip,
  type HealthRecord,
  listRecords,
  pendingVaccinations,
  RECORD_TYPE_LABEL,
  type RecordType,
  RecordTypeChip,
} from '@/entities/record'
import { ConfirmDialog, PageHeader } from '@/shared/ui'
import { RecordDialog } from '@/features/record-edit'
import { formatWon, useSelection } from '@/shared/lib'

export function RecordListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const type = (searchParams.get('type') as RecordType | null) ?? 'all'
  const dueOnly = searchParams.get('due') === '1'

  const [records, setRecords] = useState<HealthRecord[]>([])
  const [pets, setPets] = useState<Pet[]>([])
  const [owners, setOwners] = useState<Owner[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<HealthRecord | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [toast, setToast] = useState('')
  const selection = useSelection()

  const load = useCallback(async () => {
    setLoading(true)
    const [r, p, o] = await Promise.all([listRecords(), listPets(), listOwners()])
    setRecords(r)
    setPets(p)
    setOwners(o)
    setLoading(false)
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 마운트 시 목록 조회
    load()
  }, [load])

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    setSearchParams(next, { replace: true })
  }

  const petMap = useMemo(() => new Map(pets.map((p) => [p.id, p])), [pets])
  const ownerName = useMemo(() => new Map(owners.map((o) => [o.id, o.name])), [owners])
  const pendingCount = useMemo(() => pendingVaccinations(records).length, [records])

  const rows = useMemo(() => {
    if (dueOnly) return pendingVaccinations(records)
    return type === 'all' ? records : records.filter((r) => r.type === type)
  }, [records, type, dueOnly])

  const columns: GridColDef<HealthRecord>[] = [
    { field: 'date', headerName: '날짜', width: 115 },
    {
      field: 'type',
      headerName: '구분',
      width: 100,
      valueFormatter: (v: RecordType) => RECORD_TYPE_LABEL[v],
      renderCell: ({ row }) => <RecordTypeChip type={row.type} />,
    },
    {
      field: 'pet',
      headerName: '반려동물',
      width: 110,
      valueGetter: (_v, row) => petMap.get(row.petId)?.name ?? '-',
      renderCell: ({ row, value }) => (
        <Link component={RouterLink} to={`/pets/${row.petId}`} onClick={(e) => e.stopPropagation()} underline="hover">
          {value}
        </Link>
      ),
    },
    {
      field: 'owner',
      headerName: '보호자',
      width: 100,
      valueGetter: (_v, row) => ownerName.get(petMap.get(row.petId)?.ownerId ?? '') ?? '-',
    },
    { field: 'title', headerName: '내용', flex: 1, minWidth: 160 },
    { field: 'hospital', headerName: '병원', flex: 1, minWidth: 130 },
    { field: 'cost', headerName: '비용', width: 110, type: 'number', valueFormatter: (v: number) => formatWon(v) },
    {
      field: 'nextDueDate',
      headerName: '다음 접종',
      width: 190,
      renderCell: ({ value }) => (value ? <DueChip date={value} /> : '-'),
    },
  ]

  const openDialog = (record: HealthRecord | null) => {
    setEditing(record)
    setDialogOpen(true)
  }

  const onDelete = async () => {
    setConfirmOpen(false)
    await deleteRecords(selection.ids)
    setToast(`${selection.ids.length}건 삭제했습니다.`)
    selection.clear()
    load()
  }

  return (
    <>
      <PageHeader
        title="진료·접종 기록"
        subtitle={`총 ${records.length}건`}
        actions={
          <>
            <Button color="error" startIcon={<DeleteIcon />} disabled={!selection.ids.length} onClick={() => setConfirmOpen(true)}>
              선택 삭제
            </Button>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => openDialog(null)}>
              기록 추가
            </Button>
          </>
        }
      />
      {!loading && pendingCount > 0 && !dueOnly && (
        <Alert
          severity="warning"
          sx={{ mb: 2 }}
          action={
            <Button color="inherit" size="small" onClick={() => setParam('due', '1')}>
              보기
            </Button>
          }
        >
          접종일이 지났거나 {DUE_SOON_DAYS}일 이내인 접종이 {pendingCount}건 있습니다.
        </Alert>
      )}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <TextField
          select
          size="small"
          label="구분"
          value={dueOnly ? 'vaccination' : type}
          disabled={dueOnly}
          onChange={(e) => setParam('type', e.target.value === 'all' ? null : e.target.value)}
          sx={{ minWidth: 140 }}
        >
          <MenuItem value="all">전체</MenuItem>
          {(Object.keys(RECORD_TYPE_LABEL) as RecordType[]).map((t) => (
            <MenuItem key={t} value={t}>
              {RECORD_TYPE_LABEL[t]}
            </MenuItem>
          ))}
        </TextField>
        <FormControlLabel
          control={<Switch checked={dueOnly} onChange={(e) => setParam('due', e.target.checked ? '1' : null)} />}
          label={`접종 예정·지연만 (${DUE_SOON_DAYS}일 이내)`}
        />
      </Box>
      <Paper sx={{ height: 600 }}>
        <DataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          showToolbar
          checkboxSelection
          disableRowSelectionOnClick
          disableRowSelectionExcludeModel
          rowSelectionModel={selection.model}
          onRowSelectionModelChange={selection.setModel}
          onRowClick={({ row }) => openDialog(row)}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          pageSizeOptions={[10, 25, 50]}
          sx={{ border: 0, '& .MuiDataGrid-row': { cursor: 'pointer' } }}
        />
      </Paper>
      <RecordDialog open={dialogOpen} record={editing} pets={pets} onClose={() => setDialogOpen(false)} onSaved={load} />
      <ConfirmDialog
        open={confirmOpen}
        title="기록 삭제"
        message={`선택한 ${selection.ids.length}건을 삭제할까요? 되돌릴 수 없습니다.`}
        onConfirm={onDelete}
        onClose={() => setConfirmOpen(false)}
      />
      <Snackbar open={!!toast} autoHideDuration={2500} onClose={() => setToast('')}>
        <Alert severity="success" onClose={() => setToast('')}>
          {toast}
        </Alert>
      </Snackbar>
    </>
  )
}
