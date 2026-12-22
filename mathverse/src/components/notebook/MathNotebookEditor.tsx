import React, { useEffect, useRef, useState } from 'react';
import { EditorContent, useEditor, NodeViewWrapper, ReactNodeViewRenderer } from '@tiptap/react';
import type { NodeViewProps } from '@tiptap/react';
import { Node, mergeAttributes } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Highlight from '@tiptap/extension-highlight';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import {
  Bold,
  Heading2,
  Highlighter,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  Quote,
  Sigma,
  Table2,
  Undo2,
  Redo2,
  Code,
} from 'lucide-react';
import { renderLatex } from '../../lib/katex';
import { Button, Modal } from '../ui';

// Custom Tiptap React NodeView for inline & display LaTeX equations
const MathNodeView: React.FC<NodeViewProps> = ({ node, updateAttributes }) => {
  const latex = String(node.attrs.latex ?? '');
  const display = Boolean(node.attrs.display);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(latex);

  const handleSave = () => {
    updateAttributes({ latex: draft.trim() || 'x' });
    setEditing(false);
  };

  return (
    <NodeViewWrapper as={display ? 'div' : 'span'} className={display ? 'my-2 block' : 'inline'}>
      <span
        contentEditable={false}
        onClick={() => {
          setDraft(latex);
          setEditing(true);
        }}
        title="Click to edit LaTeX equation"
        className={display ? 'mv-math-node-display' : 'mv-math-node'}
        dangerouslySetInnerHTML={{ __html: renderLatex(latex || '\\text{?}', display) }}
      />
      <Modal
        open={editing}
        onClose={() => setEditing(false)}
        title="Edit LaTeX Equation"
        subtitle="Preview updates live with KaTeX."
      >
        <div className="space-y-4">
          <textarea
            className="mv-input font-mono-math min-h-[96px]"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="e.g. \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}"
          />
          <div className="rounded-[12px] border border-[var(--border)] bg-[var(--bg-subtle)] p-4 text-center overflow-x-auto">
            <span dangerouslySetInnerHTML={{ __html: renderLatex(draft || '\\text{Preview}', display) }} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
            <Button onClick={handleSave}>Update Equation</Button>
          </div>
        </div>
      </Modal>
    </NodeViewWrapper>
  );
};

