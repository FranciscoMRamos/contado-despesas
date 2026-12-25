import type { Cents } from './types';

/** Moeda em que as taxas são expressas e a única que existia até à versão 1.2. */
export const BASE = 'EUR';

/** Códigos ISO 4217 das moedas em uso para as quais as fontes publicam taxas. */
export const CURRENCIES: readonly string[] = [
  'AED AFN ALL AMD AOA ARS AUD AWG AZN BAM BBD BDT BGN BHD BIF BMD BND BOB BRL BSD BTN BWP BYN BZD CAD CDF CHF CLP CNY COP CRC CUP',
  'CVE CZK DJF DKK DOP DZD EGP ERN ETB EUR FJD FKP GBP GEL GHS GIP GMD GNF GTQ GYD HKD HNL HTG HUF IDR ILS INR IQD IRR ISK JMD JOD',
  'JPY KES KGS KHR KMF KPW KRW KWD KYD KZT LAK LBP LKR LRD LSL LYD MAD MDL MGA MKD MMK MNT MOP MRU MUR MVR MWK MXN MYR MZN NAD NGN',
  'NIO NOK NPR NZD OMR PAB PEN PGK PHP PKR PLN PYG QAR RON RSD RUB RWF SAR SBD SCR SDG SEK SGD SHP SLE SOS SRD SSP STN SVC SYP SZL',
  'THB TJS TMT TND TOP TRY TTD TWD TZS UAH UGX USD UYU UZS VES VND VUV WST XAF XCD XCG XOF XPF YER ZAR ZMW ZWG',
].join(' ').split(' ');

const known = new Set(CURRENCIES);
export const isCurrency = (code: unknown): code is string => typeof code === 'string' && known.has(code);

/*
 * Casas decimais segundo a ISO 4217. Estão fixas aqui, e não no Intl, porque os
 * valores guardados dependem delas e têm de significar o mesmo em qualquer aparelho.
 */
const NO_DECIMALS = new Set('BIF CLP DJF GNF ISK JPY KMF KRW PYG RWF UGX VND VUV XAF XOF XPF'.split(' '));
const THREE_DECIMALS = new Set('BHD IQD JOD KWD LYD OMR TND'.split(' '));
export const digitsOf = (code: string): number => (NO_DECIMALS.has(code) ? 0 : THREE_DECIMALS.has(code) ? 3 : 2);

/** Quantas unidades mínimas (cêntimos) tem uma unidade da moeda. */
export const unitOf = (code: string): number => 10 ** digitsOf(code);
export const toMinor = (units: number, code: string): Cents => Math.round(units * unitOf(code));
