import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId, sanityConfigurado } from "./env";

/** Cliente só de leitura. Sem CDN, para o site pegar a mudança logo depois do webhook (o Next já guarda em cache). */
export const client = sanityConfigurado
  ? createClient({ projectId, dataset, apiVersion, useCdn: false, perspective: "published" })
  : null;
