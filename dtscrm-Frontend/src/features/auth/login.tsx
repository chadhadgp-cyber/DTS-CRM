import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { Field, Input } from "../../components/ui/Input";
import { useToast } from "../../components/ui/Toast";
import { useAuth } from "../../lib/auth";

export default function LoginPage() {
  const { user, isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  if (isAuthenticated && user) {
    return <Navigate to={user.role === "superadmin" ? "/superadmin" : "/"} replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Veuillez remplir tous les champs.");
      return;
    }
    setLoading(true);
    try {
      const logged = await login(email, password);
      toast.success(`Bienvenue, ${logged.name} !`);
      navigate(logged.role === "superadmin" ? "/superadmin" : "/", { replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-navy p-5 relative overflow-hidden">
      {/* Décor d'arrière-plan */}
      <div className="absolute inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 20%, #00B4D8 0%, transparent 40%), radial-gradient(circle at 80% 80%, #F0A500 0%, transparent 40%)",
        }}
      />

      <div className="w-full max-w-[400px] bg-white rounded-2xl shadow-elevated p-8 relative">
        <div className="flex flex-col items-center mb-7">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal to-gold flex items-center justify-center text-2xl mb-4">
            ✈️
          </div>
          <h1 className="font-display text-2xl font-bold text-navy">
            DTS<span className="text-gold">CRM</span>
          </h1>
          <p className="text-[13px] text-muted mt-1">Connectez-vous à votre espace</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Field label="Email" required>
            <Input
              type="email"
              placeholder="vous@dtscrm.tn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </Field>

          <Field label="Mot de passe" required>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-navy bg-transparent border-none cursor-pointer"
                aria-label={showPassword ? "Masquer" : "Afficher"}
              >
                <i className={showPassword ? "fas fa-eye-slash" : "fas fa-eye"} />
              </button>
            </div>
          </Field>

          <Button type="submit" icon="fa-sign-in-alt" disabled={loading} className="w-full justify-center mt-1">
            {loading ? "Connexion…" : "Se connecter"}
          </Button>
        </form>

        <p className="text-center text-[11.5px] text-muted mt-6">
          DTS CRM — Espace réservé aux utilisateurs autorisés
        </p>
      </div>
    </div>
  );
}
