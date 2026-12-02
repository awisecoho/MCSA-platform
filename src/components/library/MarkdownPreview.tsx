import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

/** Renders library markdown. Raw HTML is not rendered (react-markdown default). */
export default function MarkdownPreview({ body }: { body: string }) {
  if (!body.trim()) return <p className="text-gray-400 italic">No content yet.</p>
  return (
    <div className="prose-library text-gray-800 leading-relaxed space-y-3
      [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:mt-6 [&_h3]:font-semibold [&_h3]:mt-4
      [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-amber-700 [&_a]:underline
      [&_table]:w-full [&_table]:text-sm [&_th]:text-left [&_th]:border-b [&_th]:py-1 [&_td]:border-b [&_td]:border-gray-100 [&_td]:py-1
      [&_code]:bg-gray-100 [&_code]:px-1 [&_code]:rounded [&_blockquote]:border-l-4 [&_blockquote]:border-amber-300 [&_blockquote]:pl-3 [&_blockquote]:text-gray-600">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{body}</ReactMarkdown>
    </div>
  )
}
