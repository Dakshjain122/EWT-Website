import { useEffect } from 'react';

export function usePageMeta(title: string, description: string): void {
  useEffect(() => {
    document.title =
      title === 'The Open Book' || title === 'EWT TCET'
        ? 'EWT TCET · Extension Work Team'
        : `${title} | EWT TCET`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', description);
    }
  }, [title, description]);
}
