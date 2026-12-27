"use client";

import { useState, type ChangeEvent, type SyntheticEvent } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import * as Yup from "yup";
import css from "./NoteForm.module.css";
import { createNote, type CreateNoteParams } from "@/lib/api/notes";
import { useNoteStore } from "@/lib/store/noteStore";
import { NOTE_TAGS } from "@/types/note";

type NoteFormErrors = Partial<Record<keyof CreateNoteParams, string>>;

const validationSchema = Yup.object({
  title: Yup.string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(50, "Title must be at most 50 characters")
    .required("Title is required"),
  content: Yup.string()
    .defined()
    .max(500, "Content must be at most 500 characters"),
  tag: Yup.string().oneOf(NOTE_TAGS, "Invalid tag").required("Tag is required"),
});

const getErrors = (error: Yup.ValidationError): NoteFormErrors =>
  Object.fromEntries(
    error.inner.map(({ path, message }) => [path, message]),
  ) as NoteFormErrors;

export default function NoteForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { draft, setDraft, clearDraft } = useNoteStore();
  const [errors, setErrors] = useState<NoteFormErrors>({});

  const createMutation = useMutation({
    mutationFn: createNote,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
      clearDraft();
      router.back();
    },
  });

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = event.target;

    setDraft({ ...draft, [name]: value });
    setErrors({ ...errors, [name]: undefined });
  };

  const handleSubmit = async (formData: FormData) => {
    try {
      const newNote = await validationSchema.validate(
        Object.fromEntries(formData),
        { abortEarly: false },
      );

      setErrors({});
      createMutation.mutate(newNote);
    } catch (error) {
      if (!(error instanceof Yup.ValidationError)) {
        throw error;
      }

      setErrors(getErrors(error));
    }
  };

  // The draft stays in the store, so the user can finish the note later.
  const handleCancel = () => router.back();

  return (
    <form className={css.form}>
      <div className={css.formGroup}>
        <label htmlFor="title">Title</label>
        <input
          id="title"
          type="text"
          name="title"
          className={css.input}
          value={draft.title}
          onChange={handleChange}
        />
        {errors.title && <span className={css.error}>{errors.title}</span>}
      </div>

      <div className={css.formGroup}>
        <label htmlFor="content">Content</label>
        <textarea
          id="content"
          name="content"
          rows={8}
          className={css.textarea}
          value={draft.content}
          onChange={handleChange}
        />
        {errors.content && <span className={css.error}>{errors.content}</span>}
      </div>

      <div className={css.formGroup}>
        <label htmlFor="tag">Tag</label>
        <select
          id="tag"
          name="tag"
          className={css.select}
          value={draft.tag}
          onChange={handleChange}
        >
          {NOTE_TAGS.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>
        {errors.tag && <span className={css.error}>{errors.tag}</span>}
      </div>

      {createMutation.isError && (
        <span className={css.error}>
          Could not create the note, please try again.
        </span>
      )}

      <div className={css.actions}>
        <button
          type="button"
          className={css.cancelButton}
          onClick={handleCancel}
        >
          Cancel
        </button>
        <button
          type="submit"
          className={css.submitButton}
          formAction={handleSubmit}
          disabled={createMutation.isPending}
        >
          Create note
        </button>
      </div>
    </form>
  );
}
