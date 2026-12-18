import { defineRelations } from "drizzle-orm"

import * as schema from "./index"

export const relations = defineRelations(schema, (r) => ({
  categories: {
    posts: r.many.posts({
      from: r.categories.id.through(r.postCategories.categoryId),
      to: r.posts.id.through(r.postCategories.postId),
    }),
  },
  tags: {
    posts: r.many.posts({
      from: r.tags.id.through(r.postTags.tagId),
      to: r.posts.id.through(r.postTags.postId),
    }),
  },
  postGroups: {
    posts: r.many.posts({
      from: r.postGroups.id,
      to: r.posts.groupId,
    }),
  },
  posts: {
    group: r.one.postGroups({
      from: r.posts.groupId,
      to: r.postGroups.id,
    }),
    author: r.one.user({
      from: r.posts.authorId,
      to: r.user.id,
    }),
    categories: r.many.categories(),
    tags: r.many.tags(),
  },
  mediaFolders: {
    assets: r.many.mediaAssets({
      from: r.mediaFolders.id,
      to: r.mediaAssets.folderId,
    }),
  },
  mediaAssets: {
    folder: r.one.mediaFolders({
      from: r.mediaAssets.folderId,
      to: r.mediaFolders.id,
    }),
  },
  resourceCategories: {
    resources: r.many.resources({
      from: r.resourceCategories.id,
      to: r.resources.categoryId,
    }),
  },
  resources: {
    category: r.one.resourceCategories({
      from: r.resources.categoryId,
      to: r.resourceCategories.id,
    }),
  },
}))
