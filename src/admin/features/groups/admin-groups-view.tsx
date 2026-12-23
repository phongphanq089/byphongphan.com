import {
  type PaginationState,
  type RowSelectionState,
  type SortingState,
  useTable,
} from "@tanstack/react-table"
import {
  CheckCircle2,
  Clock,
  Library,
  Plus,
  RotateCcw,
  SearchX,
  Trash2,
} from "lucide-react"
import { useCallback, useMemo, useState } from "react"

import {
  AdminContentCard,
  AdminDataTable,
  AdminEmptyState,
  AdminErrorState,
  AdminPageHeader,
  AdminTableBottomBar,
  useAdminConfirm,
} from "@/admin"
import { useDebounce } from "@/shared/hooks/use-debounce"
import { DEFAULT_ADMIN_PAGE_SIZE } from "@/shared/lib/pagination"
import { macToast } from "@/shared/ui/animation/macos-toast"
import { Button } from "@/shared/ui/core/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/ui/core/tooltip"

import { createGroupColumns } from "./columns"
import { GroupFormDialog } from "./components/group-form-dialog"
import { GroupPostsDialog } from "./components/group-posts-dialog"
import { GroupsGrid } from "./components/groups-grid"
import { GroupsLoadingSkeleton } from "./components/groups-loading-skeleton"
import { GroupsStatsStrip } from "./components/groups-stats-strip"
import { GroupsToolbar } from "./components/groups-toolbar"
import { groupsTableFeatures } from "./table-config"
import type {
  AdminGroupWithPosts,
  GroupFormValues,
  GroupsFilterState,
  GroupsViewMode,
} from "./types"
import {
  useBulkSetGroupsCompletedMutation,
  useCreateGroupMutation,
  useDeleteGroupsMutation,
  useGroupsPageQuery,
  useToggleGroupCompletedMutation,
  useUpdateGroupMutation,
} from "./use-groups"

const INITIAL_FILTERS: GroupsFilterState = {
  search: "",
  completion: "all",
}

const INITIAL_SORTING: SortingState = [{ id: "updatedAt", desc: true }]

function mapGroupsSort(sorting: SortingState): {
  sortBy: "title" | "updatedAt" | "createdAt" | "isCompleted"
  sortDir: "asc" | "desc"
} {
  const first = sorting[0]
  if (!first) return { sortBy: "updatedAt", sortDir: "desc" }
  const sortDir = first.desc ? "desc" : "asc"
  if (first.id === "title") return { sortBy: "title", sortDir }
  if (first.id === "createdAt") return { sortBy: "createdAt", sortDir }
  if (first.id === "isCompleted") return { sortBy: "isCompleted", sortDir }
  return { sortBy: "updatedAt", sortDir }
}

