"use client";

import React, { useCallback } from "react";
import ReactMarkdown, { Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { ExternalLink } from "lucide-react";

const NETWORK_SETTINGS_KEY = "ha_network_settings";

interface MarkdownContentProps {
  content: string;
  className?: string;
}

export function MarkdownContent({ content, className }: MarkdownContentProps) {
  const handleInternalLink = useCallback((path: string) => {
    // Get network settings from localStorage
    let baseUrl = "";

    if (typeof window !== "undefined") {
      const settings = localStorage.getItem(NETWORK_SETTINGS_KEY);
      if (settings) {
        try {
          const { internalUrl, externalUrl } = JSON.parse(settings);
          baseUrl = internalUrl || externalUrl || "";
        } catch {
          // Invalid JSON, try fallback
        }
      }

      // Fallback to ha_url if network settings not configured
      if (!baseUrl) {
        baseUrl = localStorage.getItem("ha_url") || "";
      }
    }

    if (baseUrl) {
      window.open(`${baseUrl}${path}`, "_blank");
    }
  }, []);

  const components: Components = {
    // Links - detect internal vs external
    a: ({ href, children }) => {
      const isInternal = href?.startsWith("/");

      if (isInternal && href) {
        return (
          <button
            onClick={() => handleInternalLink(href)}
            className="text-accent hover:underline font-medium inline-flex items-center gap-1"
          >
            {children}
          </button>
        );
      }

      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent hover:underline inline-flex items-center gap-1"
        >
          {children}
          <ExternalLink className="w-3 h-3" />
        </a>
      );
    },

    // Bold text
    strong: ({ children }) => (
      <strong className="font-semibold text-text-primary">{children}</strong>
    ),

    // Emphasis/italic
    em: ({ children }) => (
      <em className="italic text-text-secondary">{children}</em>
    ),

    // Unordered lists
    ul: ({ children }) => (
      <ul className="list-disc list-inside space-y-1 mt-2 text-text-secondary">
        {children}
      </ul>
    ),

    // Ordered lists
    ol: ({ children }) => (
      <ol className="list-decimal list-inside space-y-1 mt-2 text-text-secondary">
        {children}
      </ol>
    ),

    // List items
    li: ({ children }) => (
      <li className="text-text-secondary">{children}</li>
    ),

    // Code (inline)
    code: ({ children, className }) => {
      // Check if it's a code block (has language class) vs inline
      const isBlock = className?.includes("language-");

      if (isBlock) {
        return (
          <code className="block p-3 rounded-lg bg-bg-primary text-text-secondary text-sm font-mono overflow-x-auto">
            {children}
          </code>
        );
      }

      return (
        <code className="px-1.5 py-0.5 rounded bg-bg-primary text-accent text-sm font-mono">
          {children}
        </code>
      );
    },

    // Code blocks
    pre: ({ children }) => (
      <pre className="mt-2 rounded-lg overflow-hidden">{children}</pre>
    ),

    // Paragraphs
    p: ({ children }) => (
      <p className="text-text-secondary leading-relaxed">{children}</p>
    ),

    // Headings (rarely used in notifications but good to have)
    h1: ({ children }) => (
      <h1 className="text-lg font-semibold text-text-primary mt-3 mb-1">{children}</h1>
    ),
    h2: ({ children }) => (
      <h2 className="text-base font-semibold text-text-primary mt-3 mb-1">{children}</h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-sm font-semibold text-text-primary mt-2 mb-1">{children}</h3>
    ),

    // Blockquotes
    blockquote: ({ children }) => (
      <blockquote className="border-l-2 border-accent pl-3 my-2 text-text-secondary italic">
        {children}
      </blockquote>
    ),

    // Horizontal rule
    hr: () => <hr className="my-3 border-border" />,

    // Tables (GFM)
    table: ({ children }) => (
      <div className="overflow-x-auto my-2">
        <table className="min-w-full text-sm">{children}</table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="bg-bg-primary">{children}</thead>
    ),
    tbody: ({ children }) => <tbody>{children}</tbody>,
    tr: ({ children }) => (
      <tr className="border-b border-border">{children}</tr>
    ),
    th: ({ children }) => (
      <th className="px-3 py-2 text-left font-medium text-text-primary">{children}</th>
    ),
    td: ({ children }) => (
      <td className="px-3 py-2 text-text-secondary">{children}</td>
    ),
  };

  return (
    <div className={className}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml={true}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
