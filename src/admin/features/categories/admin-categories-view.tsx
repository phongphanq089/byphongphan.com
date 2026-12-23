import {
  type PaginationState,
  type RowSelectionState,
  type SortingState,
  useTable,
} from "@tanstack/react-table"
import {
  FolderTree,
  Hash,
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

import { createCategoryColumns, createTagColumns } from "./columns"
import { CategoryFormDialog } from "./components/category-form-dialog"
import { TagFormDialog } from "./components/tag-form-dialog"
import { TaxonomyLoadingSkeleton } from "./components/taxonomy-loading-skeleton"
import { TaxonomyStatsStrip } from "./components/taxonomy-stats-strip"
import { TaxonomyToolbar } from "./components/taxonomy-toolbar"
import { taxonomyTableFeatures } from "./table-config"
import type {
  AdminCategoryWithCount,
  AdminTagWithCount,
  CategoryFormValues,
  TagFormValues,
  TaxonomyTab,
} from "./types"
import {
  useCategoriesPageQuery,
  useCreateCategoryMutation,
  useCreateTagMutation,
  useDeleteCategoriesMutation,
  useDeleteTagsMutation,
  useTagsPageQuery,
  useUpdateCategoryMutation,
  useUpdateTagMutation,
} from "./use-categories"

function mapTaxonomySort(sorting: SortingState): {
  sortBy: "title" | "postsCount" | "createdAt" | "updatedAt"
  sortDir: "asc" | "desc"
} {
  const first = sorting[0]
  if (!first) return { sortBy: "postsCount", sortDir: "desc" }
  const sortDir = first.desc ? "desc" : "asc"
  if (first.id === "title") return { sortBy: "title", sortDir }
  if (first.id === "createdAt") return { sortBy: "createdAt", sortDir }
  if (first.id === "updatedAt") return { sortBy: "updatedAt", sortDir }
  return { sortBy: "postsCount", sortDir }
}

export function AdminCategoriesView() {
  const [activeTab, setActiveTab] = useState<TaxonomyTab>("categories")
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounce(search, 300)

  // Category table state
  const [catSorting, setCatSorting] = useState<SortingState>([
    { id: "postsCount", desc: true },
  ])
  const [catPagination, setCatPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: DEFAULT_ADMIN_PAGE_SIZE,
  })
  const [catSelection, setCatSelection] = useState<RowSelectionState>({})

  // Tag table state
  const [tagSorting, setTagSorting] = useState<SortingState>([
    { id: "postsCount", desc: true },
  ])
  const [tagPagination, setTagPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: DEFAULT_ADMIN_PAGE_SIZE,
  })
  const [tagSelection, setTagSelection] = useState<RowSelectionState>({})

  const catSort = useMemo(() => mapTaxonomySort(catSorting), [catSorting])
  const tagSort = useMemo(() => mapTaxonomySort(tagSorting), [tagSorting])

  const catQuery = useCategoriesPageQuery({
    page: catPagination.pageIndex + 1,
    pageSize: catPagination.pageSize,
    search: debouncedSearch.trim(),
    sortBy: catSort.sortBy,
    sortDir: catSort.sortDir,
  })
  const tagQuery = useTagsPageQuery({
    page: tagPagination.pageIndex + 1,
    pageSize: tagPagination.pageSize,
    search: debouncedSearch.trim(),
    sortBy: tagSort.sortBy,
    sortDir: tagSort.sortDir,
  })

  const isPending = catQuery.isPending && tagQuery.isPending
  const isFetching = catQuery.isFetching || tagQuery.isFetching
  const isError = catQuery.isError || tagQuery.isError
  const error = catQuery.error ?? tagQuery.error
  const refetch = async () => {
    await Promise.all([catQuery.refetch(), tagQuery.refetch()])
  }

  const createCategoryMutation = useCreateCategoryMutation()
  const updateCategoryMutation = useUpdateCategoryMutation()
  const deleteCategoriesMutation = useDeleteCategoriesMutation()
  const createTagMutation = useCreateTagMutation()
  const updateTagMutation = useUpdateTagMutation()
  const deleteTagsMutation = useDeleteTagsMutation()

  const categories = useMemo(
    () => catQuery.data?.items ?? [],
    [catQuery.data?.items]
  )
  const tags = useMemo(() => tagQuery.data?.items ?? [], [tagQuery.data?.items])
  const stats = catQuery.data?.stats ?? tagQuery.data?.stats
  const totalFilteredCats = catQuery.data?.pagination.total ?? 0
  const totalFilteredTags = tagQuery.data?.pagination.total ?? 0
  const totalUnfilteredCats = stats?.categoriesCount ?? 0
  const totalUnfilteredTags = stats?.tagsCount ?? 0

  // Dialog states
  const [catFormOpen, setCatFormOpen] = useState(false)
  const [editingCategory, setEditingCategory] =
    useState<AdminCategoryWithCount | null>(null)
  const [tagFormOpen, setTagFormOpen] = useState(false)
  const [editingTag, setEditingTag] = useState<AdminTagWithCount | null>(null)

  const { confirm, ConfirmDialog } = useAdminConfirm()

  const handleOpenCreate = () => {
    if (activeTab === "categories") {
      setEditingCategory(null)
      setCatFormOpen(true)
    } else {
      setEditingTag(null)
      setTagFormOpen(true)
    }
  }

  const handleDeleteCategory = useCallback(
    async (category: AdminCategoryWithCount) => {
      const confirmed = await confirm({
        title: "Delete category?",
        description:
          category.postsCount > 0
            ? `"${category.title}" is currently linked to ${category.postsCount} articles. Deleting it will remove those associations.`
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
            description: "Category has been removed.",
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

  const handleDeleteTag = useCallback(
    async (tag: AdminTagWithCount) => {
      const confirmed = await confirm({
        title: "Delete tag?",
        description:
          tag.postsCount > 0
            ? `"#${tag.title}" is currently used on ${tag.postsCount} articles. Deleting it will unlink it from those articles.`
            : `This will permanently remove "#${tag.title}".`,
        variant: "destructive",
        confirmText: "Delete Tag",
        cancelText: "Cancel",
      })
      if (!confirmed) return

      const deleted = await macToast.promise(
        deleteTagsMutation.mutateAsync([tag.id]),
        {
          loading: {
            title: "Deleting Tag...",
            subtitle: `#${tag.title}`,
            description: "Removing tag from Neon DB.",
          },
          success: {
            title: "Tag Deleted",
            subtitle: `#${tag.title}`,
            description: "Tag has been removed.",
          },
          error: (err) => ({
            title: "Delete Failed",
            subtitle: `#${tag.title}`,
            description:
              err instanceof Error ? err.message : "Could not delete tag.",
          }),
        }
      )

      if (!deleted) return

      setTagSelection((prev) => {
        if (!prev[tag.id]) return prev
        const next = { ...prev }
        delete next[tag.id]
        return next
      })
    },
    [confirm, deleteTagsMutation]
  )

  const categoryColumns = useMemo(
    () =>
      createCategoryColumns({
        onEdit: (cat) => {
          setEditingCategory(cat)
          setCatFormOpen(true)
        },
        onDelete: (cat) => void handleDeleteCategory(cat),
      }),
    [handleDeleteCategory]
  )

  const tagColumns = useMemo(
    () =>
      createTagColumns({
        onEdit: (tag) => {
          setEditingTag(tag)
          setTagFormOpen(true)
        },
        onDelete: (tag) => void handleDeleteTag(tag),
      }),
    [handleDeleteTag]
  )

  const categoryTable = useTable({
    features: taxonomyTableFeatures,
    columns: categoryColumns,
    data: categories,
    rowCount: totalFilteredCats,
    manualPagination: true,
    manualSorting: true,
    getRowId: (row) => row.id,
    enableRowSelection: true,
    state: {
      sorting: catSorting,
      pagination: catPagination,
      rowSelection: catSelection,
    },
    onSortingChange: (updater) => {
      setCatSorting(updater)
      setCatPagination((prev) => ({ ...prev, pageIndex: 0 }))
    },
    onPaginationChange: setCatPagination,
    onRowSelectionChange: setCatSelection,
  })

  const tagTable = useTable({
    features: taxonomyTableFeatures,
    columns: tagColumns,
    data: tags,
    rowCount: totalFilteredTags,
    manualPagination: true,
    manualSorting: true,
    getRowId: (row) => row.id,
    enableRowSelection: true,
    state: {
      sorting: tagSorting,
      pagination: tagPagination,
      rowSelection: tagSelection,
    },
    onSortingChange: (updater) => {
      setTagSorting(updater)
      setTagPagination((prev) => ({ ...prev, pageIndex: 0 }))
    },
    onPaginationChange: setTagPagination,
    onRowSelectionChange: setTagSelection,
  })

  const handleSubmitCategory = async (
    values: CategoryFormValues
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
          description: "New category has been added.",
        },
        error: (err) => ({
          title: "Create Failed",
          subtitle: values.title,
          description:
            err instanceof Error ? err.message : "Could not create category.",
        }),
      }
    )
    if (created) {
      setCatPagination((prev) => ({ ...prev, pageIndex: 0 }))
    }
    return Boolean(created)
  }

  const handleSubmitTag = async (values: TagFormValues): Promise<boolean> => {
    if (editingTag) {
      const updated = await macToast.promise(
        updateTagMutation.mutateAsync({
          id: editingTag.id,
          ...values,
        }),
        {
          loading: {
            title: "Updating Tag...",
            subtitle: `#${values.title}`,
            description: "Saving tag changes to Neon DB.",
          },
          success: {
            title: "Tag Updated",
            subtitle: `#${values.title}`,
            description: "Tag has been updated.",
          },
          error: (err) => ({
            title: "Update Failed",
            subtitle: `#${values.title}`,
            description:
              err instanceof Error ? err.message : "Could not update tag.",
          }),
        }
      )
      return Boolean(updated)
    }

    const created = await macToast.promise(
      createTagMutation.mutateAsync(values),
      {
        loading: {
          title: "Creating Tag...",
          subtitle: `#${values.title}`,
          description: "Adding tag to Neon DB.",
        },
        success: {
          title: "Tag Created",
          subtitle: `#${values.title}`,
          description: "New tag has been added.",
        },
        error: (err) => ({
          title: "Create Failed",
          subtitle: `#${values.title}`,
          description:
            err instanceof Error ? err.message : "Could not create tag.",
        }),
      }
    )
    if (created) {
      setTagPagination((prev) => ({ ...prev, pageIndex: 0 }))
    }
    return Boolean(created)
  }

  const selectedCatIds = categoryTable.getSelectedRowIds()
  const selectedTagIds = tagTable.getSelectedRowIds()

  const handleBulkDeleteCategories = async () => {
    const count = selectedCatIds.length
    if (count === 0) return
    const confirmed = await confirm({
      title: `Delete ${count} selected ${count === 1 ? "category" : "categories"}?`,
      description:
        "Selected categories will be removed and unlinked from existing articles.",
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

  const handleBulkDeleteTags = async () => {
    const count = selectedTagIds.length
    if (count === 0) return
    const confirmed = await confirm({
      title: `Delete ${count} selected ${count === 1 ? "tag" : "tags"}?`,
      description:
        "Selected tags will be removed and unlinked from existing articles.",
      variant: "destructive",
      confirmText: `Delete (${count})`,
      cancelText: "Cancel",
    })
    if (!confirmed) return

    const deleted = await macToast.promise(
      deleteTagsMutation.mutateAsync(selectedTagIds),
      {
        loading: {
          title: `Deleting ${count} tag(s)...`,
          subtitle: "Neon DB",
          description: "Removing selected tags.",
        },
        success: {
          title: "Tags Deleted",
          subtitle: `${count} removed`,
          description: "Selected tags have been deleted.",
        },
        error: (err) => ({
          title: "Bulk Delete Failed",
          subtitle: "Tags",
          description:
            err instanceof Error
              ? err.message
              : "Could not delete selected tags.",
        }),
      }
    )
    if (deleted) {
      tagTable.resetRowSelection()
    }
  }

  if (isPending) {
    return (
      <div className="flex min-h-[calc(100svh-8.5rem)] flex-1 flex-col gap-5">
        <AdminPageHeader
          title="Categories & Tags"
          description="Taxonomy management for blog articles, topic colors, and #tag filtering."
          breadcrumbs={[
            { label: "Admin", href: "/admin" },
            { label: "Content & Blog" },
            { label: "Categories" },
          ]}
        />
        <TaxonomyLoadingSkeleton />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex min-h-[calc(100svh-8.5rem)] flex-1 flex-col gap-5">
        <AdminPageHeader
          title="Categories & Tags"
          description="Taxonomy management for blog articles, topic colors, and #tag filtering."
          breadcrumbs={[
            { label: "Admin", href: "/admin" },
            { label: "Content & Blog" },
            { label: "Categories" },
          ]}
        />
        <AdminErrorState
          title="Failed to load categories and tags"
          error={error}
          isRetrying={isFetching}
          onRetry={() => void refetch()}
        />
      </div>
    )
  }

  return (
    <div className="flex min-h-[calc(100svh-8.5rem)] flex-1 flex-col gap-5">
      <AdminPageHeader
        title="Categories & Tags"
        description="Taxonomy management for blog articles, topic colors, and #tag filtering."
        breadcrumbs={[
          { label: "Admin", href: "/admin" },
          { label: "Content & Blog" },
          { label: "Categories" },
        ]}
        actions={
          <Button type="button" className="gap-2" onClick={handleOpenCreate}>
            <Plus className="size-4" />
            <span>
              {activeTab === "categories" ? "New Category" : "New Tag"}
            </span>
          </Button>
        }
      />

      <TaxonomyStatsStrip categories={categories} tags={tags} stats={stats} />

      <AdminContentCard padding="none" minHeight="min-h-0" className="flex-1">
        <TaxonomyToolbar
          activeTab={activeTab}
          categoriesCount={totalUnfilteredCats}
          tagsCount={totalUnfilteredTags}
          search={search}
          onTabChange={(tab) => {
            setActiveTab(tab)
            setCatPagination((prev) => ({ ...prev, pageIndex: 0 }))
            setTagPagination((prev) => ({ ...prev, pageIndex: 0 }))
          }}
          onSearchChange={(nextSearch) => {
            setSearch(nextSearch)
            setCatPagination((prev) => ({ ...prev, pageIndex: 0 }))
            setTagPagination((prev) => ({ ...prev, pageIndex: 0 }))
          }}
        />

        <div className="flex flex-1 flex-col px-5 py-4">
          {activeTab === "categories" ? (
            totalUnfilteredCats === 0 ? (
              <AdminEmptyState
                icon={<FolderTree className="size-6" />}
                title="No categories created"
                description="Create categories with accent colors to organize articles by domain."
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
            ) : totalFilteredCats === 0 ? (
              <AdminEmptyState
                icon={<SearchX className="size-6" />}
                title="No matching categories"
                description="Try another search keyword or clear your search filter."
                actions={
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSearch("")}
                    className="gap-1.5"
                  >
                    <RotateCcw className="size-3.5" />
                    <span>Reset search</span>
                  </Button>
                }
              />
            ) : (
              <AdminDataTable table={categoryTable} />
            )
          ) : totalUnfilteredTags === 0 ? (
            <AdminEmptyState
              icon={<Hash className="size-6" />}
              title="No tags created"
              description="Create #tags to help readers filter articles by technology or concept."
              actions={
                <Button
                  type="button"
                  className="gap-2"
                  onClick={handleOpenCreate}
                >
                  <Plus className="size-4" />
                  <span>Add first tag</span>
                </Button>
              }
            />
          ) : totalFilteredTags === 0 ? (
            <AdminEmptyState
              icon={<SearchX className="size-6" />}
              title="No matching tags"
              description="Try another search keyword or clear your search filter."
              actions={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSearch("")}
                  className="gap-1.5"
                >
                  <RotateCcw className="size-3.5" />
                  <span>Reset search</span>
                </Button>
              }
            />
          ) : (
            <AdminDataTable table={tagTable} />
          )}
        </div>

        {activeTab === "categories" && totalFilteredCats > 0 && (
          <AdminTableBottomBar
            table={categoryTable}
            selectedCount={selectedCatIds.length}
            totalRows={totalFilteredCats}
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

        {activeTab === "tags" && totalFilteredTags > 0 && (
          <AdminTableBottomBar
            table={tagTable}
            selectedCount={selectedTagIds.length}
            totalRows={totalFilteredTags}
            singularLabel="tag"
            pluralLabel="tags"
            bulkActions={
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon-sm"
                    onClick={() => void handleBulkDeleteTags()}
                    aria-label="Delete selected tags"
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

      <CategoryFormDialog
        key={editingCategory?.id ?? (catFormOpen ? "new-cat" : "closed-cat")}
        open={catFormOpen}
        initialCategory={editingCategory}
        onOpenChange={setCatFormOpen}
        onSubmit={handleSubmitCategory}
      />

      <TagFormDialog
        key={editingTag?.id ?? (tagFormOpen ? "new-tag" : "closed-tag")}
        open={tagFormOpen}
        initialTag={editingTag}
        onOpenChange={setTagFormOpen}
        onSubmit={handleSubmitTag}
      />

      <ConfirmDialog />
    </div>
  )
}
