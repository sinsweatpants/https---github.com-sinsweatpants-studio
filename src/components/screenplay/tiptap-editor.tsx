'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Button } from "@/components/ui/button"
import { Save, Download, Bold, Italic, List, ListOrdered, Type } from "lucide-react"
import { parseAndFormat } from "@/lib/screenplay-parser"

interface TiptapEditorProps {
  content: string
  onContentChange: (content: string) => void
}

export default function TiptapEditor({ content, onContentChange }: TiptapEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: content || `
      <div class="basmala">بسم الله الرحمن الرحيم</div>
      
      <div class="scene-header-container">
        <div class="scene-header-top-line">
          <span class="scene-header-1">مشهد 1</span>
          <span class="scene-header-2">ليل - داخلي</span>
        </div>
        <div class="scene-header-3">شقة هند في بيروت</div>
      </div>
      
      <p class="action">ترقد هند على السرير وهي تنظر إلى السقف. الغرفة مضاءة بنور خافت.</p>
      
      <div class="dialogue-block">
        <div class="character-name">هند</div>
        <div class="parenthetical">(هامسة لنفسها)</div>
        <div class="dialogue-text">لا أستطيع النوم...</div>
      </div>
    `,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: 'screenplay-container editor-container focus:outline-none',
        dir: 'rtl'
      },
    },
    onUpdate: ({ editor }) => {
      const text = editor.getText()
      const formattedHTML = parseAndFormat(text)
      onContentChange(text)
      
      // Apply formatting after a short delay to avoid conflicts
      setTimeout(() => {
        if (editor.getHTML() !== formattedHTML) {
          editor.commands.setContent(formattedHTML, false)
        }
      }, 100)
    },
  })

  if (!editor) {
    return null
  }

  return (
    <div className="w-full">
      {/* Toolbar */}
      <div className="toolbar flex items-center justify-between bg-card border border-border rounded-t-lg px-4 py-3">
        <div className="flex items-center space-x-2 space-x-reverse">
          <Button
            variant={editor.isActive('bold') ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            <Bold className="w-4 h-4" />
          </Button>
          <Button
            variant={editor.isActive('italic') ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            <Italic className="w-4 h-4" />
          </Button>
          <Button
            variant={editor.isActive('bulletList') ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            <List className="w-4 h-4" />
          </Button>
          <Button
            variant={editor.isActive('orderedList') ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              const text = editor.getText()
              const formatted = parseAndFormat(text)
              editor.commands.setContent(formatted)
            }}
          >
            <Type className="w-4 h-4" />
            <span className="mr-2">تنسيق</span>
          </Button>
        </div>
        
        <div className="flex items-center space-x-2 space-x-reverse">
          <Button size="sm" variant="outline">
            <Save className="w-4 h-4 ml-1" />
            حفظ
          </Button>
          <Button size="sm" variant="outline">
            <Download className="w-4 h-4 ml-1" />
            تصدير
          </Button>
        </div>
      </div>

      {/* Editor */}
      <div className="screenplay-pages-container border border-t-0 rounded-b-lg">
        <div className="page">
          <div className="page-content">
            <EditorContent editor={editor} />
          </div>
          <div className="page-footer">1</div>
        </div>
      </div>
    </div>
  )
}