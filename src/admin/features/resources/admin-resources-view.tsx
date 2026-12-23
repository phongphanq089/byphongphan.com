import {
  type PaginationState,
  type RowSelectionState,
  type SortingState,
  useTable,
} from "@tanstack/react-table"
import {
  BookmarkCheck,
  FolderTree,
  Plus,
  RotateCcw,
  SearchX,
  Star,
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

import { createResourceCategoryColumns, createResourceColumns } from "./columns"
import { ResourceCategoryFormDialog } from "./components/resource-category-form-dialog"
import { ResourceFormDialog } from "./components/resource-form-dialog"
import { ResourcesGrid } from "./components/resources-grid"
import { ResourcesLoadingSkeleton } from "./components/resources-loading-skeleton"
import { ResourcesStatsStrip } from "./components/resources-stats-strip"
import { ResourcesToolbar } from "./components/resources-toolbar"
import { resourcesTableFeatures } from "./table-config"
import type {
  AdminResource,
  AdminResourceCategoryWithCount,
  ResourceCategoryFormValues,
  ResourceFormValues,
  ResourcesFilterState,
  ResourcesTab,
  ResourcesViewMode,
} from "./types"
import {
  useBulkSetResourcesFeaturedMutation,
  useCreateResourceCategoryMutation,
  useCreateResourceMutation,
  useDeleteResourceCategoriesMutation,
  useDeleteResourcesMutation,
  useResourcesPageQuery,
  useToggleResourceFeaturedMutation,
  useUpdateResourceCategoryMutation,
  useUpdateResourceMutation,
} from "./use-resources"

const INITIAL_FILTERS: ResourcesFilterState = {
  search: "",
  categoryId: "all",
  pricing: "all",
  featuredOnly: false,
}

function mapResourcesSort(sorting: SortingState): {
  sortBy: "title" | "publishedAt" | "pricing" | "updatedAt"
  sortDir: "asc" | "desc"
} {
  const first = sorting[0]
  if (!first) return { sortBy: "publishedAt", sortDir: "desc" }
  const sortDir = first.desc ? "desc" : "asc"
  if (first.id === "title") return { sortBy: "title", sortDir }
  if (first.id === "pricing") return { sortBy: "pricing", sortDir }
  if (first.id === "updatedAt") return { sortBy: "updatedAt", sortDir }
  return { sortBy: "publishedAt", sortDir }
}

export function AdminResourcesView() {
  const [activeTab, setActiveTab] = useState<ResourcesTab>("resources")
  const [filters, setFilters] = useState<ResourcesFilterState>(INITIAL_FILTERS)
  const [viewMode, setViewMode] = useState<ResourcesViewMode>("table")

  const [resSorting, setResSorting] = useState<SortingState>([
    { id: "publishedAt", desc: true },
  ])
  const [resPagination, setResPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: DEFAULT_ADMIN_PAGE_SIZE,
  })
  const [resSelection, setResSelection] = useState<RowSelectionState>({})

  const [catSorting, setCatSorting] = useState<SortingState>([
    { id: "order", desc: false },
  ])
  const [catPagination, setCatPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: DEFAULT_ADMIN_PAGE_SIZE,
  })
  const [catSelection, setCatSelection] = useState<RowSelectionState>({})

  const debouncedSearch = useDebounce(filters.search, 300)
  const serverSort = useMemo(() => mapResourcesSort(resSorting), [resSorting])

  const { data, isPending, isFetching, isError, error, refetch } =
    useResourcesPageQuery({
      page: resPagination.pageIndex + 1,
      pageSize: resPagination.pageSize,
      search: activeTab === "resources" ? debouncedSearch.trim() : "",
      categoryId: filters.categoryId,
      pricing: filters.pricing,
      featuredOnly: filters.featuredOnly,
      sortBy: serverSort.sortBy,
      sortDir: serverSort.sortDir,
    })
  const createResourceMutation = useCreateResourceMutation()
  const updateResourceMutation = useUpdateResourceMutation()
  const toggleFeaturedMutation = useToggleResourceFeaturedMutation()
  const bulkFeaturedMutation = useBulkSetResourcesFeaturedMutation()
  const deleteResourcesMutation = useDeleteResourcesMutation()
  const createCategoryMutation = useCreateResourceCategoryMutation()
  const updateCategoryMutation = useUpdateResourceCategoryMutation()
  const deleteCategoriesMutation = useDeleteResourceCategoriesMutation()

  const resources = useMemo(() => data?.items ?? [], [data?.items])
  const categories = useMemo(() => data?.categories ?? [], [data?.categories])
  const stats = data?.stats
  const totalFilteredResources = data?.pagination.total ?? 0
  const totalUnfilteredResources = stats?.total ?? 0

  const [resFormOpen, setResFormOpen] = useState(false)
  const [editingResource, setEditingResource] = useState<AdminResource | null>(
    null
  )
  const [catFormOpen, setCatFormOpen] = useState(false)
  const [editingCategory, setEditingCategory] =
    useState<AdminResourceCategoryWithCount | null>(null)

  const { confirm, ConfirmDialog } = useAdminConfirm()

  const hasActiveFilters =
    filters.search.trim() !== "" ||
    filters.categoryId !== "all" ||
    filters.pricing !== "all" ||
    filters.featuredOnly

  const categoriesWithCount = useMemo<AdminResourceCategoryWithCount[]>(() => {
    const q = filters.search.trim().toLowerCase()
    if (!q || activeTab !== "categories") return categories
    return categories.filter((c) =>
      [c.title, c.slug, c.icon ?? ""].join(" ").toLowerCase().includes(q)
    )
  }, [categories, filters.search, activeTab])

  const handleOpenCreate = () => {
    if (activeTab === "resources") {
      setEditingResource(null)
      setResFormOpen(true)
    } else {
      setEditingCategory(null)
      setCatFormOpen(true)
    }
  }

  const handleToggleFeatured = useCallback(
    (resourceId: string) => {
      void macToast.promise(toggleFeaturedMutation.mutateAsync(resourceId), {
        loading: {
          title: "Updating Featured...",
          subtitle: "Neon DB",
          description: "Toggling featured status.",
        },
        success: (updated) => ({
          title: updated.isFeatured
            ? "Marked as Featured"
            : "Removed from Featured",
          subtitle: updated.title,
          description: "Resource visibility updated.",
        }),
        error: (err) => ({
          title: "Update Failed",
          subtitle: "Database",
          description:
            err instanceof Error
              ? err.message
              : "Could not update featured status.",
        }),
      })
    },
    [toggleFeaturedMutation]
  )

  const handleDeleteResource = useCallback(
    async (resource: AdminResource) => {
      const confirmed = await confirm({
        title: "Delete resource?",
        description: `This will permanently remove "${resource.title}" from the curated resources list.`,
        variant: "destructive",
        confirmText: "Delete Resource",
        cancelText: "Cancel",
      })
      if (!confirmed) return

      const deleted = await macToast.promise(
        deleteResourcesMutation.mutateAsync([resource.id]),
        {
          loading: {
            title: "Deleting Resource...",
            subtitle: resource.title,
            description: "Removing resource from Neon DB.",
          },
          success: {
            title: "Resource Deleted",
            subtitle: resource.title,
            description: "Resource has been removed.",
          },
          error: (err) => ({
            title: "Delete Failed",
            subtitle: resource.title,
            description:
              err instanceof Error ? err.message : "Could not delete resource.",
          }),
        }
      )

      if (!deleted) return

      setResSelection((prev) => {
        if (!prev[resource.id]) return prev
        const next = { ...prev }
        delete next[resource.id]
        return next
      })
    },
    [confirm, deleteResourcesMutation]
  )

  const handleDeleteCategory = useCallback(
    async (category: AdminResourceCategoryWithCount) => {
      const confirmed = await confirm({
        title: "Delete resource category?",
        description:
          category.resourcesCount > 0
            ? `"${category.title}" has ${category.resourcesCount} resources. Reassign or delete them before removing this category.`
            : `This will permanently remove "${category.title}".`,
        variant: "destructive",
        confirmText: "Delete Category",
        cancelText: "Cancel",
      })
      if (!confirmed) return

      const deleted = await macToast.promise(
        deleteCategoriesMutation.mutateAsync([category.id]),
        {
          loading: {
            title: "Deleting Category...",
            subtitle: category.title,
            description: "Removing category from Neon DB.",
          },
          success: {
            title: "Category Deleted",
            subtitle: category.title,
            description: "Resource category has been removed.",
          },
          error: (err) => ({
            title: "Delete Failed",
            subtitle: category.title,
            description:
              err instanceof Error ? err.message : "Could not delete category.",
          }),
        }
      )

      if (!deleted) return

      setCatSelection((prev) => {
        if (!prev[category.id]) return prev
        const next = { ...prev }
        delete next[category.id]
        return next
      })
    },
    [confirm, deleteCategoriesMutation]
  )

  const resourceColumns = useMemo(
    () =>
      createResourceColumns({
        onEdit: (res) => {
          setEditingResource(res)
          setResFormOpen(true)
        },
        onToggleFeatured: handleToggleFeatured,
        onDelete: (res) => void handleDeleteResource(res),
      }),
    [handleDeleteResource, handleToggleFeatured]
  )

  const categoryColumns = useMemo(
    () =>
      createResourceCategoryColumns({
        onEdit: (cat) => {
          setEditingCategory(cat)
          setCatFormOpen(true)
        },
        onDelete: (cat) => void handleDeleteCategory(cat),
      }),
    [handleDeleteCategory]
  )

  const resourceTable = useTable({
    features: resourcesTableFeatures,
    columns: resourceColumns,
    data: resources,
    rowCount: totalFilteredResources,
    manualPagination: true,
    manualSorting: true,
    getRowId: (row) => row.id,
    enableRowSelection: true,
    state: {
      sorting: resSorting,
      pagination: resPagination,
      rowSelection: resSelection,
    },
    onSortingChange: (updater) => {
      setResSorting(updater)
      setResPagination((prev) => ({ ...prev, pageIndex: 0 }))
    },
    onPaginationChange: setResPagination,
    onRowSelectionChange: setResSelection,
  })

  const categoryTable = useTable({
    features: resourcesTableFeatures,
    columns: categoryColumns,
    data: categoriesWithCount,
    getRowId: (row) => row.id,
    enableRowSelection: true,
    state: {
      sorting: catSorting,
      pagination: catPagination,
      rowSelection: catSelection,
    },
    onSortingChange: setCatSorting,
    onPaginationChange: setCatPagination,
    onRowSelectionChange: setCatSelection,
  })

  const handleSubmitResource = async (
    values: ResourceFormValues
  ): Promise<boolean> => {
    if (editingResource) {
      const updated = await macToast.promise(
        updateResourceMutation.mutateAsync({
          id: editingResource.id,
          ...values,
        }),
        {
          loading: {
            title: "Updating Resource...",
            subtitle: values.title,
            description: "Saving resource changes to Neon DB.",
          },
          success: {
            title: "Resource Updated",
            subtitle: values.title,
            description: "Resource details have been saved.",
          },
          error: (err) => ({
            title: "Update Failed",
            subtitle: values.title,
            description:
              err instanceof Error ? err.message : "Could not update resource.",
          }),
        }
      )
      return Boolean(updated)
    }

    const created = await macToast.promise(
      createResourceMutation.mutateAsync(values),
      {
        loading: {
          title: "Creating Resource...",
          subtitle: values.title,
          description: "Adding resource to Neon DB.",
        },
        success: {
          title: "Resource Created",
          subtitle: values.title,
          description: "New resource has been added.",
        },
        error: (err) => ({
          title: "Create Failed",
          subtitle: values.title,
          description:
            err instanceof Error ? err.message : "Could not create resource.",
        }),
      }
    )
    if (created) {
      setResPagination((prev) => ({ ...prev, pageIndex: 0 }))
    }
    return Boolean(created)
  }

  const handleSubmitCategory = async (
    values: ResourceCategoryFormValues
  ): Promise<boolean> => {
    if (editingCategory) {
      const updated = await macToast.promise(
        updateCategoryMutation.mutateAsync({
          id: editingCategory.id,
          ...values,
        }),
        {
          loading: {
            title: "Updating Category...",
            subtitle: values.title,
            description: "Saving category changes to Neon DB.",
          },
          success: {
            title: "Category Updated",
            subtitle: values.title,
            description: "Category has been updated.",
          },
          error: (err) => ({
            title: "Update Failed",
            subtitle: values.title,
            description:
              err instanceof Error ? err.message : "Could not update category.",
          }),
        }
      )
      return Boolean(updated)
    }

    const created = await macToast.promise(
      createCategoryMutation.mutateAsync(values),
      {
        loading: {
          title: "Creating Category...",
          subtitle: values.title,
          description: "Adding category to Neon DB.",
        },
        success: {
          title: "Category Created",
          subtitle: values.title,
          description: "New resource category has been added.",
        },
        error: (err) => ({
          title: "Create Failed",
          subtitle: values.title,
          description:
            err instanceof Error ? err.message : "Could not create category.",
        }),
      }
    )
    return Boolean(created)
  }

  const selectedResIds = resourceTable.getSelectedRowIds()
  const selectedCatIds = categoryTable.getSelectedRowIds()

  const handleBulkFeatured = (isFeatured: boolean) => {
    if (selectedResIds.length === 0) return
    void macToast.promise(
      bulkFeaturedMutation.mutateAsync({ ids: selectedResIds, isFeatured }),
      {
        loading: {
          title: "Updating Resources...",
          subtitle: `${selectedResIds.length} selected`,
          description: "Updating featured status in Neon DB.",
        },
        success: {
          title: "Resources Updated",
          subtitle: `${selectedResIds.length} item(s)`,
          description: isFeatured
            ? "Marked as featured."
            : "Removed from featured.",
        },
        error: (err) => ({
          title: "Bulk Update Failed",
          subtitle: "Resources",
          description:
            err instanceof Error
              ? err.message
              : "Could not update selected resources.",
        }),
      }
    )
    resourceTable.resetRowSelection()
  }

  const handleBulkDeleteResources = async () => {
    const count = selectedResIds.length
    if (count === 0) return
    const confirmed = await confirm({
      title: `Delete ${count} selected ${count === 1 ? "resource" : "resources"}?`,
      description:
        "Selected resources will be permanently removed from this list.",
      variant: "destructive",
      confirmText: `Delete (${count})`,
      cancelText: "Cancel",
    })
    if (!confirmed) return

    const deleted = await macToast.promise(
      deleteResourcesMutation.mutateAsync(selectedResIds),
      {
        loading: {
          title: `Deleting ${count} resource(s)...`,
          subtitle: "Neon DB",
          description: "Removing selected resources.",
        },
        success: {
          title: "Resources Deleted",
          subtitle: `${count} removed`,
          description: "Selected resources have been deleted.",
        },
        error: (err) => ({
          title: "Bulk Delete Failed",
          subtitle: "Resources",
          description:
            err instanceof Error
              ? err.message
              : "Could not delete selected resources.",
        }),
      }
    )
    if (deleted) {
      resourceTable.resetRowSelection()
    }
  }

  const handleBulkDeleteCategories = async () => {
    const count = selectedCatIds.length
    if (count === 0) return
    const confirmed = await confirm({
      title: `Delete ${count} selected ${count === 1 ? "category" : "categories"}?`,
      description: "Selected resource categories will be removed.",
      variant: "destructive",
      confirmText: `Delete (${count})`,
      cancelText: "Cancel",
    })
    if (!confirmed) return

    const deleted = await macToast.promise(
      deleteCategoriesMutation.mutateAsync(selectedCatIds),
      {
        loading: {
          title: `Deleting ${count} category(ies)...`,
          subtitle: "Neon DB",
          description: "Removing selected categories.",
        },
        success: {
          title: "Categories Deleted",
          subtitle: `${count} removed`,
          description: "Selected categories have been deleted.",
        },
        error: (err) => ({
          title: "Bulk Delete Failed",
          subtitle: "Categories",
          description:
            err instanceof Error
              ? err.message
              : "Could not delete selected categories.",
        }),
      }
    )
    if (deleted) {
      categoryTable.resetRowSelection()
    }
  }

  if (isPending) {
    return (
      <div className="flex min-h-[calc(100svh-8.5rem)] flex-1 flex-col gap-5">
        <AdminPageHeader
          title="Resources & Tools"
          description="Curate design tools, repositories, icons, and inspiration links."
          breadcrumbs={[
            { label: "Admin", href: "/admin" },
            { label: "Showcase & Registry" },
            { label: "Resources" },
          ]}
        />
        <ResourcesLoadingSkeleton />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex min-h-[calc(100svh-8.5rem)] flex-1 flex-col gap-5">
        <AdminPageHeader
          title="Resources & Tools"
          description="Curate design tools, repositories, icons, and inspiration links."
          breadcrumbs={[
            { label: "Admin", href: "/admin" },
            { label: "Showcase & Registry" },
            { label: "Resources" },
          ]}
        />
        <AdminErrorState
          title="Failed to load resources"
          error={error}
          isRetrying={isFetching}
          onRetry={() => void refetch()}
        />
      </div>
    )
  }

  const pageResourceRows = resourceTable.getRowModel().rows

  return (
    <div className="flex min-h-[calc(100svh-8.5rem)] flex-1 flex-col gap-5">
      <AdminPageHeader
        title="Resources & Tools"
        description="Curate design tools, repositories, icons, and inspiration links."
        breadcrumbs={[
          { label: "Admin", href: "/admin" },
          { label: "Showcase & Registry" },
          { label: "Resources" },
        ]}
        actions={
          <Button type="button" className="gap-2" onClick={handleOpenCreate}>
            <Plus className="size-4" />
            <span>
              {activeTab === "resources" ? "Add Resource" : "New Category"}
            </span>
          </Button>
        }
      />

      <ResourcesStatsStrip
        resources={resources}
        categories={categories}
        stats={stats}
      />

      <AdminContentCard padding="none" minHeight="min-h-0" className="flex-1">
        <ResourcesToolbar
          activeTab={activeTab}
          resourcesCount={totalUnfilteredResources}
          categoriesCount={categories.length}
          categories={categories}
          filters={filters}
          viewMode={viewMode}
          hasActiveFilters={hasActiveFilters}
          isAllPageSelected={resourceTable.getIsAllPageRowsSelected()}
          isSomePageSelected={resourceTable.getIsSomePageRowsSelected()}
          onTabChange={(tab) => {
            setActiveTab(tab)
            setResPagination((prev) => ({ ...prev, pageIndex: 0 }))
            setCatPagination((prev) => ({ ...prev, pageIndex: 0 }))
          }}
          onToggleSelectAllPage={() =>
            resourceTable.toggleAllPageRowsSelected()
          }
          onFiltersChange={(next) => {
            setFilters((prev) => ({ ...prev, ...next }))
            setResPagination((prev) => ({ ...prev, pageIndex: 0 }))
          }}
          onViewModeChange={setViewMode}
          onResetFilters={() => {
            setFilters(INITIAL_FILTERS)
            setResPagination((prev) => ({ ...prev, pageIndex: 0 }))
          }}
        />

        <div className="flex flex-1 flex-col px-5 py-4">
          {activeTab === "resources" ? (
            totalUnfilteredResources === 0 ? (
              <AdminEmptyState
                icon={<BookmarkCheck className="size-6" />}
                title="No curated resources yet"
                description={
                  categories.length === 0
                    ? "Create a resource category first, then add external tools, design systems, and utilities."
                    : "Add external tools, design systems, and utilities to feature on your site."
                }
                actions={
                  categories.length === 0 ? (
                    <Button
                      type="button"
                      className="gap-2"
                      onClick={() => {
                        setActiveTab("categories")
                        setEditingCategory(null)
                        setCatFormOpen(true)
                      }}
                    >
                      <Plus className="size-4" />
                      <span>Add first category</span>
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      className="gap-2"
                      onClick={handleOpenCreate}
                    >
                      <Plus className="size-4" />
                      <span>Add first resource</span>
                    </Button>
                  )
                }
              />
            ) : totalFilteredResources === 0 ? (
              <AdminEmptyState
                icon={<SearchX className="size-6" />}
                title="No matching resources"
                description="Try adjusting your search query, category, pricing, or featured filter."
                actions={
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setFilters(INITIAL_FILTERS)}
                    className="gap-1.5"
                  >
                    <RotateCcw className="size-3.5" />
                    <span>Reset filters</span>
                  </Button>
                }
              />
            ) : viewMode === "table" ? (
              <AdminDataTable table={resourceTable} />
            ) : (
              <ResourcesGrid
                rows={pageResourceRows}
                onEdit={(res) => {
                  setEditingResource(res)
                  setResFormOpen(true)
                }}
                onToggleFeatured={handleToggleFeatured}
                onDelete={(res) => void handleDeleteResource(res)}
              />
            )
          ) : categories.length === 0 ? (
            <AdminEmptyState
              icon={<FolderTree className="size-6" />}
              title="No resource categories"
              description="Create ordered categories to organize resource tabs."
              actions={
                <Button
                  type="button"
                  className="gap-2"
                  onClick={handleOpenCreate}
                >
                  <Plus className="size-4" />
                  <span>Add first category</span>
                </Button>
              }
            />
          ) : (
            <AdminDataTable table={categoryTable} />
          )}
        </div>

        {activeTab === "resources" && totalFilteredResources > 0 && (
          <AdminTableBottomBar
            table={resourceTable}
            selectedCount={selectedResIds.length}
            totalRows={totalFilteredResources}
            singularLabel="resource"
            pluralLabel="resources"
            bulkActions={
              <>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      onClick={() => handleBulkFeatured(true)}
                      aria-label="Mark selected as featured"
                      className="size-7 rounded-lg"
                    >
                      <Star className="size-3.5 text-amber-500" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">Mark featured</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon-sm"
                      onClick={() => void handleBulkDeleteResources()}
                      aria-label="Delete selected resources"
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

        {activeTab === "categories" && categoriesWithCount.length > 0 && (
          <AdminTableBottomBar
            table={categoryTable}
            selectedCount={selectedCatIds.length}
            totalRows={categoriesWithCount.length}
            singularLabel="category"
            pluralLabel="categories"
            bulkActions={
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon-sm"
                    onClick={() => void handleBulkDeleteCategories()}
                    aria-label="Delete selected categories"
                    className="size-7 rounded-lg"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top">Delete selected</TooltipContent>
              </Tooltip>
            }
          />
        )}
      </AdminContentCard>

      <ResourceFormDialog
        key={editingResource?.id ?? (resFormOpen ? "new-res" : "closed-res")}
        open={resFormOpen}
        initialResource={editingResource}
        categories={categories}
        onOpenChange={setResFormOpen}
        onSubmit={handleSubmitResource}
      />

      <ResourceCategoryFormDialog
        key={editingCategory?.id ?? (catFormOpen ? "new-rcat" : "closed-rcat")}
        open={catFormOpen}
        initialCategory={editingCategory}
        onOpenChange={setCatFormOpen}
        onSubmit={handleSubmitCategory}
      />

      <ConfirmDialog />
    </div>
  )
}
