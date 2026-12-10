import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import { Alert, Button, Chip, MenuItem, Paper, Snackbar, TextField } from '@mui/material'
import { DataGrid, type GridColDef } from '@mui/x-data-grid'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useMatch, useNavigate, useParams } from 'react-router'
import { listOwners, type Owner } from '@/entities/owner'
import { ageFrom, deletePets, GENDER_LABEL, listPets, type Pet, type Species, SPECIES_LABEL } from '@/entities/pet'
import { PetDialog } from '@/features/pet-edit'
import { ConfirmDialog, PageHeader } from '@/shared/ui'
import { useSelection } from '@/shared/lib'
import { PetRecordsSection } from '@/widgets/pet-records'

export function PetListPage() {
  const navigate = useNavigate()
  const [pets, setPets] = useState<Pet[]>([])
  const [owners, setOwners] = useState<Owner[]>([])
  const [loading, setLoading] = useState(true)
  const [species, setSpecies] = useState<Species | 'all'>('all')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [toast, setToast] = useState('')
  const selection = useSelection()
  // 주소가 /pets/new이면 등록 팝업, /pets/:id이면 수정 팝업을 엽니다.
  // 뒤로가기로도 닫히고, 주소를 공유하면 팝업이 열린 채로 보입니다.
  const createOpen = !!useMatch('/pets/new')
  const { id: editId } = useParams()

  const load = useCallback(async () => {
    setLoading(true)
    const [p, o] = await Promise.all([listPets(), listOwners()])
    setPets(p)
    setOwners(o)
    setLoading(false)
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 마운트 시 목록 조회
    load()
  }, [load])

  const ownerName = useMemo(() => new Map(owners.map((o) => [o.id, o.name])), [owners])
  const rows = useMemo(() => (species === 'all' ? pets : pets.filter((p) => p.species === species)), [pets, species])

  const columns: GridColDef<Pet>[] = [
    { field: 'name', headerName: '이름', flex: 1, minWidth: 100 },
    {
      field: 'species',
      headerName: '종',
      width: 100,
      valueFormatter: (v: Species) => SPECIES_LABEL[v],
    },
    { field: 'breed', headerName: '품종', flex: 1, minWidth: 120 },
    { field: 'gender', headerName: '성별', width: 80, valueFormatter: (v: Pet['gender']) => GENDER_LABEL[v] },
    { field: 'age', headerName: '나이', width: 80, type: 'number', valueGetter: (_v, row) => ageFrom(row.birthDate), valueFormatter: (v: number) => `${v}살` },
    { field: 'weight', headerName: '체중', width: 90, type: 'number', valueFormatter: (v: number) => `${v}kg` },
    {
      field: 'neutered',
      headerName: '중성화',
      width: 90,
      renderCell: ({ value }) => <Chip size="small" label={value ? '완료' : '미완료'} color={value ? 'success' : 'default'} variant="outlined" />,
    },
    { field: 'owner', headerName: '보호자', flex: 1, minWidth: 100, valueGetter: (_v, row) => ownerName.get(row.ownerId) ?? '-' },
    { field: 'createdAt', headerName: '등록일', width: 120 },
  ]

  const onDelete = async () => {
    setConfirmOpen(false)
    await deletePets(selection.ids)
    setToast(`${selection.ids.length}건 삭제했습니다.`)
    selection.clear()
    load()
  }

  return (
    <>
      <PageHeader
        title="반려동물"
        subtitle={`총 ${pets.length}마리`}
        actions={
          <>
            <Button color="error" startIcon={<DeleteIcon />} disabled={!selection.ids.length} onClick={() => setConfirmOpen(true)}>
              선택 삭제
            </Button>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/pets/new')}>
              반려동물 등록
            </Button>
          </>
        }
      />
      <TextField select size="small" label="종" value={species} onChange={(e) => setSpecies(e.target.value as Species | 'all')} sx={{ mb: 2, minWidth: 140 }}>
        <MenuItem value="all">전체</MenuItem>
        {(Object.keys(SPECIES_LABEL) as Species[]).map((s) => (
          <MenuItem key={s} value={s}>
            {SPECIES_LABEL[s]}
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
          onRowClick={({ id }) => navigate(`/pets/${id}`)}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } }, sorting: { sortModel: [{ field: 'createdAt', sort: 'desc' }] } }}
          pageSizeOptions={[10, 25, 50]}
          sx={{ border: 0, '& .MuiDataGrid-row': { cursor: 'pointer' } }}
        />
      </Paper>
      <PetDialog
        open={createOpen || !!editId}
        petId={editId}
        onClose={() => navigate('/pets')}
        onSaved={(pet, mode) => {
          setToast(`'${pet.name}'을(를) ${mode === 'create' ? '등록' : '저장'}했습니다.`)
          load()
        }}
        onDeleted={(pet) => {
          setToast(`'${pet.name}'을(를) 삭제했습니다.`)
          load()
        }}
      >
        {editId && <PetRecordsSection petId={editId} />}
      </PetDialog>
      <ConfirmDialog
        open={confirmOpen}
        title="반려동물 삭제"
        message={`선택한 ${selection.ids.length}건을 삭제할까요? 진료·접종 기록도 함께 삭제되며 되돌릴 수 없습니다.`}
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
