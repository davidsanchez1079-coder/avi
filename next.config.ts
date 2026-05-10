import type { NextConfig } from "next";
import path from "path";
import { fileURLToPath } from "url";

/** Carpeta donde vive este next.config (el proyecto AVI), no el lockfile del directorio padre. */
const raizProyecto = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  turbopack: {
    root: raizProyecto,
  },
};

export default nextConfig;
