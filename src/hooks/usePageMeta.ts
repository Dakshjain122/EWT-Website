import { useEffect } from 'react';

export function usePageMeta(title: string, description: string): void {
  useEffect(() => {
    document.title = title === 'The Open Book' ? "The Open Book | TCET-EWT Students' Chapter" : `${title} | The Open Book`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', description);
    }
  }, [title, description]);
}