export const MathEquation = Node.create({
  name: 'mathEquation',
  group: 'inline',
  inline: true,
  atom: true,

  addAttributes() {
    return {
      latex: {
        default: 'a^2 + b^2 = c^2',
        parseHTML: (el) => el.getAttribute('data-latex') ?? 'x',
        renderHTML: (attrs) => ({ 'data-latex': attrs.latex }),
      },
      display: {
        default: false,
        parseHTML: (el) => el.getAttribute('data-display') === 'true',
        renderHTML: (attrs) => ({ 'data-display': attrs.display ? 'true' : 'false' }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'span[data-latex]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(MathNodeView);
  },
});

const LATEX_SNIPPETS = [
  { label: 'Fraction', code: '\\frac{a}{b}' },
  { label: 'Power', code: 'x^{n}' },
  { label: 'Root', code: '\\sqrt{x^2 + y^2}' },
  { label: 'Sum', code: '\\sum_{k=1}^{n} k = \\frac{n(n+1)}{2}' },
  { label: 'Binomial', code: '\\binom{n}{k}' },
  { label: 'Congruence', code: 'a \\equiv b \\pmod{m}' },
  { label: 'Implies', code: 'P \\implies Q' },
  { label: 'Integral', code: '\\int_0^1 x^2\\,dx' },
];

export function MathNotebookEditor({
  contentHtml,
  onChangeHtml,
  onSaveFormula,
}: {
  contentHtml: string;
  onChangeHtml: (html: string) => void;
  onSaveFormula?: (latex: string) => void;
}) {
  const [eqOpen, setEqOpen] = useState(false);
  const [eqLatex, setEqLatex] = useState('\\sum_{k=1}^{n} k = \\frac{n(n+1)}{2}');
  const [eqDisplay, setEqDisplay] = useState(true);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Highlight.configure({ multicolor: false }),
      Image.configure({ allowBase64: true }),
      Placeholder.configure({ placeholder: 'Write notes, definitions, observations, or proofs…' }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      MathEquation,
    ],
    content: contentHtml,
    onUpdate: ({ editor: ed }) => {
      onChangeHtml(ed.getHTML());
    },
  });

  // Sync editor when switching pages
  useEffect(() => {
    if (editor && contentHtml !== editor.getHTML()) {
      editor.commands.setContent(contentHtml, false);
    }
  }, [contentHtml, editor]);

  if (!editor) return null;

  const insertEquation = () => {
    if (!eqLatex.trim()) return;
    editor
      .chain()
      .focus()
      .insertContent({
        type: 'mathEquation',
        attrs: { latex: eqLatex.trim(), display: eqDisplay },
      })
      .run();
    setEqOpen(false);
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        editor.chain().focus().setImage({ src: reader.result }).run();
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const ToolBtn = ({
    onClick,
    active,
    title,
    children,
  }: {
    onClick: () => void;
    active?: boolean;
    title: string;
    children: React.ReactNode;
  }) => (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`cursor-pointer rounded-lg p-1.5 transition-colors ${
        active
          ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
          : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]'
      }`}
    >
      {children}
    </button>
  );

  return (
    <div className="mv-editor">
      {/* Toolbar */}
      <div className="no-print mb-4 flex flex-wrap items-center gap-1 rounded-[12px] border border-[var(--border)] bg-[var(--bg-subtle)] p-1.5">
        <ToolBtn title="Bold" active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()}>
          <Bold className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn title="Italic" active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <Italic className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          title="Heading"
          active={editor.isActive('heading', { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          <Heading2 className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          title="Highlight Definition"
          active={editor.isActive('highlight')}
          onClick={() => editor.chain().focus().toggleHighlight().run()}
        >
          <Highlighter className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          title="Theorem / Quote Callout"
          active={editor.isActive('blockquote')}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <Quote className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          title="Bullet List"
          active={editor.isActive('bulletList')}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          title="Numbered List"
          active={editor.isActive('orderedList')}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          title="Insert Table"
          onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
        >
          <Table2 className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn title="Inline Code" active={editor.isActive('code')} onClick={() => editor.chain().focus().toggleCode().run()}>
          <Code className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn title="Attach Image" onClick={() => fileRef.current?.click()}>
          <ImagePlus className="h-4 w-4" />
        </ToolBtn>
        <input ref={fileRef} type="file" accept="image/*" onChange={handleImageFile} className="hidden" />

        <div className="mx-1 h-5 w-px bg-[var(--border-strong)]" />

        <Button size="sm" variant="primary" onClick={() => setEqOpen(true)} className="!py-1 !px-2.5">
          <Sigma className="h-3.5 w-3.5" /> Equation
        </Button>

        <div className="ml-auto flex items-center gap-0.5">
          <ToolBtn title="Undo" onClick={() => editor.chain().focus().undo().run()}>
            <Undo2 className="h-4 w-4" />
          </ToolBtn>
          <ToolBtn title="Redo" onClick={() => editor.chain().focus().redo().run()}>
            <Redo2 className="h-4 w-4" />
          </ToolBtn>
        </div>
      </div>

      <EditorContent editor={editor} />

      <Modal
        open={eqOpen}
        onClose={() => setEqOpen(false)}
        title="Insert Mathematical Equation"
        subtitle="Type LaTeX or click a quick template below."
      >
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {LATEX_SNIPPETS.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => setEqLatex(s.code)}
                className="cursor-pointer rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--ink)]"
              >
                {s.label}
              </button>
            ))}
          </div>

          <textarea
            className="mv-input font-mono-math min-h-[96px]"
            value={eqLatex}
            onChange={(e) => setEqLatex(e.target.value)}
            placeholder="\frac{a}{b}"
          />

          <div className="flex items-center gap-4 text-sm">
            <label className="flex cursor-pointer items-center gap-2 text-[var(--ink-secondary)]">
              <input
                type="radio"
                checked={!eqDisplay}
                onChange={() => setEqDisplay(false)}
              />
              Inline inside text
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-[var(--ink-secondary)]">
              <input
                type="radio"
                checked={eqDisplay}
                onChange={() => setEqDisplay(true)}
              />
              Centered display block
            </label>
          </div>

          <div className="overflow-x-auto rounded-[12px] border border-[var(--border)] bg-[var(--bg-subtle)] p-4 text-center">
            <span dangerouslySetInnerHTML={{ __html: renderLatex(eqLatex || '\\text{Preview}', eqDisplay) }} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            {onSaveFormula ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onSaveFormula(eqLatex.trim())}
                disabled={!eqLatex.trim()}
              >
                Also save to Formula Bank
              </Button>
            ) : <span />}
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setEqOpen(false)}>Cancel</Button>
              <Button onClick={insertEquation}>Insert Equation</Button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
