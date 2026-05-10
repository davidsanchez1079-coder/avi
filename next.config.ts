import type { NextConfig } from "next";

/** Next 16.2 aún tipa NextConfig sin `serverActions`; el límite por defecto de acciones es ~1MB. Archivos grandes: comprimir o subir en otra fase. */
const nextConfig: NextConfig = {};

export default nextConfig;
