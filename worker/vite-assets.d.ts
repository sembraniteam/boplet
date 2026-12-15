declare module 'virtual:assets' {
  const assets: Record<string, import('./assets.ts').SiteAsset>;
  export default assets;
}
