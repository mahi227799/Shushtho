/** Static export only: no API routes, no server actions, no server rendering at runtime.
 *  `next build` writes plain HTML/CSS/JS to ./out, which any static host can serve. */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};
export default nextConfig;
