import { useState } from 'react'
import type { GridRowId, GridRowSelectionModel } from '@mui/x-data-grid'

const empty = (): GridRowSelectionModel => ({ type: 'include', ids: new Set() })

/** DataGrid 선택 상태를 id 배열로 다루기 위한 훅 (disableRowSelectionExcludeModel 와 함께 사용) */
export function useSelection() {
  const [model, setModel] = useState<GridRowSelectionModel>(empty)
  const ids = [...model.ids].map(String) as string[]
  return { model, setModel, ids, clear: () => setModel(empty()) } as const
}

export type { GridRowId }
