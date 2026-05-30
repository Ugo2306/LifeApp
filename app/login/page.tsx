"use client";

import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import { signInWithMagicLink, type LoginState } from "./actions";

const initialState: LoginState = { status: "idle" };

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(
    signInWithMagicLink,
    initialState,
  );

  return (
    <main className="relative min-h-dvh flex flex-col px-6 py-12 overflow-hidden">
      <div className="relative z-10 flex-1 flex flex-col justify-end pb-6">
        <header className="space-y-3">
          <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
            LifeApp
          </p>
          <h1 className="display text-[3.5rem]">
            Welcome
            <br />
            <span className="text-primary">Back.</span>
          </h1>
          <p className="text-sm text-muted-foreground max-w-xs pt-2">
            Reçois un lien magique pour te connecter — pas de mot de passe.
          </p>
        </header>
      </div>

      <div className="relative z-10 w-full max-w-sm mx-auto space-y-3">
        <form action={formAction} className="space-y-3">
          <input
            type="email"
            name="email"
            required
            placeholder="ton@email.com"
            autoComplete="email"
            inputMode="email"
            className="w-full h-13 rounded-full card-translucent px-5 text-base outline-none focus:ring-2 focus:ring-primary placeholder:text-muted-foreground/60"
          />
          <button
            type="submit"
            disabled={pending}
            className="w-full h-13 rounded-full bg-primary text-primary-foreground font-medium disabled:opacity-60 active:scale-[0.99] transition-transform inline-flex items-center justify-center gap-2"
          >
            {pending ? (
              "Envoi…"
            ) : (
              <>
                Recevoir un lien
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {state.status === "sent" && (
          <p className="text-sm text-center text-primary animate-fade-in">
            {state.message}
          </p>
        )}
        {state.status === "error" && (
          <p className="text-sm text-center text-destructive animate-fade-in">
            {state.message}
          </p>
        )}
      </div>
    </main>
  );
}
