import CreateIcon from '@mui/icons-material/Create'
import DeleteIcon from '@mui/icons-material/Delete'
import PushPinIcon from '@mui/icons-material/PushPin'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import { Alert, Badge, Box, Button, MenuItem, Paper, Snackbar, Tab, Tabs, TextField, Typography } from '@mui/material'
import { DataGrid, type GridColDef } from '@mui/x-data-grid'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useMatch, useNavigate, useSearchParams } from 'react-router'
import {
  BOARD_LABEL,
  type BoardType,
  CONTENT_STATUS_LABEL,
  type ContentStatus,
  ContentStatusChip,
  deletePosts,
  listPosts,
  type PostWithCount,
  ReportChip,
  setPostStatus,
} from '@/entities/post'
import { PostCreateDialog } from '@/features/post-write'
import { ConfirmDialog, PageHeader } from '@/shared/ui'
import { useSelection } from '@/shared/lib'

export function PostListPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = searchParams.get('tab') === 'reported' ? 'reported' : 'all'
  const [posts, setPosts] = useState<PostWithCount[]>([])
  const [loading, setLoading] = useState(true)
  const [board, setBoard] = useState<BoardType | 'all'>('all')
  const [status, setStatus] = useState<ContentStatus | 'all'>('all')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [toast, setToast] = useState('')
  const selection = useSelection()
  // 주소가 /community/new이면 글쓰기 팝업을 엽니다. 열고 닫을 때 보고 있던 탭(?tab=...)은 유지합니다.
  const { search } = useLocation()
  const createOpen = !!useMatch('/community/new')

  const load = useCallback(async () => {
    setLoading(true)
    setPosts(await listPosts())
    setLoading(false)
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 마운트 시 목록 조회
    load()
  }, [load])

  const reportedCount = posts.filter((p) => p.reports.length).length
  const rows = useMemo(
    () =>
      posts.filter(
        (p) =>
          (tab === 'all' || p.reports.length > 0) &&
          (board === 'all' || p.board === board) &&
          (status === 'all' || p.status === status),
      ),
    [posts, tab, board, status],
  )

  const columns: GridColDef<PostWithCount>[] = [
    { field: 'board', headerName: '게시판', width: 120, valueFormatter: (v: BoardType) => BOARD_LABEL[v] },
    {
      field: 'title',
      headerName: '제목',
      flex: 1,
      minWidth: 240,
      renderCell: ({ row }) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, height: '100%', overflow: 'hidden' }}>
          {row.pinned && <PushPinIcon fontSize="small" color="primary" titleAccess="상단 고정" />}
          <Typography variant="body2" noWrap sx={{ color: row.status === 'hidden' ? 'text.disabled' : undefined, fontWeight: row.pinned ? 700 : undefined }}>
            {row.title}
          </Typography>
          {row.commentCount > 0 && (
            <Typography variant="body2" color="primary" sx={{ flexShrink: 0 }}>
              [{row.commentCount}]
            </Typography>
          )}
        </Box>
      ),
    },
    { field: 'authorName', headerName: '작성자', width: 100 },
    { field: 'views', headerName: '조회', width: 75, type: 'number' },
    { field: 'likes', headerName: '좋아요', width: 80, type: 'number' },
    {
      field: 'reports',
      headerName: '신고',
      width: 100,
      valueGetter: (_v, row) => row.reports.length,
      renderCell: ({ row }) => <ReportChip reports={row.reports} />,
    },
    {
      field: 'status',
      headerName: '상태',
      width: 80,
      valueFormatter: (v: ContentStatus) => CONTENT_STATUS_LABEL[v],
      renderCell: ({ row }) => <ContentStatusChip status={row.status} />,
    },
    { field: 'createdAt', headerName: '작성일', width: 110 },
  ]

  const bulkStatus = async (s: ContentStatus) => {
    await setPostStatus(selection.ids, s)
    setToast(`${selection.ids.length}건을 ${CONTENT_STATUS_LABEL[s]} 처리했습니다.`)
    selection.clear()
    load()
  }

  const onDelete = async () => {
    setConfirmOpen(false)
    await deletePosts(selection.ids)
    setToast(`${selection.ids.length}건 삭제했습니다.`)
    selection.clear()
    load()
  }

  return (
    <>
      <PageHeader
        title="커뮤니티"
        subtitle="게시글을 숨김·삭제하거나 신고된 글을 처리합니다. 공지는 관리자 글쓰기로 등록하세요."
        actions={
          <Button variant="contained" startIcon={<CreateIcon />} onClick={() => navigate(`/community/new${search}`)}>
            관리자 글쓰기
          </Button>
        }
      />
      <Tabs
        value={tab}
        onChange={(_e, v) => {
          selection.clear()
          setSearchParams(v === 'reported' ? { tab: 'reported' } : {}, { replace: true })
        }}
        sx={{ mb: 2 }}
      >
        <Tab value="all" label={`전체 (${posts.length})`} />
        <Tab
          value="reported"
          label={
            <Badge color="error" badgeContent={reportedCount} sx={{ pr: 1.5 }}>
              신고 접수
            </Badge>
          }
        />
      </Tabs>
      <Box sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center', flexWrap: 'wrap' }}>
        <TextField select size="small" label="게시판" value={board} onChange={(e) => setBoard(e.target.value as BoardType | 'all')} sx={{ minWidth: 150 }}>
          <MenuItem value="all">전체</MenuItem>
          {(Object.keys(BOARD_LABEL) as BoardType[]).map((b) => (
            <MenuItem key={b} value={b}>
              {BOARD_LABEL[b]}
            </MenuItem>
          ))}
        </TextField>
        <TextField select size="small" label="상태" value={status} onChange={(e) => setStatus(e.target.value as ContentStatus | 'all')} sx={{ minWidth: 120 }}>
          <MenuItem value="all">전체</MenuItem>
          {(Object.keys(CONTENT_STATUS_LABEL) as ContentStatus[]).map((s) => (
            <MenuItem key={s} value={s}>
              {CONTENT_STATUS_LABEL[s]}
            </MenuItem>
          ))}
        </TextField>
        <Box sx={{ flex: 1 }} />
        <Button startIcon={<VisibilityOffIcon />} disabled={!selection.ids.length} onClick={() => bulkStatus('hidden')}>
          선택 숨김
        </Button>
        <Button startIcon={<VisibilityIcon />} disabled={!selection.ids.length} onClick={() => bulkStatus('published')}>
          선택 게시
        </Button>
        <Button color="error" startIcon={<DeleteIcon />} disabled={!selection.ids.length} onClick={() => setConfirmOpen(true)}>
          선택 삭제
        </Button>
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
          onRowClick={({ id }) => navigate(`/community/${id}`)}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          pageSizeOptions={[10, 25, 50]}
          sx={{ border: 0, '& .MuiDataGrid-row': { cursor: 'pointer' } }}
        />
      </Paper>
      <PostCreateDialog
        open={createOpen}
        onClose={() => navigate(`/community${search}`)}
        onSaved={(post) => {
          setToast(`'${post.title}' 글을 등록했습니다.`)
          load()
        }}
      />
      <ConfirmDialog
        open={confirmOpen}
        title="게시글 삭제"
        message={`선택한 ${selection.ids.length}건을 삭제할까요? 댓글도 함께 삭제되며 되돌릴 수 없습니다.`}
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
