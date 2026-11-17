import { useEffect, useRef } from 'react';
import igv from 'igv';

export default function IgvBrowser({ sequence, header }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const containerNode = containerRef.current;
    if (!containerNode || !sequence) return;

    // Reset container DOM để đảm bảo luôn bắt đầu từ số 0
    containerNode.innerHTML = '';
    const igvContainer = document.createElement('div');
    containerNode.appendChild(igvContainer);

    let isMounted = true;
    let browserInstance = null;
    let blobUrl = null;

    const init = async () => {
      // HACK: Trì hoãn 50ms để bypass cơ chế unmount/remount chớp nhoáng của React StrictMode
      // Nếu StrictMode unmount component, isMounted sẽ thành false trước khi setTimeout kết thúc!
      await new Promise(resolve => setTimeout(resolve, 50));
      if (!isMounted) return;

      const fastaHeader = header || '>Sequence';
      const fastaContent = `${fastaHeader}\n${sequence}`;
      const blob = new Blob([fastaContent], { type: 'text/plain' });
      blobUrl = URL.createObjectURL(blob);

      const options = {
        reference: {
          id: 'Custom_Sequence',
          name: 'Custom Sequence',
          fastaURL: blobUrl,
          indexed: false
        },
        showNavigation: true,
        showRuler: true,
        tracks: []
      };

      try {
        const browser = await igv.createBrowser(igvContainer, options);
        if (!isMounted) {
          igv.removeBrowser(browser);
        } else {
          browserInstance = browser;
        }
      } catch {
        if (isMounted) {
          igvContainer.replaceChildren();
        }
      }
    };

    init();

    return () => {
      isMounted = false;
      if (browserInstance) {
        igv.removeBrowser(browserInstance);
      } else {
        igv.removeAllBrowsers();
      }
      
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
      }
      
      if (containerNode) {
        containerNode.innerHTML = '';
      }
    };
  }, [sequence, header]);

  return (
    <div className="bg-white rounded-xl shadow-inner border border-gray-200 overflow-hidden mt-4 relative z-0">
      <div ref={containerRef} className="w-full"></div>
    </div>
  );
}
