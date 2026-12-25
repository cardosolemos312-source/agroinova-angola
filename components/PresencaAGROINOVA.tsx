"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

export default function PresencaAGROINOVA() {
  useEffect(() => {
    const supabase = createClient();

    let utilizadorActual: string | null = null;
    let intervalo: ReturnType<typeof setInterval> | null = null;
    let activo = true;

    async function iniciarPresenca(userId: string) {
      if (!activo || utilizadorActual === userId) return;

      if (intervalo) clearInterval(intervalo);

      utilizadorActual = userId;
      const agora = new Date().toISOString();

      const { error } = await supabase
        .from("agroia_user_presence")
        .upsert(
          {
            user_id: userId,
            started_at: agora,
            last_seen: agora,
          },
          { onConflict: "user_id" }
        );

      if (error) {
        console.error("Erro ao actualizar presença:", error.message);
      }

      intervalo = setInterval(async () => {
        if (!activo || utilizadorActual !== userId) return;

        const { error: erroHeartbeat } = await supabase
          .from("agroia_user_presence")
          .update({ last_seen: new Date().toISOString() })
          .eq("user_id", userId);

        if (erroHeartbeat) {
          console.error("Erro no heartbeat:", erroHeartbeat.message);
        }
      }, 30_000);
    }

    function terminarPresenca() {
      utilizadorActual = null;

      if (intervalo) {
        clearInterval(intervalo);
        intervalo = null;
      }
    }

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user && activo) {
        void iniciarPresenca(data.session.user.id);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((evento, session) => {
      if (evento === "SIGNED_OUT" || !session?.user) {
        terminarPresenca();
        return;
      }

      if (evento === "SIGNED_IN") {
        const userId = session.user.id;

        void supabase
          .from("agroia_login_events")
          .insert({ user_id: userId })
          .then(({ error }) => {
            if (error) {
              console.error("Erro ao registar login:", error.message);
            }
          });
      }

      if (
        evento === "SIGNED_IN" ||
        evento === "TOKEN_REFRESHED" ||
        evento === "USER_UPDATED"
      ) {
        void iniciarPresenca(session.user.id);
      }
    });

    return () => {
      activo = false;
      subscription.unsubscribe();

      if (intervalo) clearInterval(intervalo);
    };
  }, []);

  return null;
}

