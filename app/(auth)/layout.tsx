/** Cartão de auth do handoff (04 · Entrar/Cadastrar, fonte LAND modal): min(440px, 100%), p 28, raio 28. */
export default function LayoutAuth({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col justify-center px-5 py-10">
      <div className="flex w-full animate-[cc-entra_320ms_var(--ease-cc)_both] flex-col gap-4 rounded-[28px] border border-line-strong bg-[radial-gradient(120%_60%_at_50%_-10%,oklch(0.55_0.13_245/0.25),transparent_60%),var(--s1)] p-7 shadow-modal max-[359px]:p-5">
        {children}
      </div>
    </main>
  );
}
