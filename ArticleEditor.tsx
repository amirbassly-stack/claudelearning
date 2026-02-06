'use client';

import { useState, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Article } from '@/types/article';

interface ArticleEditorProps {
  article?: Article;
  onSave: (data: {
    title: string;
    category: string;
    content: string;
    tags: string[];
  }) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export default function ArticleEditor({ article, onSave, onCancel, loading }: ArticleEditorProps) {
  const [title, setTitle] = useState(article?.title || '');
  const [category, setCategory] = useState(article?.category || '');
  const [content, setContent] = useState(article?.content || '');
  const [tagsInput, setTagsInput] = useState(article?.tags?.join(', ') || '');
  const [showPreview, setShowPreview] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const tags = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    await onSave({
      title,
      category,
      content,
      tags,
    });
  };

  // Insert formatting at cursor position
  const insertFormatting = (before: string, after: string = '', placeholder: string = 'text') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    const textToInsert = selectedText || placeholder;

    const newContent =
      content.substring(0, start) +
      before + textToInsert + after +
      content.substring(end);

    setContent(newContent);

    // Set cursor position after insertion
    setTimeout(() => {
      textarea.focus();
      const newPosition = start + before.length + textToInsert.length;
      textarea.setSelectionRange(newPosition, newPosition);
    }, 0);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Title */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
          Title *
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="How to reset your password"
        />
      </div>

      {/* Category */}
      <div>
        <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
          Category
        </label>
        <input
          id="category"
          type="text"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Billing, Technical, Onboarding..."
        />
      </div>

      {/* Tags */}
      <div>
        <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-1">
          Tags
        </label>
        <input
          id="tags"
          type="text"
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="authentication, security, password (comma-separated)"
        />
      </div>

      {/* Content with Toolbar */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label htmlFor="content" className="block text-sm font-medium text-gray-700">
            Content *
          </label>
          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            {showPreview ? 'Edit' : 'Preview'}
          </button>
        </div>

        {/* Formatting Toolbar */}
        {!showPreview && (
          <div className="flex flex-wrap gap-1 p-2 bg-gray-50 border border-gray-300 rounded-t-md border-b-0">
            <button
              type="button"
              onClick={() => insertFormatting('**', '**', 'bold text')}
              className="px-3 py-1 text-sm font-bold bg-white border border-gray-300 rounded hover:bg-gray-100"
              title="Bold"
            >
              B
            </button>
            <button
              type="button"
              onClick={() => insertFormatting('*', '*', 'italic text')}
              className="px-3 py-1 text-sm italic bg-white border border-gray-300 rounded hover:bg-gray-100"
              title="Italic"
            >
              I
            </button>
            <button
              type="button"
              onClick={() => insertFormatting('~~', '~~', 'strikethrough')}
              className="px-3 py-1 text-sm line-through bg-white border border-gray-300 rounded hover:bg-gray-100"
              title="Strikethrough"
            >
              S
            </button>
            <div className="w-px bg-gray-300 mx-1"></div>
            <button
              type="button"
              onClick={() => insertFormatting('# ', '', 'Heading 1')}
              className="px-3 py-1 text-sm font-semibold bg-white border border-gray-300 rounded hover:bg-gray-100"
              title="Heading 1"
            >
              H1
            </button>
            <button
              type="button"
              onClick={() => insertFormatting('## ', '', 'Heading 2')}
              className="px-3 py-1 text-sm font-semibold bg-white border border-gray-300 rounded hover:bg-gray-100"
              title="Heading 2"
            >
              H2
            </button>
            <button
              type="button"
              onClick={() => insertFormatting('### ', '', 'Heading 3')}
              className="px-3 py-1 text-sm font-semibold bg-white border border-gray-300 rounded hover:bg-gray-100"
              title="Heading 3"
            >
              H3
            </button>
            <div className="w-px bg-gray-300 mx-1"></div>
            <button
              type="button"
              onClick={() => insertFormatting('- ', '', 'List item')}
              className="px-3 py-1 text-sm bg-white border border-gray-300 rounded hover:bg-gray-100"
              title="Bullet List"
            >
              • List
            </button>
            <button
              type="button"
              onClick={() => insertFormatting('1. ', '', 'Numbered item')}
              className="px-3 py-1 text-sm bg-white border border-gray-300 rounded hover:bg-gray-100"
              title="Numbered List"
            >
              1. List
            </button>
            <div className="w-px bg-gray-300 mx-1"></div>
            <button
              type="button"
              onClick={() => insertFormatting('[', '](url)', 'link text')}
              className="px-3 py-1 text-sm bg-white border border-gray-300 rounded hover:bg-gray-100"
              title="Link"
            >
              🔗 Link
            </button>
            <button
              type="button"
              onClick={() => insertFormatting('`', '`', 'code')}
              className="px-3 py-1 text-sm font-mono bg-white border border-gray-300 rounded hover:bg-gray-100"
              title="Inline Code"
            >
              {'</>'}
            </button>
            <button
              type="button"
              onClick={() => insertFormatting('```\n', '\n```', 'code block')}
              className="px-3 py-1 text-sm font-mono bg-white border border-gray-300 rounded hover:bg-gray-100"
              title="Code Block"
            >
              {'{...}'}
            </button>
          </div>
        )}

        {showPreview ? (
          <div className="w-full min-h-[300px] px-4 py-3 border border-gray-300 rounded-md bg-gray-50 prose max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {content || '*No content yet*'}
            </ReactMarkdown>
          </div>
        ) : (
          <textarea
            ref={textareaRef}
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            rows={12}
            className="w-full px-3 py-2 border border-gray-300 rounded-b-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
            placeholder="Write your article content here... Use the toolbar buttons for formatting!"
          />
        )}
        <p className="mt-1 text-xs text-gray-500">
          💡 Tip: Select text and click formatting buttons, or use the toolbar to insert formatting
        </p>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-4">
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
        >
          {loading ? 'Saving...' : article ? 'Update Article' : 'Create Article'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="px-6 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
