import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import SwapVertIcon from '@mui/icons-material/SwapVert'
import { Alert, Box, Button, Link, MenuItem, Paper, Snackbar, Switch, TextField, Typography } from '@mui/material'
import { DataGrid, type GridColDef } from '@mui/x-data-grid'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  deleteEventLinks,
  type EventLink,
  type LinkPlatform,
  listEventLinks,
  PLATFORM_LABEL,
  PlatformChip,
  PlatformIcon,
  setEventLinkVisible,
} from '@/entities/event-link'
import { ConfirmDialog, PageHeader } from '@/shared/ui'
import { EventLinkDialog } from '@/features/event-link-edit'
import { EventLinkOrderDialog } from '@/features/event-link-reorder'
import { useSelection } from '@/shared/lib'

type VisibleFilter = 'all' | 'on' | 'off'

export function EventLinkListPage() {
  const [links, setLinks] = useState<EventLink[]>([])
  const [loading, setLoading] = useState(true)
  const [platform, setPlatform] = useState<LinkPlatform | 'all'>('all')
  const [visibleFilter, setVisibleFilter] = useState<VisibleFilter>('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<EventLink | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [orderOpen, setOrderOpen] = useState(false)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null)
  const selection = useSelection()

  const load = useCallback(async () => {
    setLoading(true)
    setLinks(await listEventLinks())
    setLoading(false)
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 마운트 시 목록 조회
    load()
  }, [load])

  const rows = useMemo(
    () =>
      links.filter(
        (l) =>
          (platform === 'all' || l.platform === platform) &&
          (visibleFilter === 'all' || (visibleFilter === 'on' ? l.visible : !l.visible)),
      ),
    [links, platform, visibleFilter],
  )
  const visibleLinks = links.filter((l) => l.visible)
  // 노출 순위: ON 링크 중 몇 번째로 노출되는지 (links는 노출 순서대로 정렬되어 있음)
  const rank = useMemo(() => new Map(links.filter((l) => l.visible).map((l, i) => [l.id, i + 1])), [links])

  /** 스위치는 화면에 먼저 반영하고, 실패하면 되돌립니다. */
  const toggleVisible = async (link: EventLink, visible: boolean) => {
    setLinks((prev) => prev.map((l) => (l.id === link.id ? { ...l, visible } : l)))
    try {
      await setEventLinkVisible(link.id, visible)
      setToast({ type: 'success', msg: `'${link.title}' ${visible ? '노출(ON)' : '미노출(OFF)'}로 변경했습니다.` })
    } catch (err) {
      setLinks((prev) => prev.map((l) => (l.id === link.id ? { ...l, visible: !visible } : l)))
      setToast({ type: 'error', msg: (err as Error).message })
    }
  }

  const columns: GridColDef<EventLink>[] = [
    {
      field: 'rank',
      headerName: '노출 순서',
      width: 95,
      type: 'number',
      align: 'center',
      headerAlign: 'center',
      valueGetter: (_v, row) => rank.get(row.id) ?? null,
      renderCell: ({ value }) =>
        value ? (
          <Typography sx={{ fontWeight: 700, color: 'primary.main' }}>{value}</Typography>
        ) : (
          <Typography variant="body2" color="text.disabled">
            -
          </Typography>
        ),
    },
    {
      field: 'visible',
      headerName: '노출',
      width: 110,
      type: 'boolean',
      renderCell: ({ row }) => (
        <Box sx={{ display: 'flex', alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
          <Switch size="small" checked={row.visible} onChange={(e) => toggleVisible(row, e.target.checked)} />
          <Typography variant="caption" sx={{ fontWeight: 700, color: row.visible ? 'success.main' : 'text.disabled' }}>
            {row.visible ? 'ON' : 'OFF'}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'platform',
      headerName: '플랫폼',
      width: 150,
      valueFormatter: (v: LinkPlatform) => PLATFORM_LABEL[v],
      renderCell: ({ row }) => <PlatformChip platform={row.platform} />,
    },
    { field: 'title', headerName: '제목', flex: 1, minWidth: 200 },
    {
      field: 'url',
      headerName: '주소',
      flex: 1.2,
      minWidth: 220,
      renderCell: ({ value }) => (
        <Link
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          underline="hover"
          onClick={(e) => e.stopPropagation()}
          sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, overflow: 'hidden', textOverflow: 'ellipsis' }}
        >
          {value}
          <OpenInNewIcon sx={{ fontSize: 14 }} />
        </Link>
      ),
    },
    { field: 'updatedAt', headerName: '수정일', width: 115 },
  ]

  const openDialog = (link: EventLink | null) => {
    setEditing(link)
    setDialogOpen(true)
  }

  const onDelete = async () => {
    setConfirmOpen(false)
    await deleteEventLinks(selection.ids)
    setToast({ type: 'success', msg: `${selection.ids.length}건 삭제했습니다.` })
    selection.clear()
    load()
  }

  return (
    <>
      <PageHeader
        title="이벤트 컨텐츠"
        subtitle="이벤트 영역에 노출할 네이버 블로그·인스타그램·유튜브 링크를 관리합니다. ON인 링크만 노출됩니다."
        actions={
          <>
            <Button color="error" startIcon={<DeleteIcon />} disabled={!selection.ids.length} onClick={() => setConfirmOpen(true)}>
              선택 삭제
            </Button>
            <Button variant="outlined" startIcon={<SwapVertIcon />} disabled={!visibleLinks.length} onClick={() => setOrderOpen(true)}>
              노출 순서 편집
            </Button>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => openDialog(null)}>
              링크 추가
            </Button>
          </>
        }
      />

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, mb: 3 }}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="body2" color="text.secondary">
            노출 중
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            {visibleLinks.length}
            <Typography component="span" color="text.secondary">
              {' '}
              / {links.length}
            </Typography>
          </Typography>
        </Paper>
        {(Object.keys(PLATFORM_LABEL) as LinkPlatform[]).map((p) => (
          <Paper key={p} sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <PlatformIcon platform={p} />
              <Typography variant="body2" color="text.secondary">
                {PLATFORM_LABEL[p]}
              </Typography>
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {visibleLinks.filter((l) => l.platform === p).length}
              <Typography component="span" color="text.secondary">
                {' '}
                / {links.filter((l) => l.platform === p).length}
              </Typography>
            </Typography>
          </Paper>
        ))}
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <TextField select size="small" label="플랫폼" value={platform} onChange={(e) => setPlatform(e.target.value as LinkPlatform | 'all')} sx={{ minWidth: 160 }}>
          <MenuItem value="all">전체</MenuItem>
          {(Object.keys(PLATFORM_LABEL) as LinkPlatform[]).map((p) => (
            <MenuItem key={p} value={p}>
              {PLATFORM_LABEL[p]}
            </MenuItem>
          ))}
        </TextField>
        <TextField select size="small" label="노출 상태" value={visibleFilter} onChange={(e) => setVisibleFilter(e.target.value as VisibleFilter)} sx={{ minWidth: 140 }}>
          <MenuItem value="all">전체</MenuItem>
          <MenuItem value="on">노출 (ON)</MenuItem>
          <MenuItem value="off">미노출 (OFF)</MenuItem>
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

      <EventLinkOrderDialog
        open={orderOpen}
        links={links}
        onClose={() => setOrderOpen(false)}
        onSaved={() => {
          setToast({ type: 'success', msg: '노출 순서를 저장했습니다.' })
          load()
        }}
      />
      <EventLinkDialog open={dialogOpen} link={editing} onClose={() => setDialogOpen(false)} onSaved={load} />
      <ConfirmDialog
        open={confirmOpen}
        title="링크 삭제"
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
