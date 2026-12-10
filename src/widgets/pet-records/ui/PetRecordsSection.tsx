import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import {
  Box,
  Button,
  IconButton,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material'
import { useCallback, useEffect, useState } from 'react'
import { getPet, type Pet } from '@/entities/pet'
import {
  deleteRecords,
  DueChip,
  type HealthRecord,
  listRecords,
  type RecordType,
  RecordTypeChip,
} from '@/entities/record'
import { formatWon } from '@/shared/lib'
import { ConfirmDialog } from '@/shared/ui'
import { RecordDialog } from '@/features/record-edit'

/** 반려동물 정보 팝업 하단의 진료·접종 기록 목록 */
export function PetRecordsSection({ petId }: { petId: string }) {
  const [records, setRecords] = useState<HealthRecord[] | null>(null)
  const [pet, setPet] = useState<Pet | null>(null)
  const [filter, setFilter] = useState<RecordType | 'all'>('all')
  const [editing, setEditing] = useState<HealthRecord | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleting, setDeleting] = useState<HealthRecord | null>(null)

  const load = useCallback(async () => {
    const [r, p] = await Promise.all([listRecords(petId), getPet(petId)])
    setRecords(r)
    setPet(p ?? null)
  }, [petId])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 마운트 시 기록 조회
    load()
  }, [load])

  const rows = records?.filter((r) => filter === 'all' || r.type === filter) ?? []
  const totalCost = records?.reduce((sum, r) => sum + r.cost, 0) ?? 0

  const openDialog = (record: HealthRecord | null) => {
    setEditing(record)
    setDialogOpen(true)
  }

  return (
    <Box sx={{ mt: 4, pt: 3, borderTop: 1, borderColor: 'divider' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <Box sx={{ flex: 1 }}>
          <Typography sx={{ fontWeight: 700 }}>진료·접종 기록</Typography>
          {records && (
            <Typography variant="body2" color="text.secondary">
              총 {records.length}건 · 누적 비용 {formatWon(totalCost)}
            </Typography>
          )}
        </Box>
        <ToggleButtonGroup size="small" exclusive value={filter} onChange={(_e, v) => v && setFilter(v)}>
          <ToggleButton value="all">전체</ToggleButton>
          <ToggleButton value="treatment">진료</ToggleButton>
          <ToggleButton value="vaccination">접종</ToggleButton>
        </ToggleButtonGroup>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => openDialog(null)} disabled={!pet}>
          기록 추가
        </Button>
      </Box>

      {!records ? (
        <Skeleton variant="rounded" height={120} />
      ) : rows.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
          등록된 기록이 없습니다.
        </Typography>
      ) : (
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>날짜</TableCell>
                <TableCell>구분</TableCell>
                <TableCell>내용</TableCell>
                <TableCell>병원</TableCell>
                <TableCell align="right">비용</TableCell>
                <TableCell>다음 접종</TableCell>
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id} hover>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>{r.date}</TableCell>
                  <TableCell>
                    <RecordTypeChip type={r.type} />
                  </TableCell>
                  <TableCell>
                    {r.title}
                    {r.notes && (
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        {r.notes}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>{r.hospital || '-'}</TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    {formatWon(r.cost)}
                  </TableCell>
                  <TableCell>{r.nextDueDate ? <DueChip date={r.nextDueDate} /> : '-'}</TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <Tooltip title="수정">
                      <IconButton size="small" onClick={() => openDialog(r)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="삭제">
                      <IconButton size="small" onClick={() => setDeleting(r)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <RecordDialog
        open={dialogOpen}
        record={editing}
        pets={pet ? [pet] : []}
        fixedPetId={petId}
        onClose={() => setDialogOpen(false)}
        onSaved={load}
      />
      <ConfirmDialog
        open={!!deleting}
        title="기록 삭제"
        message={`'${deleting?.date} ${deleting?.title}' 기록을 삭제할까요?`}
        onConfirm={async () => {
          if (deleting) await deleteRecords([deleting.id])
          setDeleting(null)
          load()
        }}
        onClose={() => setDeleting(null)}
      />
    </Box>
  )
}
