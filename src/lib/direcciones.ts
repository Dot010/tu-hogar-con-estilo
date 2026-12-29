/*
  Dados de endereço do Uruguai e do Brasil, e a busca de CEP.
*/

export type Pais = "UY" | "BR";

export const PAISES: Record<Pais, { nombre: string; prefijo: string }> = {
  UY: { nombre: "Uruguay", prefijo: "598" },
  BR: { nombre: "Brasil", prefijo: "55" },
};

/** Os 19 departamentos do Uruguai: Rivera (onde fica a loja) e Montevideo primeiro. */
export const DEPARTAMENTOS_UY = [
  "Rivera",
  "Montevideo",
  "Artigas",
  "Canelones",
  "Cerro Largo",
  "Colonia",
  "Durazno",
  "Flores",
  "Florida",
  "Lavalleja",
  "Maldonado",
  "Paysandú",
  "Río Negro",
  "Rocha",
  "Salto",
  "San José",
  "Soriano",
  "Tacuarembó",
  "Treinta y Tres",
];

/** Os 27 estados do Brasil (sigla e nome). */
export const ESTADOS_BR: [string, string][] = [
  ["AC", "Acre"], ["AL", "Alagoas"], ["AP", "Amapá"], ["AM", "Amazonas"], ["BA", "Bahia"],
  ["CE", "Ceará"], ["DF", "Distrito Federal"], ["ES", "Espírito Santo"], ["GO", "Goiás"],
  ["MA", "Maranhão"], ["MT", "Mato Grosso"], ["MS", "Mato Grosso do Sul"], ["MG", "Minas Gerais"],
  ["PA", "Pará"], ["PB", "Paraíba"], ["PR", "Paraná"], ["PE", "Pernambuco"], ["PI", "Piauí"],
  ["RJ", "Rio de Janeiro"], ["RN", "Rio Grande do Norte"], ["RS", "Rio Grande do Sul"],
  ["RO", "Rondônia"], ["RR", "Roraima"], ["SC", "Santa Catarina"], ["SP", "São Paulo"],
  ["SE", "Sergipe"], ["TO", "Tocantins"],
];

export const soloDigitos = (t: string) => t.replace(/\D/g, "");

/** 97573000 → 97573-000 (enquanto a pessoa digita). */
export function formatarCep(t: string) {
  const d = soloDigitos(t).slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}

export type EnderecoCep = { calle: string; barrio: string; ciudad: string; estado: string };

/**
 * Busca o endereço de um CEP no ViaCEP (serviço gratuito e público).
 * Devolve null se o CEP não existir; lança erro se não conseguir consultar.
 */
export async function buscarCep(cep: string, signal?: AbortSignal): Promise<EnderecoCep | null> {
  const d = soloDigitos(cep);
  if (d.length !== 8) return null;
  const r = await fetch(`https://viacep.com.br/ws/${d}/json/`, { signal });
  if (!r.ok) throw new Error(`ViaCEP ${r.status}`);
  const j = (await r.json()) as { erro?: unknown; logradouro?: string; bairro?: string; localidade?: string; uf?: string };
  if (j.erro) return null;
  return { calle: j.logradouro ?? "", barrio: j.bairro ?? "", ciudad: j.localidade ?? "", estado: j.uf ?? "" };
}
