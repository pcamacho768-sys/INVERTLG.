import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import TelegramButton from "@/components/TelegramButton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { Loader2, Copy, Check, Users, TrendingUp, Gift } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Referrals() {
  const { user } = useAuth();
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const { data: myCode, isLoading: codeLoading } = 
    trpc.referrals.getMyCode.useQuery(undefined, { enabled: !!user });

  const { data: referrals, isLoading: referralsLoading } = 
    trpc.referrals.getReferrals.useQuery(undefined, { enabled: !!user });

  const copyToClipboard = (text: string, type: "code" | "link") => {
    navigator.clipboard.writeText(text);
    if (type === "code") {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } else {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
    toast.success("Copiado al portapapeles");
  };

  const activeReferrals = referrals?.filter(r => r.isActive) || [];
  const totalBonusEarned = referrals?.reduce((sum, r) => sum + parseFloat(r.totalBonusEarned.toString()), 0) || 0;
  const isSuperReferrer = activeReferrals.length >= 5;

  return (
    <>
      <TelegramButton />
      <DashboardLayout>
        <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Mi Red de Referidos</h1>
          <p className="text-muted-foreground">Gana comisiones con tu red de referidos</p>
        </div>

        {/* Referral Code Section */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* My Code */}
          <Card className="border-accent/50 bg-accent/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gift className="w-5 h-5 text-accent" />
                Mi Código de Referido
              </CardTitle>
              <CardDescription>Comparte este código con tus amigos</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {codeLoading ? (
                <div className="flex justify-center py-4">
                  <Loader2 className="w-6 h-6 animate-spin text-accent" />
                </div>
              ) : myCode ? (
                <>
                  <div className="bg-background rounded-lg p-4 space-y-3">
                    <div>
                      <p className="text-xs text-muted-foreground mb-2">Código</p>
                      <div className="flex items-center gap-2">
                        <code className="flex-1 font-mono font-bold text-lg text-accent">
                          {myCode.code}
                        </code>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => copyToClipboard(myCode.code, "code")}
                        >
                          {copiedCode ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="bg-background rounded-lg p-4 space-y-3">
                    <div>
                      <p className="text-xs text-muted-foreground mb-2">Link de Referido</p>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={myCode.link}
                          readOnly
                          className="flex-1 bg-background/50 border border-border rounded px-2 py-1 text-xs font-mono text-muted-foreground"
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => copyToClipboard(myCode.link, "link")}
                        >
                          {copiedLink ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </>
              ) : null}
            </CardContent>
          </Card>

          {/* Stats */}
          <div className="space-y-4">
            <Card className={`border-2 ${isSuperReferrer ? "border-accent bg-accent/5" : "border-border/50"}`}>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Users className="w-5 h-5 text-accent" />
                  Mis Referidos
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Referidos Activos</p>
                  <p className="text-3xl font-bold text-accent">{activeReferrals.length}</p>
                  {isSuperReferrer ? (
                    <div className="mt-2 space-y-2">
                      <Badge className="bg-accent text-accent-foreground animate-pulse">
                        ¡SUPER REFERIDOR ACTIVO! ⭐
                      </Badge>
                      <p className="text-xs font-semibold text-accent">
                        ¡Felicidades! Estás ganando un 2% EXTRA sobre cada inversión de tu red.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-2 p-3 bg-accent/10 rounded-lg border border-accent/20">
                      <p className="text-xs font-bold text-accent uppercase tracking-wider mb-1">
                        Oferta Especial: Super Referidor
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Refiere a 5 personas y desbloquea un <span className="text-accent font-bold">2% EXTRA</span> de comisión por cada inversión de tus referidos.
                      </p>
                      <div className="mt-2 h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-accent transition-all duration-500" 
                          style={{ width: `${Math.min((activeReferrals.length / 5) * 100, 100)}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-right mt-1 text-muted-foreground">
                        {activeReferrals.length}/5 para el bono extra
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-green-500" />
                  Ganancias por Referidos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-green-500">${totalBonusEarned.toFixed(2)}</p>
                <p className="text-sm text-muted-foreground mt-2">Total acumulado</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Referrals List */}
        <Tabs defaultValue="active" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="active">Referidos Activos ({activeReferrals.length})</TabsTrigger>
            <TabsTrigger value="all">Todos ({referrals?.length || 0})</TabsTrigger>
          </TabsList>

          {/* Active Referrals */}
          <TabsContent value="active" className="space-y-4">
            {referralsLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-accent" />
              </div>
            ) : activeReferrals.length > 0 ? (
              <div className="grid gap-4">
                {activeReferrals.map((referral) => {
                  const totalBonus = parseFloat(referral.totalBonusEarned.toString());
                  const bonusPercentage = parseFloat(referral.bonusPercentage.toString());

                  return (
                    <Card key={referral.id} className="border-green-500/30">
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                              <Users className="w-5 h-5 text-accent" />
                            </div>
                            <div>
                              <p className="font-semibold">Usuario #{referral.referredUserId}</p>
                              <p className="text-sm text-muted-foreground">
                                Referido hace {new Date(referral.createdAt).toLocaleDateString("es-ES")}
                              </p>
                            </div>
                          </div>
                          <Badge className="bg-green-500/20 text-green-500">Activo</Badge>
                        </div>

                        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
                          <div>
                            <p className="text-xs text-muted-foreground">Comisión</p>
                            <p className="font-semibold">{bonusPercentage.toFixed(0)}%</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Ganancia Acumulada</p>
                            <p className="font-semibold text-green-500">${totalBonus.toFixed(2)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Estado</p>
                            <Badge className="bg-green-500/20 text-green-500">Activo</Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card className="border-border/50">
                <CardContent className="pt-6 text-center">
                  <p className="text-muted-foreground mb-4">No tienes referidos activos aún</p>
                  <p className="text-sm text-muted-foreground">
                    Comparte tu código de referido para empezar a ganar comisiones
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* All Referrals */}
          <TabsContent value="all" className="space-y-4">
            {referralsLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-accent" />
              </div>
            ) : referrals && referrals.length > 0 ? (
              <div className="grid gap-4">
                {referrals.map((referral) => {
                  const totalBonus = parseFloat(referral.totalBonusEarned.toString());
                  const bonusPercentage = parseFloat(referral.bonusPercentage.toString());

                  return (
                    <Card key={referral.id} className={`border-2 ${referral.isActive ? "border-green-500/30" : "border-border/50"}`}>
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              referral.isActive ? "bg-green-500/20" : "bg-muted"
                            }`}>
                              <Users className={`w-5 h-5 ${referral.isActive ? "text-green-500" : "text-muted-foreground"}`} />
                            </div>
                            <div>
                              <p className="font-semibold">Usuario #{referral.referredUserId}</p>
                              <p className="text-sm text-muted-foreground">
                                Referido hace {new Date(referral.createdAt).toLocaleDateString("es-ES")}
                              </p>
                            </div>
                          </div>
                          <Badge className={referral.isActive ? "bg-green-500/20 text-green-500" : "bg-muted text-muted-foreground"}>
                            {referral.isActive ? "Activo" : "Inactivo"}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
                          <div>
                            <p className="text-xs text-muted-foreground">Comisión</p>
                            <p className="font-semibold">{bonusPercentage.toFixed(0)}%</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Ganancia Acumulada</p>
                            <p className={`font-semibold ${referral.isActive ? "text-green-500" : "text-muted-foreground"}`}>
                              ${totalBonus.toFixed(2)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Estado</p>
                            <Badge className={referral.isActive ? "bg-green-500/20 text-green-500" : "bg-muted text-muted-foreground"}>
                              {referral.isActive ? "Activo" : "Inactivo"}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card className="border-border/50">
                <CardContent className="pt-6 text-center">
                  <p className="text-muted-foreground">No tienes referidos</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        {/* Commission Info */}
        <Card className="border-border/50 bg-accent/5">
          <CardHeader>
            <CardTitle>¿Cómo funciona el sistema de referidos?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <p className="font-semibold mb-2">Comisión Directa: 10%</p>
              <p className="text-muted-foreground">
                Ganas el 10% de cada inversión que realice tu referido en membresías VIP.
              </p>
            </div>
            <div>
              <p className="font-semibold mb-2">Comisión Super Referidor: 2% Adicional</p>
              <p className="text-muted-foreground">
                Cuando tengas 5 o más referidos activos, ganas un 2% adicional en cada inversión de tus referidos.
              </p>
            </div>
            <div>
              <p className="font-semibold mb-2">Ejemplo</p>
              <p className="text-muted-foreground">
                Si tu referido invierte $100: ganas $10 (10%). Si tienes 5+ referidos activos, ganas $12 ($10 + $2).
              </p>
            </div>
          </CardContent>
        </Card>
        </div>
      </DashboardLayout>
    </>
  );
}