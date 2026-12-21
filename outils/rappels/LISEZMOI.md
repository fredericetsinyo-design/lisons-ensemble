# Relances du plan « Éternel, conduis-moi »

- **Android** : l'application programme elle-même ses relances (module @capacitor/local-notifications), 8 jours d'avance.
- **iPhone et navigateurs** : notifications push envoyées par Supabase.
  - Table `public.le_push_subs` (une ligne par téléphone abonné, protégée par RLS).
  - Fonction `le-rappels` (Edge Function), appelée chaque heure par la tâche pg_cron `le-rappels`.
  - Clé privée VAPID et jeton de la tâche dans le coffre Supabase (Vault) : `le_vapid_private`, `le_cron_secret`.
  - Le texte des relances vient de `plans/rappels.js` et `plans/conduis-moi-2027.json`, lus sur le site.
