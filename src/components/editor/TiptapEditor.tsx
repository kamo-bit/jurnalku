"use client";

import { useEffect } from "react";
import { useEditor, useEditorState, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { Bold, Italic, Underline, Strikethrough, Heading1, Heading2, List, ListOrdered, Quote, Undo2, Redo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import "./editor.css";

export function TiptapEditor({ content, onChange, placeholder = "Mulai nulis..." }: { content: string; onChange: (html: string) => void; placeholder?: string }) {
    const editor = useEditor({
        extensions: [StarterKit, Placeholder.configure({ placeholder })],
        content,
        onUpdate: ({ editor }) => onChange(editor.getHTML()),
        editorProps: { attributes: { class: "reading-content min-h-[340px] outline-none sm:min-h-[400px]", role: "textbox", "aria-label": "Isi jurnal", "aria-multiline": "true" } },
        immediatelyRender: false,
    });
    const state = useEditorState({ editor, selector: ({ editor }) => ({
        bold: editor?.isActive("bold"), italic: editor?.isActive("italic"), underline: editor?.isActive("underline"), strike: editor?.isActive("strike"),
        heading1: editor?.isActive("heading", { level: 1 }), heading2: editor?.isActive("heading", { level: 2 }),
        bulletList: editor?.isActive("bulletList"), orderedList: editor?.isActive("orderedList"), blockquote: editor?.isActive("blockquote"),
    }) });
    useEffect(() => {
        if (editor && editor.getHTML() !== content) editor.commands.setContent(content, { emitUpdate: false });
    }, [content, editor]);
    if (!editor) return <div className="min-h-[430px] px-9 pt-8 text-sm text-muted-foreground" role="status">Siapin tempat nulis dulu...</div>;

    const buttons = [
        { title: "Tebal", icon: Bold, active: state?.bold, action: () => editor.chain().focus().toggleBold().run() },
        { title: "Miring", icon: Italic, active: state?.italic, action: () => editor.chain().focus().toggleItalic().run() },
        { title: "Garis bawah", icon: Underline, active: state?.underline, action: () => editor.chain().focus().toggleUnderline().run() },
        { title: "Coret", icon: Strikethrough, active: state?.strike, action: () => editor.chain().focus().toggleStrike().run() },
        { title: "Judul besar", icon: Heading1, active: state?.heading1, action: () => editor.chain().focus().toggleHeading({ level: 1 }).run() },
        { title: "Subjudul", icon: Heading2, active: state?.heading2, action: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
        { title: "Daftar", icon: List, active: state?.bulletList, action: () => editor.chain().focus().toggleBulletList().run() },
        { title: "Daftar bernomor", icon: ListOrdered, active: state?.orderedList, action: () => editor.chain().focus().toggleOrderedList().run() },
        { title: "Kutipan", icon: Quote, active: state?.blockquote, action: () => editor.chain().focus().toggleBlockquote().run() },
    ];
    return <>
        <div role="group" aria-label="Format tulisan" className="mx-4 mt-5 flex flex-wrap items-center gap-0.5 border-y py-1.5 sm:mx-8">
            {buttons.map(({ title, icon: Icon, active, action }) => <Button key={title} type="button" variant="ghost" size="icon" title={title} aria-label={title} aria-pressed={Boolean(active)} onClick={action} className={cn("size-11 text-muted-foreground", active && "bg-secondary text-secondary-foreground")}><Icon className="size-4" /></Button>)}
            <span className="mx-1 h-5 w-px bg-border" />
            <Button type="button" variant="ghost" size="icon" className="size-11 text-muted-foreground" title="Urungkan" aria-label="Urungkan" onClick={() => editor.chain().focus().undo().run()}><Undo2 className="size-4" /></Button>
            <Button type="button" variant="ghost" size="icon" className="size-11 text-muted-foreground" title="Ulangi" aria-label="Ulangi" onClick={() => editor.chain().focus().redo().run()}><Redo2 className="size-4" /></Button>
        </div>
        <EditorContent editor={editor} className="px-5 py-7 sm:px-9" />
    </>;
}
