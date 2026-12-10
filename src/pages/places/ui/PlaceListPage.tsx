import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import MapIcon from '@mui/icons-material/Map'
import {
  Alert,
  Box,
  Button,
  Chip,
  FormControlLabel,
  IconButton,
  MenuItem,
  Paper,
  Snackbar,
  Switch,
  TextField,
  Tooltip,
} from '@mui/material'
import { DataGrid, type GridColDef } from '@mui/x-data-grid'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { deletePlaces, listPlaces, type Place, PLACE_KIND_LABEL, type PlaceKind, updatePlace } from '@/entities/place'
import { ConfirmDialog, PageHeader, VisibilityToggle } from '@/shared/ui'
import { PlaceDialog } from '@/features/place-edit'
import { kakaoMapPinUrl, useSelection } from '@/shared/lib'

/** 시/도 추출 (주소 첫 단어) */
const regionOf = (address: string) => address.trim().split(/\s+/)[0] ?? ''

/** 병원 관리, 약국 관리 공용 화면. 라우트에서 kind별로 key를 달리 줘서, 메뉴를 오가면 상태가 새로 시작됩니다. */
export function PlaceListPage({ kind }: { kind: PlaceKind }) {
  const label = PLACE_KIND_LABEL[kind]
  const [places, setPlaces] = useState<Place[]>([])
  const [loading, setLoading] = useState(true)
  const [region, setRegion] = useState('all')
  const [only24h, setOnly24h] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Place | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null)
  const selection = useSelection()

  const load = useCallback(async () => {
    setLoading(true)
    setPlaces(await listPlaces(kind))
    setLoading(false)
  }, [kind])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 마운트 시 목록 조회
    load()
  }, [load])

  const regions = useMemo(() => [...new Set(places.map((p) => regionOf(p.address)))].sort(), [places])
  const rows = useMemo(
    () => places.filter((p) => (region === 'all' || regionOf(p.address) === region) && (!only24h || p.is24h)),
    [places, region, only24h],
  )

  const toggleVisible = async (p: Place, visible: boolean) => {
    setPlaces((prev) => prev.map((x) => (x.id === p.id ? { ...x, visible } : x)))
    try {
      await updatePlace(p.id, { visible })
      setToast({ type: 'success', msg: `'${p.name}' ${visible ? '노출(ON)' : '미노출(OFF)'}로 변경했습니다.` })
    } catch (err) {
      setPlaces((prev) => prev.map((x) => (x.id === p.id ? { ...x, visible: !visible } : x)))
      setToast({ type: 'error', msg: (err as Error).message })
    }
  }

  const columns: GridColDef<Place>[] = [
    {
      field: 'visible',
      headerName: '노출',
      width: 100,
      type: 'boolean',
      renderCell: ({ row }) => <VisibilityToggle checked={row.visible} onChange={(v) => toggleVisible(row, v)} />,
    },
    { field: 'name', headerName: '이름', flex: 1, minWidth: 150 },
    { field: 'phone', headerName: '전화번호', width: 130 },
    { field: 'address', headerName: '주소', flex: 1.5, minWidth: 220, valueGetter: (_v, row) => [row.address, row.addressDetail].filter(Boolean).join(' ') },
    { field: 'hours', headerName: '운영시간', flex: 1, minWidth: 180, valueGetter: (_v, row) => (row.is24h ? '24시간' : row.hours) },
    {
      field: 'tags',
      headerName: '특징',
      flex: 1,
      minWidth: 160,
      sortable: false,
      valueGetter: (_v, row) => row.tags.join(', '),
      renderCell: ({ row }) => (
        <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center', height: '100%', overflow: 'hidden' }}>
          {row.tags.map((t) => (
            <Chip key={t} size="small" label={t} color={t === '24시' ? 'error' : 'default'} variant="outlined" />
          ))}
        </Box>
      ),
    },
    {
      field: 'map',
      headerName: '지도',
      width: 70,
      sortable: false,
      filterable: false,
      renderCell: ({ row }) => (
        <Tooltip title="카카오맵에서 위치 확인">
          <IconButton size="small" href={kakaoMapPinUrl(row.name, row.lat, row.lng)} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
            <MapIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      ),
    },
  ]

  const openDialog = (p: Place | null) => {
    setEditing(p)
    setDialogOpen(true)
  }

  const onDelete = async () => {
    setConfirmOpen(false)
    await deletePlaces(selection.ids)
    setToast({ type: 'success', msg: `${selection.ids.length}건 삭제했습니다.` })
    selection.clear()
    load()
  }

  return (
    <>
      <PageHeader
        title={`${kind === 'hospital' ? '병원' : '약국'} 관리`}
        subtitle={`사용자에게 위치를 제공할 ${label}을 관리합니다. 총 ${places.length}곳 · 노출 ${places.filter((p) => p.visible).length}곳`}
        actions={
          <>
            <Button color="error" startIcon={<DeleteIcon />} disabled={!selection.ids.length} onClick={() => setConfirmOpen(true)}>
              선택 삭제
            </Button>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => openDialog(null)}>
              {label} 등록
            </Button>
          </>
        }
      />
      <Box sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center', flexWrap: 'wrap' }}>
        <TextField select size="small" label="지역" value={region} onChange={(e) => setRegion(e.target.value)} sx={{ minWidth: 140 }}>
          <MenuItem value="all">전체</MenuItem>
          {regions.map((r) => (
            <MenuItem key={r} value={r}>
              {r}
            </MenuItem>
          ))}
        </TextField>
        <FormControlLabel control={<Switch checked={only24h} onChange={(e) => setOnly24h(e.target.checked)} />} label="24시간만" />
      </Box>
      <Paper sx={{ height: 560 }}>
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
      <PlaceDialog open={dialogOpen} kind={kind} place={editing} onClose={() => setDialogOpen(false)} onSaved={load} />
      <ConfirmDialog
        open={confirmOpen}
        title={`${label} 삭제`}
        message={`선택한 ${selection.ids.length}곳을 삭제할까요? 되돌릴 수 없습니다.`}
        onConfirm={onDelete}
        onClose={() => setConfirmOpen(false)}
      />
      <Snackbar open={!!toast} autoHideDuration={2500} onClose={() => setToast(null)}>
        <Alert severity={toast?.type ?? 'success'} onClose={() => setToast(null)}>
          {toast?.msg}
        </Alert>
      </Snackbar>
    </>
  )
}
