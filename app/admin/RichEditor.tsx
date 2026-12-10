"use client";
import { useEffect, useRef, useState } from "react";
import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { Placeholder } from "@tiptap/extensions";
import { uploadImage } from "./ImageUpload";

type Pending = { url: string; pos: number; editPos?: number };

export default function RichEditor({
  initialHTML,
  onChange,
  onBusyChange,
}: {
  initialHTML: string;
  onChange: (html: string) => void;
  onBusyChange?: (busy: boolean) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const [queue, setQueue] = useState<Pending[]>([]);
  const [alt, setAlt] = useState("");
  const [error, setError] = useState("");
  const editorRef = useRef<Editor | null>(null);

  async function uploadFiles(files: File[], pos: number) {
    setError("");
    for (const file of files.filter((f) => f.type.startsWith("image/"))) {
      setUploading((n) => n + 1);
      try {
        const url = await uploadImage(file);
        setQueue((q) => [...q, { url, pos }]);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Upload failed");
      } finally {
        setUploading((n) => n - 1);
      }
    }
  }

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true, HTMLAttributes: { rel: "noopener noreferrer" } },
      }),
      Image.configure({ inline: false, allowBase64: false }),
      Placeholder.configure({ placeholder: "여기에 강의 내용을 쓰세요…" }),
    ],
    content: initialHTML,
    editorProps: {
      attributes: { class: "prose rich-editor" },
      handlePaste: (view, event) => {
        const files = Array.from(event.clipboardData?.files ?? []);
        if (!files.some((f) => f.type.startsWith("image/"))) return false;
        event.preventDefault();
        uploadFiles(files, view.state.selection.from);
        return true;
      },
      handleDrop: (view, event) => {
        const files = Array.from((event as DragEvent).dataTransfer?.files ?? []);
        if (!files.some((f) => f.type.startsWith("image/"))) return false;
        event.preventDefault();
        const at = view.posAtCoords({ left: event.clientX, top: event.clientY });
        uploadFiles(files, at?.pos ?? view.state.selection.from);
        return true;
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });
  editorRef.current = editor;

  useEffect(() => {
    onBusyChange?.(uploading > 0 || queue.length > 0);
  }, [uploading, queue.length, onBusyChange]);

  function confirmAlt() {
    const item = queue[0];
    const text = alt.trim();
    if (!item || !text || !editor) return;
    if (item.editPos !== undefined) {
      editor.chain().focus().setNodeSelection(item.editPos).updateAttributes("image", { alt: text }).run();
    } else {
      const pos = Math.min(item.pos, editor.state.doc.content.size);
      editor.chain().focus().insertContentAt(pos, { type: "image", attrs: { src: item.url, alt: text } }).run();
    }
    setQueue((q) => q.slice(1));
    setAlt("");
  }

  function editSelectedAlt() {
    if (!editor || !editor.isActive("image")) return;
    const pos = editor.state.selection.from;
    const attrs = editor.getAttributes("image");
    setAlt(attrs.alt ?? "");
    setQueue((q) => [{ url: attrs.src, pos, editPos: pos }, ...q]);
  }

  function setLink() {
    if (!editor) return;
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("링크 주소", prev ?? "https://");
    if (url === null) return;
    if (url === "") editor.chain().focus().extendMarkRange("link").unsetLink().run();
    else editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }

  if (!editor) return <div className="rich-editor prose">Loading editor…</div>;

  const B = ({ on, label, act, title }: { on?: boolean; label: string; act: () => void; title: string }) => (
    <button type="button" title={title} className={`tb${on ? " on" : ""}`} onMouseDown={(e) => e.preventDefault()} onClick={act}>
      {label}
    </button>
  );

  return (
    <div className="editor-wrap">
      <div className="toolbar">
        <B title="Heading" label="H2" on={editor.isActive("heading", { level: 2 })} act={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} />
        <B title="Subheading" label="H3" on={editor.isActive("heading", { level: 3 })} act={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} />
        <B title="Bold" label="B" on={editor.isActive("bold")} act={() => editor.chain().focus().toggleBold().run()} />
        <B title="Italic" label="I" on={editor.isActive("italic")} act={() => editor.chain().focus().toggleItalic().run()} />
        <B title="Underline" label="U" on={editor.isActive("underline")} act={() => editor.chain().focus().toggleUnderline().run()} />
        <B title="Bullet list" label="• List" on={editor.isActive("bulletList")} act={() => editor.chain().focus().toggleBulletList().run()} />
        <B title="Numbered list" label="1. List" on={editor.isActive("orderedList")} act={() => editor.chain().focus().toggleOrderedList().run()} />
        <B title="Quote" label="❝" on={editor.isActive("blockquote")} act={() => editor.chain().focus().toggleBlockquote().run()} />
        <B title="Link" label="Link" on={editor.isActive("link")} act={setLink} />
        <B title="Divider" label="—" act={() => editor.chain().focus().setHorizontalRule().run()} />
        <B title="Insert image at cursor" label={uploading > 0 ? "올리는 중…" : "+ 이미지"} act={() => fileRef.current?.click()} />
        {editor.isActive("image") && <B title="Edit alt text" label="설명 수정" act={editSelectedAlt} />}
        <B title="Undo" label="↶" act={() => editor.chain().focus().undo().run()} />
        <B title="Redo" label="↷" act={() => editor.chain().focus().redo().run()} />
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = "";
            if (files.length) uploadFiles(files, editor.state.selection.from);
          }}
        />
      </div>

      {queue.length > 0 && (
        <div className="alt-box">
          <img src={queue[0].url} alt="" />
          <div className="alt-fields">
            <strong>
              이미지 설명 (alt){queue.length > 1 ? ` · ${queue.length - 1}개 대기 중` : ""}
            </strong>
            <span className="muted">필수예요. 구글 이미지 검색과 시각장애인 화면낭독기에 쓰여요. 예: &quot;알파벳 A~E 발음 표&quot;</span>
            <input
              autoFocus
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); confirmAlt(); } }}
              placeholder="이미지에 무엇이 있나요?"
            />
            <div className="row">
              <button type="button" onClick={confirmAlt} disabled={!alt.trim()}>
                {queue[0].editPos !== undefined ? "설명 저장" : "이미지 넣기"}
              </button>
              <button type="button" className="secondary" onClick={() => { setQueue((q) => q.slice(1)); setAlt(""); }}>
                취소
              </button>
            </div>
          </div>
        </div>
      )}

      <EditorContent editor={editor} />
      <p className="muted small">이미지를 넣을 곳에 커서를 두고 + 이미지를 누르거나, 붙여넣기/끌어놓기 하세요 (최대 4MB, 큰 사진은 자동으로 줄여요). 이미지를 클릭하면 설명을 바꿀 수 있어요.</p>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
