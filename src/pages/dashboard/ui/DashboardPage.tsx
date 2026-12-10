import PeopleIcon from '@mui/icons-material/People'
import PetsIcon from '@mui/icons-material/Pets'
import PersonAddIcon from '@mui/icons-material/PersonAdd'
import FiberNewIcon from '@mui/icons-material/FiberNew'
import VaccinesIcon from '@mui/icons-material/Vaccines'
import {
  Box,
  Button,
  LinearProgress,
  List,
  ListItemButton,
  ListItemText,
  Paper,
  Skeleton,
  Typography,
} from '@mui/material'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { listOwners, type Owner } from '@/entities/owner'
import { listPets, type Pet, type Species, SPECIES_LABEL } from '@/entities/pet'
import { DUE_SOON_DAYS, DueChip, type HealthRecord, listRecords, pendingVaccinations } from '@/entities/record'
import { PageHeader } from '@/shared/ui'

/** 통계 카드. featured는 대표 지표로, 파란 배경에 흰 글씨로 강조합니다. */
function StatCard({ label, value, icon, featured }: { label: string; value: ReactNode; icon: ReactNode; featured?: boolean }) {
  return (
    <Paper
      sx={{
        p: 3,
        display: 'flex',
        flexDirection: 'column',
        gap: 2.5,
        ...(featured && { bgcolor: 'primary.main', color: '#fff', boxShadow: '0 12px 28px rgba(31, 79, 168, 0.28)' }),
      }}
    >
      <Box
        sx={{
          width: 44,
          height: 44,
          borderRadius: '12px',
          display: 'grid',
          placeItems: 'center',
          bgcolor: featured ? '#fff' : 'primary.light',
          color: 'primary.main',
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography variant="h5">{value}</Typography>
        <Typography variant="body2" sx={{ mt: 0.5, color: featured ? 'rgba(255,255,255,0.75)' : 'text.secondary' }}>
          {label}
        </Typography>
      </Box>
    </Paper>
  )
}

export function DashboardPage() {
  const navigate = useNavigate()
  const [data, setData] = useState<{ pets: Pet[]; owners: Owner[]; records: HealthRecord[] } | null>(null)

  useEffect(() => {
    Promise.all([listPets(), listOwners(), listRecords()]).then(([pets, owners, records]) => setData({ pets, owners, records }))
  }, [])

  const stats = useMemo(() => {
    if (!data) return null
    const month = new Date().toISOString().slice(0, 7)
    const bySpecies = (Object.keys(SPECIES_LABEL) as Species[]).map((s) => ({
      species: s,
      count: data.pets.filter((p) => p.species === s).length,
    }))
    const recentPets = [...data.pets].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5)
    return {
      petCount: data.pets.length,
      ownerCount: data.owners.length,
      activeOwners: data.owners.filter((o) => o.status === 'active').length,
      newThisMonth: data.pets.filter((p) => p.createdAt.startsWith(month)).length,
      bySpecies,
      recentPets,
      ownerName: (id: string) => data.owners.find((o) => o.id === id)?.name ?? '-',
      petName: (id: string) => data.pets.find((p) => p.id === id)?.name ?? '-',
      pending: pendingVaccinations(data.records),
    }
  }, [data])

  return (
    <>
      <PageHeader title="대시보드" subtitle="반려동물과 회원 현황을 한눈에 확인하세요." />
      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(4, 1fr)' }, mb: 4 }}>
        <StatCard featured label="전체 반려동물" value={stats ? stats.petCount : <Skeleton width={40} />} icon={<PetsIcon />} />
        <StatCard label="전체 회원" value={stats ? stats.ownerCount : <Skeleton width={40} />} icon={<PeopleIcon />} />
        <StatCard label="활성 회원" value={stats ? stats.activeOwners : <Skeleton width={40} />} icon={<PersonAddIcon />} />
        <StatCard label="이번 달 신규 등록" value={stats ? stats.newThisMonth : <Skeleton width={40} />} icon={<FiberNewIcon />} />
      </Box>

      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontSize: 18, mb: 2 }}>
            종별 분포
          </Typography>
          {stats ? (
            stats.bySpecies.map(({ species, count }) => (
              <Box key={species} sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2">{SPECIES_LABEL[species]}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {count}마리 ({stats.petCount ? Math.round((count / stats.petCount) * 100) : 0}%)
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={stats.petCount ? (count / stats.petCount) * 100 : 0}
                  sx={{ height: 8, borderRadius: 4, '& .MuiLinearProgress-bar': { borderRadius: 4 } }}
                />
              </Box>
            ))
          ) : (
            <Skeleton variant="rounded" height={120} />
          )}
        </Paper>

        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontSize: 18, mb: 1 }}>
            최근 등록된 반려동물
          </Typography>
          {stats ? (
            <List dense disablePadding>
              {stats.recentPets.map((p) => (
                <ListItemButton key={p.id} onClick={() => navigate(`/pets/${p.id}`)} sx={{ borderRadius: 1 }}>
                  <ListItemText
                    primary={`${p.name} · ${SPECIES_LABEL[p.species]} (${p.breed})`}
                    secondary={`보호자 ${stats.ownerName(p.ownerId)} · ${p.createdAt}`}
                  />
                </ListItemButton>
              ))}
            </List>
          ) : (
            <Skeleton variant="rounded" height={120} />
          )}
        </Paper>

        <Paper sx={{ p: 3, gridColumn: { md: '1 / -1' } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <VaccinesIcon color="secondary" />
            <Typography variant="h6" sx={{ fontSize: 18, flex: 1 }}>
              챙겨야 할 접종 {stats && `(${stats.pending.length})`}
            </Typography>
            <Button size="small" onClick={() => navigate('/records?due=1')}>
              전체 보기
            </Button>
          </Box>
          {stats ? (
            stats.pending.length ? (
              <List dense disablePadding>
                {stats.pending.slice(0, 5).map((r) => (
                  <ListItemButton key={r.id} onClick={() => navigate(`/pets/${r.petId}`)} sx={{ borderRadius: 1 }}>
                    <ListItemText primary={`${stats.petName(r.petId)} · ${r.title}`} secondary={`마지막 접종 ${r.date} · ${r.hospital || '병원 미기재'}`} />
                    <DueChip date={r.nextDueDate} />
                  </ListItemButton>
                ))}
              </List>
            ) : (
              <Typography variant="body2" color="text.secondary">
                {DUE_SOON_DAYS}일 이내 예정되었거나 지난 접종이 없습니다.
              </Typography>
            )
          ) : (
            <Skeleton variant="rounded" height={80} />
          )}
        </Paper>
      </Box>
    </>
  )
}
