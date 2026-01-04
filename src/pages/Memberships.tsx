import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import TelegramButton from "@/components/TelegramButton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { trpc } from "@/lib/trpc";
import { Loader2, Zap, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export default function Memberships() {
  const { user } = useAuth();

  const { data: vipLevels, isLoading: levelsLoading } = 
    trpc.vip.getLevels.useQuery();

  const { data: activeMemberships } = 
    trpc.vip.getActiveMemberships.useQuery(undefined, { enabled: !!user });

  const purchaseMutation = trpc.vip.purchaseMembership.useMutation({
    onSuccess: () => {
      toast.success("¡Membresía comprada exitosamente!");
    },
    onError: (error) => {
      toast.error(error.message || "Error al comprar membresía");
    },
  });

  const balance = parseFloat(user?.balance?.toString() || "0");
  const activeLevelIds = activeMemberships?.map(m => m.vipLevelId) || [];

  return (
    <>
      <TelegramButton />
      <DashboardLayout>
        <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Membresías VIP</h1>
          <p className="text-muted-foreground">Elige el nivel que mejor se adapte a ti</p>
        </div>

        {/* Balance Alert */}
        <Alert className="border-accent/50 bg-accent/5">
          <Zap className="h-4 w-4 text-accent" />
          <AlertDescription>
            Saldo disponible: <span className="font-bold text-accent">${balance.toFixed(2)}</span>
          </AlertDescription>
        </Alert>

        {/* VIP Levels */}
        {levelsLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-accent" />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vipLevels?.map((level) => {
              const price = parseFloat(level.price.toString());
              const dailyEarnings = parseFloat(level.dailyEarnings.toString());
              const monthlyEarnings = dailyEarnings * 30;
              const totalReturn = (dailyEarnings * 60) + price;
              const roi = ((totalReturn - price) / price * 100).toFixed(1);
              const isActive = activeLevelIds.includes(level.id);
              const canAfford = balance >= price;

              return (
                <Card 
                  key={level.id} 
                  className={`border-2 transition-all hover:shadow-lg relative ${
                    level.level === 3 
                      ? "border-accent bg-accent/5" 
                      : "border-border/50 bg-background/50"
                  }`}
                >
                  {level.level === 3 && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge className="bg-accent text-accent-foreground">Más Popular</Badge>
                    </div>
                  )}

                  {isActive && (
                    <div className="absolute -top-3 right-4">
                      <Badge className="bg-green-500 text-white">Activa</Badge>
                    </div>
                  )}

                  <CardHeader>
                    <CardTitle className="text-2xl">{level.name}</CardTitle>
                    <CardDescription>Inversión Premium</CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-6">
                    {/* Price */}
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Inversión Inicial</p>
                      <p className="text-3xl font-bold text-accent">${price.toFixed(2)}</p>
                    </div>

                    {/* Daily Earnings */}
                    <div className="space-y-2 pt-4 border-t border-border">
                      <p className="text-sm text-muted-foreground">Ganancias Diarias</p>
                      <p className="text-2xl font-bold">${dailyEarnings.toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">
                        ≈ ${monthlyEarnings.toFixed(2)}/mes
                      </p>
                    </div>

                    {/* Duration and ROI */}
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                      <div>
                        <p className="text-xs text-muted-foreground">Duración</p>
                        <p className="font-semibold">{level.durationDays} días</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">ROI Total</p>
                        <p className="font-semibold text-accent">{roi}%</p>
                      </div>
                    </div>

                    {/* Total Return */}
                    <div className="pt-4 border-t border-border space-y-2">
                      <p className="text-sm text-muted-foreground">Retorno Total (60 días)</p>
                      <p className="text-xl font-bold">${totalReturn.toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">
                        Incluye capital + ganancias
                      </p>
                    </div>

                    {/* Description */}
                    {level.description && (
                      <div className="pt-4 border-t border-border">
                        <p className="text-sm text-muted-foreground">{level.description}</p>
                      </div>
                    )}

                    {/* CTA Button */}
                    <Button 
                      className="w-full mt-6 bg-accent hover:bg-accent/90"
                      disabled={purchaseMutation.isPending || !canAfford || isActive}
                      onClick={() => purchaseMutation.mutate({ vipLevelId: level.id })}
                    >
                      {purchaseMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Comprando...
                        </>
                      ) : isActive ? (
                        "Ya Activa"
                      ) : !canAfford ? (
                        "Saldo Insuficiente"
                      ) : (
                        "Comprar Ahora"
                      )}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Info Card */}
        <Card className="border-border/50 bg-card/30">
          <CardHeader>
            <CardTitle>¿Cómo funcionan las membresías?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <div>
              <p className="font-semibold text-foreground mb-2">1. Compra una Membresía</p>
              <p>Selecciona el nivel VIP que desees y realiza la compra con tu saldo disponible.</p>
            </div>
            <div>
              <p className="font-semibold text-foreground mb-2">2. Ganancias Diarias</p>
              <p>Recibirás ganancias automáticas cada día según el nivel de tu membresía.</p>
            </div>
            <div>
              <p className="font-semibold text-foreground mb-2">3. Duración de 60 Días</p>
              <p>La membresía tiene una duración de 60 días. Después, tu capital será devuelto automáticamente.</p>
            </div>
            <div>
              <p className="font-semibold text-foreground mb-2">4. Renovación Opcional</p>
              <p>Al vencer, puedes renovar tu membresía o comprar un nivel diferente.</p>
            </div>
          </CardContent>
        </Card>
        </div>
      </DashboardLayout>
    </>
  );
}