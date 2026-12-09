import { useMutation, useQueryClient } from '@tanstack/react-query';
import { post } from './api';
import { toast } from './toast';

/** Commandes vanne : crée une ligne `commandes` (en_attente) lue par le script Python. */
export function useArroser() {
  const qc = useQueryClient();
  const send = useMutation({
    mutationFn: (type: 'ouvrir' | 'fermer') => post('/commandes', { type }),
    onSuccess: (_d, type) => {
      toast(type === 'ouvrir' ? 'Commande envoyée — la vanne s’ouvre dans quelques secondes' : 'Ordre de fermeture envoyé', 'ok');
      [800, 3000, 6000].forEach((ms) => setTimeout(() => { qc.invalidateQueries({ queryKey: ['arrosages'] }); qc.invalidateQueries({ queryKey: ['dernier'] }); }, ms));
    },
    onError: (e: Error) => toast(`Échec : ${e.message}`, 'err'),
  });
  return { open: () => send.mutate('ouvrir'), close: () => send.mutate('fermer'), pending: send.isPending };
}
