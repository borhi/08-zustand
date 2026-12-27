import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { fetchNotes, PER_PAGE } from "@/lib/api/notes";
import { OG_IMAGE } from "@/lib/seo";
import { NOTE_TAGS, type NoteTag } from "@/types/note";
import NotesClient from "./Notes.client";

const ALL_NOTES = "all";

const isNoteTag = (value: string): value is NoteTag =>
  (NOTE_TAGS as readonly string[]).includes(value);

// Only /notes/filter/all and /notes/filter/<known tag> exist.
const parseFilter = (slug: string[]): typeof ALL_NOTES | NoteTag => {
  const [filter] = slug;

  if (slug.length > 1 || (filter !== ALL_NOTES && !isNoteTag(filter))) {
    notFound();
  }

  return filter;
};

export async function generateMetadata({
  params,
}: PageProps<"/notes/filter/[...slug]">): Promise<Metadata> {
  const { slug } = await params;
  const filter = parseFilter(slug);

  const title =
    filter === ALL_NOTES ? "All notes | NoteHub" : `${filter} notes | NoteHub`;
  const description =
    filter === ALL_NOTES
      ? "Browse all your notes in NoteHub."
      : `Browse your NoteHub notes filtered by the "${filter}" tag.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `/notes/filter/${filter}`,
      images: [OG_IMAGE],
    },
  };
}

export default async function FilteredNotes({
  params,
}: PageProps<"/notes/filter/[...slug]">) {
  const { slug } = await params;
  const filter = parseFilter(slug);
  const tag = filter === ALL_NOTES ? undefined : filter;
  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: ["notes", tag ?? ALL_NOTES, "", 1],
    queryFn: () => fetchNotes({ page: 1, perPage: PER_PAGE, tag }),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      {/* A new tag starts a fresh list: page 1 and an empty search. */}
      <NotesClient key={filter} tag={tag} />
    </HydrationBoundary>
  );
}
