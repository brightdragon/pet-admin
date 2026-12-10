import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import { Alert, Box, Button, Chip, MenuItem, Paper, Snackbar, TextField, Typography } from '@mui/material'
import { DataGrid, type GridColDef } from '@mui/x-data-grid'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  deleteFestivals,
  type Festival,
  FESTIVAL_STATUS_LABEL,
  type FestivalStatus,
  festivalStatus,
  listFestivals,
  updateFestival,
} from '@/entities/festival'
import { ConfirmDialog, PageHeader, VisibilityToggle } from '@/shared/ui'
import { FestivalDialog } from '@/features/festival-edit'
import { useSelection } from '@/shared/lib'

const STATUS_COLOR: Record<FestivalStatus, 'info' | 'success' | 'default'> = { upcoming: 'info', ongoing: 'success', ended: 'default' }

export function FestivalListPage() {
  const [festivals, setFestivals] = useState<Festival[]>([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState<FestivalStatus | 'all'>('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Festival | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null)
  const selection = useSelection()

  const load = useCallback(async () => {
    setLoading(true)
    setFestivals(await listFestivals())
    setLoading(false)
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 마운트 시 목록 조회
    load()
  }, [load])

  const rows = useMemo(() => (status === 'all' ? festivals : festivals.filter((f) => festivalStatus(f) === status)), [festivals, status])
  const exposed = festivals.filter((f) => f.visible && festivalStatus(f) !== 'ended').length

  const toggleVisible = async (f: Festival, visible: boolean) => {
    setFestivals((prev) => prev.map((x) => (x.id === f.id ? { ...x, visible } : x)))
    try {
      await updateFestival(f.id, { visible })
      setToast({ type: 'success', msg: `'${f.title}' ${visible ? '노출(ON)' : '미노출(OFF)'}로 변경했습니다.` })
    } catch (err) {
      setFestivals((prev) => prev.map((x) => (x.id === f.id ? { ...x, visible: !visible } : x)))
      setToast({ type: 'error', msg: (err as Error).message })
    }
  }

  const columns: GridColDef<Festival>[] = [
    {
      field: 'visible',
      headerName: '노출',
      width: 100,
      type: 'boolean',
      renderCell: ({ row }) => <VisibilityToggle checked={row.visible} onChange={(v) => toggleVisible(row, v)} />,
    },
    {
      field: 'status',
      headerName: '상태',
      width: 90,
      valueGetter: (_v, row) => FESTIVAL_STATUS_LABEL[festivalStatus(row)],
      renderCell: ({ row }) => {
        const s = festivalStatus(row)
        return <Chip size="small" label={FESTIVAL_STATUS_LABEL[s]} color={STATUS_COLOR[s]} variant={s === 'ongoing' ? 'filled' : 'outlined'} />
      },
    },
    { field: 'title', headerName: '축제명', flex: 1.4, minWidth: 200 },
    { field: 'period', headerName: '기간', width: 200, valueGetter: (_v, row) => `${row.startDate} ~ ${row.endDate}` },
    { field: 'venue', headerName: '장소', flex: 1, minWidth: 160 },
    { field: 'fee', headerName: '입장료', width: 130 },
    {
      field: 'coords',
      headerName: '좌표',
      width: 80,
      valueGetter: (_v, row) => (row.lat !== null && row.lng !== null ? '있음' : '없음'),
      renderCell: ({ value }) => (
        <Typography variant="body2" color={value === '있음' ? 'text.primary' : 'warning.main'}>
          {value}
        </Typography>
      ),
    },
  ]

  const openDialog = (f: Festival | null) => {
    setEditing(f)
    setDialogOpen(true)
  }

  const onDelete = async () => {
    setConfirmOpen(false)
    await deleteFestivals(selection.ids)
    setToast({ type: 'success', msg: `${selection.ids.length}건 삭제했습니다.` })
    selection.clear()
    load()
  }

  return (
    <>
      <PageHeader
        title="축제 관리"
        subtitle={`축제 정보 노출 영역을 관리합니다. 현재 ${exposed}건 노출 중 (노출 ON이면서 종료되지 않은 축제)`}
        actions={
          <>
            <Button color="error" startIcon={<DeleteIcon />} disabled={!selection.ids.length} onClick={() => setConfirmOpen(true)}>
              선택 삭제
            </Button>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => openDialog(null)}>
              축제 등록
            </Button>
          </>
        }
      />
      <Alert severity="info" sx={{ mb: 2 }}>
        종료일이 지난 축제는 노출이 ON이어도 사용자 화면에 자동으로 표시되지 않습니다.
      </Alert>
      <Box sx={{ mb: 2 }}>
        <TextField select size="small" label="상태" value={status} onChange={(e) => setStatus(e.target.value as FestivalStatus | 'all')} sx={{ minWidth: 140 }}>
          <MenuItem value="all">전체</MenuItem>
          {(Object.keys(FESTIVAL_STATUS_LABEL) as FestivalStatus[]).map((s) => (
            <MenuItem key={s} value={s}>
              {FESTIVAL_STATUS_LABEL[s]}
            </MenuItem>
          ))}
        </TextField>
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
      <FestivalDialog open={dialogOpen} festival={editing} onClose={() => setDialogOpen(false)} onSaved={load} />
      <ConfirmDialog
        open={confirmOpen}
        title="축제 삭제"
        message={`선택한 ${selection.ids.length}건을 삭제할까요? 되돌릴 수 없습니다.`}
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