export function AdminGroupsView() {
  const [filters, setFilters] = useState<GroupsFilterState>(INITIAL_FILTERS)
  const [viewMode, setViewMode] = useState<GroupsViewMode>("table")
  const [sorting, setSorting] = useState<SortingState>(INITIAL_SORTING)
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: DEFAULT_ADMIN_PAGE_SIZE,
  })
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

  const debouncedSearch = useDebounce(filters.search, 300)
  const serverSort = useMemo(() => mapGroupsSort(sorting), [sorting])

  const {
    data: groupsPageData,
    isPending,
    isFetching,
    isError,
    error,
    refetch,
  } = useGroupsPageQuery({
    page: pagination.pageIndex + 1,
    pageSize: pagination.pageSize,
    search: debouncedSearch.trim(),
    completion: filters.completion,
    sortBy: serverSort.sortBy,
    sortDir: serverSort.sortDir,
  })
  const createGroupMutation = useCreateGroupMutation()
  const updateGroupMutation = useUpdateGroupMutation()
  const toggleCompletedMutation = useToggleGroupCompletedMutation()
  const bulkCompletedMutation = useBulkSetGroupsCompletedMutation()
  const deleteGroupsMutation = useDeleteGroupsMutation()

  const groups = useMemo(
    () => groupsPageData?.items ?? [],
    [groupsPageData?.items]
  )
  const stats = groupsPageData?.stats
  const totalFiltered = groupsPageData?.pagination.total ?? 0
  const totalUnfiltered = stats?.total ?? 0

  const [formOpen, setFormOpen] = useState(false)
  const [editingGroup, setEditingGroup] = useState<AdminGroupWithPosts | null>(
    null
  )
  const [viewingGroupId, setViewingGroupId] = useState<string | null>(null)

  const { confirm, ConfirmDialog } = useAdminConfirm()

  const hasActiveFilters =
    filters.search.trim() !== "" || filters.completion !== "all"

  const handleOpenCreate = () => {
    setEditingGroup(null)
    setFormOpen(true)
  }

  const handleOpenEdit = useCallback((group: AdminGroupWithPosts) => {
    setEditingGroup(group)
    setFormOpen(true)
  }, [])

  const handleToggleCompleted = useCallback(
    (groupId: string) => {
      void macToast.promise(toggleCompletedMutation.mutateAsync(groupId), {
        loading: {
          title: "Updating Status...",
          subtitle: "Neon DB",
          description: "Toggling series completion status.",
        },
        success: (updated) => ({
          title: updated.isCompleted
            ? "Marked as Completed"
            : "Marked In Progress",
          subtitle: updated.title,
          description: "Series status updated.",
        }),
        error: (err) => ({
          title: "Update Failed",
          subtitle: "Database",
          description:
            err instanceof Error
              ? err.message
              : "Could not update series status.",
        }),
      })
    },
    [toggleCompletedMutation]
  )

  const handleDeleteGroup = useCallback(
    async (group: AdminGroupWithPosts) => {
      const confirmed = await confirm({
        title: "Delete series?",
        description:
          group.posts.length > 0
            ? `"${group.title}" currently has ${group.posts.length} linked articles. Deleting this series will unlink those articles (groupId = null).`
            : `This will permanently remove "${group.title}" from the series list.`,
        variant: "destructive",
        confirmText: "Delete Series",
        cancelText: "Cancel",
      })

      if (!confirmed) return

      const deleted = await macToast.promise(
        deleteGroupsMutation.mutateAsync([group.id]),
        {
          loading: {
            title: "Deleting Series...",
            subtitle: group.title,
            description: "Removing series from Neon DB.",
          },
          success: {
            title: "Series Deleted",
            subtitle: group.title,
            description: "Series has been removed.",
          },
          error: (err) => ({
            title: "Delete Failed",
            subtitle: group.title,
            description:
              err instanceof Error ? err.message : "Could not delete series.",
          }),
        }
      )

      if (!deleted) return

      setRowSelection((prev) => {
        if (!prev[group.id]) return prev
        const next = { ...prev }
        delete next[group.id]
        return next
      })
      setViewingGroupId((prev) => (prev === group.id ? null : prev))
    },
    [confirm, deleteGroupsMutation]
  )

  const handleSubmitForm = async (
    values: GroupFormValues
  ): Promise<boolean> => {
    if (editingGroup) {
      const updated = await macToast.promise(
        updateGroupMutation.mutateAsync({
          id: editingGroup.id,
          ...values,
        }),
        {
          loading: {
            title: "Updating Series...",
            subtitle: values.title,
            description: "Saving series changes to Neon DB.",
          },
          success: {
            title: "Series Updated",
            subtitle: values.title,
            description: "Series details have been saved.",
          },
          error: (err) => ({
            title: "Update Failed",
            subtitle: values.title,
            description:
              err instanceof Error ? err.message : "Could not update series.",
          }),
        }
      )
      return Boolean(updated)
    }

    const created = await macToast.promise(
      createGroupMutation.mutateAsync(values),
      {
        loading: {
          title: "Creating Series...",
          subtitle: values.title,
          description: "Adding series to Neon DB.",
        },
        success: {
          title: "Series Created",
          subtitle: values.title,
          description: "New series has been added.",
        },
        error: (err) => ({
          title: "Create Failed",
          subtitle: values.title,
          description:
            err instanceof Error ? err.message : "Could not create series.",
        }),
      }
    )
    if (created) {
      setPagination((prev) => ({ ...prev, pageIndex: 0 }))
    }
    return Boolean(created)
  }

  const columns = useMemo(
    () =>
      createGroupColumns({
        onViewPosts: (group) => setViewingGroupId(group.id),
        onEdit: handleOpenEdit,
        onToggleCompleted: handleToggleCompleted,
        onDelete: (group) => void handleDeleteGroup(group),
      }),
    [handleDeleteGroup, handleOpenEdit, handleToggleCompleted]
  )

  const table = useTable({
    features: groupsTableFeatures,
    columns,
    data: groups,
    rowCount: totalFiltered,
    manualPagination: true,
    manualSorting: true,
    getRowId: (row) => row.id,
    enableRowSelection: true,
    state: {
      sorting,
      pagination,
      rowSelection,
    },
    onSortingChange: (updater) => {
      setSorting(updater)
      setPagination((prev) => ({ ...prev, pageIndex: 0 }))
    },
    onPaginationChange: setPagination,
    onRowSelectionChange: setRowSelection,
  })

  const selectedIds = table.getSelectedRowIds()

  const viewingGroup = useMemo(
    () => groups.find((g) => g.id === viewingGroupId) ?? null,
    [groups, viewingGroupId]
  )

  const handleFiltersChange = (next: Partial<GroupsFilterState>) => {
    setFilters((prev) => ({ ...prev, ...next }))
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
  }

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS)
    setSorting(INITIAL_SORTING)
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
  }

  const handleBulkCompletionChange = (isCompleted: boolean) => {
    if (selectedIds.length === 0) return
    void macToast.promise(
      bulkCompletedMutation.mutateAsync({ ids: selectedIds, isCompleted }),
      {
        loading: {
          title: "Updating Series...",
          subtitle: `${selectedIds.length} selected`,
          description: "Updating completion status in Neon DB.",
        },
        success: {
          title: "Series Updated",
          subtitle: `${selectedIds.length} item(s)`,
          description: isCompleted
            ? "Marked as completed."
            : "Marked as in progress.",
        },
        error: (err) => ({
          title: "Bulk Update Failed",
          subtitle: "Series & Groups",
          description:
            err instanceof Error
              ? err.message
              : "Could not update selected series.",
        }),
      }
    )
    table.resetRowSelection()
  }

  const handleBulkDelete = async () => {
    const count = selectedIds.length
    if (count === 0) return

    const confirmed = await confirm({
      title: `Delete ${count} selected series?`,
      description:
        "Selected series will be removed. Linked articles will remain intact with their series reference cleared.",
      variant: "destructive",
      confirmText: `Delete (${count})`,
      cancelText: "Cancel",
    })

    if (!confirmed) return

    const deleted = await macToast.promise(
      deleteGroupsMutation.mutateAsync(selectedIds),
      {
        loading: {
          title: `Deleting ${count} series...`,
          subtitle: "Neon DB",
          description: "Removing selected series.",
        },
        success: {
          title: "Series Deleted",
          subtitle: `${count} removed`,
          description: "Selected series have been deleted.",
        },
        error: (err) => ({
          title: "Bulk Delete Failed",
          subtitle: "Series & Groups",
          description:
            err instanceof Error
              ? err.message
              : "Could not delete selected series.",
        }),
      }
    )
    if (deleted) {
      table.resetRowSelection()
    }
  }

  if (isPending) {
    return (
      <div className="flex min-h-[calc(100svh-8.5rem)] flex-1 flex-col gap-5">
        <AdminPageHeader
          title="Series & Groups"
          description="Organize articles into curated collections and sequential learning series."
          breadcrumbs={[
            { label: "Admin", href: "/admin" },
            { label: "Content & Blog" },
            { label: "Series & Groups" },
          ]}
        />
        <GroupsLoadingSkeleton />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex min-h-[calc(100svh-8.5rem)] flex-1 flex-col gap-5">
        <AdminPageHeader
          title="Series & Groups"
          description="Organize articles into curated collections and sequential learning series."
          breadcrumbs={[
            { label: "Admin", href: "/admin" },
            { label: "Content & Blog" },
            { label: "Series & Groups" },
          ]}
        />
        <AdminErrorState
          title="Failed to load series and groups"
          error={error}
          isRetrying={isFetching}
          onRetry={() => void refetch()}
        />
      </div>
    )
  }

  const pageRows = table.getRowModel().rows

  return (
    <div className="flex min-h-[calc(100svh-8.5rem)] flex-1 flex-col gap-5">
      <AdminPageHeader
        title="Series & Groups"
        description="Organize articles into curated collections and sequential learning series."
        breadcrumbs={[
          { label: "Admin", href: "/admin" },
          { label: "Content & Blog" },
          { label: "Series & Groups" },
        ]}
        actions={
          <Button type="button" className="gap-2" onClick={handleOpenCreate}>
            <Plus className="size-4" />
            <span>New Series</span>
          </Button>
        }
      />

      <GroupsStatsStrip groups={groups} stats={stats} />

      <AdminContentCard padding="none" minHeight="min-h-0" className="flex-1">
        <GroupsToolbar
          groups={groups}
          counts={
            stats
              ? {
                  all: stats.total,
                  ongoing: stats.ongoing,
                  completed: stats.completed,
                }
              : undefined
          }
          filters={filters}
          viewMode={viewMode}
          hasActiveFilters={hasActiveFilters}
          isAllPageSelected={table.getIsAllPageRowsSelected()}
          isSomePageSelected={table.getIsSomePageRowsSelected()}
          onToggleSelectAllPage={() => table.toggleAllPageRowsSelected()}
          onFiltersChange={handleFiltersChange}
          onViewModeChange={setViewMode}
          onResetFilters={handleResetFilters}
        />

        <div className="flex flex-1 flex-col px-5 py-4">
          {totalUnfiltered === 0 ? (
            <AdminEmptyState
              icon={<Library className="size-6" />}
              title="No series or groups created"
              description="Create serialized collections to bundle multi-part engineering deep dives together."
              actions={
                <Button
                  type="button"
                  className="gap-2"
                  onClick={handleOpenCreate}
                >
                  <Plus className="size-4" />
                  <span>Create new series</span>
                </Button>
              }
            />
          ) : totalFiltered === 0 ? (
            <AdminEmptyState
              icon={<SearchX className="size-6" />}
              title="No matching series"
              description="Try adjusting your search query or completion tab filter."
              actions={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleResetFilters}
                  className="gap-1.5"
                >
                  <RotateCcw className="size-3.5" />
                  <span>Reset filters</span>
                </Button>
              }
            />
          ) : viewMode === "table" ? (
            <AdminDataTable table={table} />
          ) : (
            <GroupsGrid
              rows={pageRows}
              onViewPosts={(group) => setViewingGroupId(group.id)}
              onEdit={handleOpenEdit}
              onToggleCompleted={handleToggleCompleted}
              onDelete={(group) => void handleDeleteGroup(group)}
            />
          )}
        </div>

        {totalFiltered > 0 && (
          <AdminTableBottomBar
            table={table}
            selectedCount={selectedIds.length}
            totalRows={totalFiltered}
            singularLabel="series"
            pluralLabel="series"
            bulkActions={
              <>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      onClick={() => handleBulkCompletionChange(true)}
                      aria-label="Mark selected series as completed"
                      className="size-7 rounded-lg"
                    >
                      <CheckCircle2 className="size-3.5 text-emerald-500" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">Mark completed</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      onClick={() => handleBulkCompletionChange(false)}
                      aria-label="Mark selected series as in progress"
                      className="size-7 rounded-lg"
                    >
                      <Clock className="size-3.5 text-amber-500" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">Mark in progress</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon-sm"
                      onClick={() => void handleBulkDelete()}
                      aria-label="Delete selected series"
                      className="size-7 rounded-lg"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">Delete selected</TooltipContent>
                </Tooltip>
              </>
            }
          />
        )}
      </AdminContentCard>

      <GroupFormDialog
        key={editingGroup?.id ?? (formOpen ? "new-series" : "closed")}
        open={formOpen}
        initialGroup={editingGroup}
        onOpenChange={setFormOpen}
        onSubmit={handleSubmitForm}
      />

      <GroupPostsDialog
        group={viewingGroup}
        open={Boolean(viewingGroup)}
        onOpenChange={(open) => {
          if (!open) setViewingGroupId(null)
        }}
        onEditGroup={handleOpenEdit}
      />

      <ConfirmDialog />
    </div>
  )
}
