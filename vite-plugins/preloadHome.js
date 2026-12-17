/**
 * Vite plugin: on the homepage, fetch the Home chunk together with the main
 * bundle instead of after it. index.html serves every page, so the preload is
 * added by a small inline script that runs only on "/".
 */
export default function preloadHome() {
  return {
    name: 'preload-home',
    transformIndexHtml: {
      order: 'post',
      handler(_html, { bundle }) {
        const home = Object.values(bundle || {}).find(
          (file) => file.type === 'chunk' && file.facadeModuleId?.replace(/\\/g, '/').endsWith('/src/components/Home.jsx')
        );
        if (!home) return undefined;
        const code = `if(location.pathname==='/'){var l=document.createElement('link');l.rel='modulepreload';l.href='/${home.fileName}';document.head.appendChild(l)}`;
        return [{ tag: 'script', children: code, injectTo: 'head-prepend' }];
      },
    },
  };
}
