import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useEntrar } from "@/api/hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Login() {
  const [email, setEmail] = useState("");
  const [clave, setClave] = useState("");
  const { mutate, isPending, error } = useEntrar();
  const navigate = useNavigate();

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    mutate({ email, clave }, { onSuccess: () => navigate("/") });
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>SYNC Open</CardTitle>
          <CardDescription>Cada venta, del comercial a la matriculación</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={enviar} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="clave">Contraseña</Label>
              <Input
                id="clave"
                type="password"
                autoComplete="current-password"
                required
                value={clave}
                onChange={(e) => setClave(e.target.value)}
              />
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{error.message}</p>}
            <Button type="submit" className="w-full" disabled={isPending}>Entrar</Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
