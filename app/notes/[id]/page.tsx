import { cache } from "react";
import type { Metadata } from "next";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { fetchNoteById } from "@/lib/api/notes";
import { OG_IMAGE } from "@/lib/seo";
import NoteDetailsClient from "./NoteDetails.client";

// One request per page view, shared by the metadata and the page itself.
const getNote = cache(fetchNoteById);

const DESCRIPTION_LENGTH = 100;

export async function generateMetadata({
  params,
}: PageProps<"/notes/[id]">): Promise<Metadata> {
  const { id } = await params;
  // A failed request is reported by the page, not by its metadata.
  const note = await getNote(id).catch(() => null);

  const title = note ? `${note.title} | NoteHub` : "Note details | NoteHub";
  const description =
    note?.content.slice(0, DESCRIPTION_LENGTH) || "Note details in NoteHub.";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `/notes/${id}`,
      images: [OG_IMAGE],
    },
  };
}

export default async function NoteDetails({
  params,
}: PageProps<"/notes/[id]">) {
  const { id } = await params;
  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: ["note", id],
    queryFn: () => getNote(id),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NoteDetailsClient />
    </HydrationBoundary>
  );
}
