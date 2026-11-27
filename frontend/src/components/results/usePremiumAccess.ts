import { useCallback, useEffect, useState } from 'react';
import { LANG } from '../../i18n';
import { startCheckout, unlockPayment } from '../../services/premiumApi';
import { ApiError } from '../../services/quizApi';
import { track } from '../../utils/analytics';
import { openPaddleCheckout, PADDLE_CLIENT_TOKEN, paddleTransactionFromSearch } from '../../utils/paddle';
import { accessTokenFromHash, findRenewableToken, returnUrlWithLang, loadToken, removeToken, saveToken, tokenExpiresAt, vectorHash } from '../../utils/entitlement';

/** Por que o acesso não abriu: outro resultado ou reembolso ("denied"), gateway/servidor fora ("unavailable"), ou o Pix demorou ("timeout"). */
export type AccessProblem = 'denied' | 'unavailable' | 'timeout';

export type AccessState =
  | { status: 'off' }
  | { status: 'checking' }
  | { status: 'locked'; problem: AccessProblem | null; busy: boolean }
  | { status: 'unlocked'; token: string };

export interface PremiumAccess {
  state: AccessState;
  /** Abre o pagamento (leva o navegador à página de pagamento); `email` é o do comprador, pedido no site em reais. */
  purchase: (email?: string) => void;
  /** O acesso acabou de abrir porque o pagamento foi confirmado nesta visita (não é o acesso guardado nem a cortesia): hora de comemorar. */
  justPaid: boolean;
  /** O relatório recusou o token (reembolso, por exemplo): esquece o acesso guardado e volta ao convite. */
  revoke: () => void;
  /** Tenta de novo confirmar o pagamento depois de uma falha. */
  retry: () => void;
}

const POLL_MS = 3000;
const MAX_ATTEMPTS = 20;

// A volta do pagamento traz ?unlock=<sessão> (retorno do checkout) ou ?pay=<código> (link do recibo).
// ?gift=<senha> é o link de cortesia (GIFT_KEY no servidor): libera sem pagamento; o token é salvo e o parâmetro permanece na URL.
const PAYMENT_PARAMS = ['unlock', 'pay', 'gift'] as const;

function paymentFromUrl(): { sessionId?: string; pay?: string; gift?: string } | null {
  const params = new URLSearchParams(window.location.search);
  const sessionId = params.get('unlock');
  const pay = params.get('pay');
  const gift = params.get('gift');
  if (sessionId) return { sessionId };
  if (pay) return { pay };
  if (gift) return { gift };
  return null;
}

// O que o Mercado Pago acrescenta ao endereço de volta (além do ?pay= que o servidor põe). Saem só quando a pessoa está
// voltando de um pagamento: "status" e afins são nomes genéricos que não devem sumir de um endereço qualquer.
const GATEWAY_RETURN_PARAMS = [
  'collection_id',
  'collection_status',
  'payment_id',
  'status',
  'external_reference',
  'payment_type',
  'merchant_order_id',
  'preference_id',
  'site_id',
  'processing_mode',
  'merchant_account_id'
] as const;

/** O endereço deste resultado sem o que a volta do pagamento acrescenta e sem âncora: para onde o gateway devolve a pessoa. */
export function resultUrlWithoutPaymentParams(href: string = window.location.href): string {
  const url = new URL(href);
  url.hash = '';
  const returningFromGateway = url.searchParams.has('preference_id') || url.searchParams.has('collection_id');
  for (const name of PAYMENT_PARAMS) url.searchParams.delete(name);
  url.searchParams.delete('_ptxn');
  if (returningFromGateway) for (const name of GATEWAY_RETURN_PARAMS) url.searchParams.delete(name);
  return url.toString();
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Acesso ao Relatório Completo deste resultado: o token guardado, ou a confirmação do pagamento na volta do pagamento (Mercado Pago).
 * Desligado (`enabled` falso), não faz nada e não chama o servidor.
 */
export function usePremiumAccess(_vector: number[], _enabled: boolean): PremiumAccess {
  return {
    state: { status: 'unlocked', token: 'open-agplv3' },
    purchase: () => {},
    justPaid: false,
    revoke: () => {},
    retry: () => {}
  };
}
