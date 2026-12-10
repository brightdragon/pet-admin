import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import { Alert, Button, Chip, MenuItem, Paper, Snackbar, TextField } from '@mui/material'
import { DataGrid, type GridColDef } from '@mui/x-data-grid'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useMatch, useNavigate, useParams } from 'react-router'
import { deleteOwners, listOwners, type Owner, OWNER_STATUS_LABEL, type OwnerStatus } from '@/entities/owner'
import { listPets, type Pet } from '@/entities/pet'
import { OwnerDialog } from '@/features/owner-edit'
import { ConfirmDialog, PageHeader } from '@/shared/ui'
import { useSelection } from '@/shared/lib'

export function OwnerListPage() {
  const navigate = useNavigate()
  const [owners, setOwners] = useState<Owner[]>([])
  const [pets, setPets] = useState<Pet[]>([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState<OwnerStatus | 'all'>('all')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null)
  const selection = useSelection()
  // 주소가 /owners/new이면 등록 팝업, /owners/:id이면 수정 팝업을 엽니다. 뒤로가기로도 닫힙니다.
  const createOpen = !!useMatch('/owners/new')
  const { id: editId } = useParams()

  const load = useCallback(async () => {
    setLoading(true)
    const [o, p] = await Promise.all([listOwners(), listPets()])
    setOwners(o)
    setPets(p)
    setLoading(false)
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 마운트 시 목록 조회
    load()
  }, [load])

  const petCount = useMemo(() => {
    const m = new Map<string, number>()
    pets.forEach((p) => m.set(p.ownerId, (m.get(p.ownerId) ?? 0) + 1))
    return m
  }, [pets])
  const rows = useMemo(() => (status === 'all' ? owners : owners.filter((o) => o.status === status)), [owners, status])

  const columns: GridColDef<Owner>[] = [
    { field: 'name', headerName: '이름', flex: 1, minWidth: 100 },
    { field: 'email', headerName: '이메일', flex: 1.5, minWidth: 180 },
    { field: 'phone', headerName: '연락처', width: 140 },
    { field: 'address', headerName: '주소', flex: 1.5, minWidth: 160 },
    { field: 'pets', headerName: '반려동물', width: 100, type: 'number', valueGetter: (_v, row) => petCount.get(row.id) ?? 0, valueFormatter: (v: number) => `${v}마리` },
    {
      field: 'status',
      headerName: '상태',
      width: 90,
      renderCell: ({ value }) => (
        <Chip size="small" label={OWNER_STATUS_LABEL[value as OwnerStatus]} color={value === 'active' ? 'success' : 'default'} variant="outlined" />
      ),
    },
    { field: 'createdAt', headerName: '가입일', width: 120 },
  ]

  const onDelete = async () => {
    setConfirmOpen(false)
    try {
      await deleteOwners(selection.ids)
      setToast({ type: 'success', msg: `${selection.ids.length}건 삭제했습니다.` })
      selection.clear()
      load()
    } catch (err) {
      setToast({ type: 'error', msg: (err as Error).message })
    }
  }

  return (
    <>
      <PageHeader
        title="회원/보호자"
        subtitle={`총 ${owners.length}명`}
        actions={
          <>
            <Button color="error" startIcon={<DeleteIcon />} disabled={!selection.ids.length} onClick={() => setConfirmOpen(true)}>
              선택 삭제
            </Button>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/owners/new')}>
              회원 등록
            </Button>
          </>
        }
      />
      <TextField select size="small" label="상태" value={status} onChange={(e) => setStatus(e.target.value as OwnerStatus | 'all')} sx={{ mb: 2, minWidth: 140 }}>
        <MenuItem value="all">전체</MenuItem>
        {(Object.keys(OWNER_STATUS_LABEL) as OwnerStatus[]).map((s) => (
          <MenuItem key={s} value={s}>
            {OWNER_STATUS_LABEL[s]}
          </MenuItem>
        ))}
      </TextField>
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
          onRowClick={({ id }) => navigate(`/owners/${id}`)}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } }, sorting: { sortModel: [{ field: 'createdAt', sort: 'desc' }] } }}
          pageSizeOptions={[10, 25, 50]}
          sx={{ border: 0, '& .MuiDataGrid-row': { cursor: 'pointer' } }}
        />
      </Paper>
      <OwnerDialog
        open={createOpen || !!editId}
        ownerId={editId}
        onClose={() => navigate('/owners')}
        onSaved={(owner, mode) => {
          setToast({ type: 'success', msg: `'${owner.name}' 회원을 ${mode === 'create' ? '등록' : '저장'}했습니다.` })
          load()
        }}
        onDeleted={(owner) => {
          setToast({ type: 'success', msg: `'${owner.name}' 회원을 삭제했습니다.` })
          load()
        }}
        onPetClick={(petId) => navigate(`/pets/${petId}`)}
      />
      <ConfirmDialog
        open={confirmOpen}
        title="회원 삭제"
        message={`선택한 ${selection.ids.length}명을 삭제할까요? 반려동물이 등록된 회원은 삭제되지 않습니다.`}
        onConfirm={onDelete}
        onClose={() => setConfirmOpen(false)}
      />
      <Snackbar open={!!toast} autoHideDuration={3500} onClose={() => setToast(null)}>
        <Alert severity={toast?.type ?? 'success'} onClose={() => setToast(null)}>
          {toast?.msg}
        </Alert>
      </Snackbar>
    </>
  )
}
