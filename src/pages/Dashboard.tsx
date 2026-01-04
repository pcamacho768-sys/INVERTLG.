import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import TelegramButton from "@/components/TelegramButton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { Loader2, TrendingUp, Wallet, Gift, Clock, DollarSign, Users } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function Dashboard() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/");
    }
  }, [authLoading, isAuthenticated, navigate]);

  const { data: activeMemberships, isLoading: membershipsLoading } = 
    trpc.vip.getActiveMemberships.useQuery(undefined, { enabled: !!user });
  
  const { data: allDeposits, isLoading: depositsLoading } = 
    trpc.deposits.getUserDeposits.useQuery(undefined, { enabled: !!user });
  
  const { data: allWithdrawals, isLoading: withdrawalsLoading } = 
    trpc.withdrawals.getUserWithdrawals.useQuery(undefined, { enabled: !!user });

  if (authLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="w-8 h-8 animate-spin text-accent" />
        </div>
      </DashboardLayout>
    );
  }

  if (!user) {
    return null;
  }

  const balance = parseFloat(user.balance?.toString() || "0");
  const totalEarned = parseFloat(user.totalEarned?.toString() || "0");
  const totalDeposited = parseFloat(user.totalDeposited?.toString() || "0");

  const approvedDeposits = allDeposits?.filter(d => d.status === "approved") || [];
  const pendingDeposits = allDeposits?.filter(d => d.status === "pending") || [];
  const completedWithdrawals = allWithdrawals?.filter(w => w.status === "completed") || [];

  return (
    <>
      <TelegramButton />
      <DashboardLayout>
        <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Bienvenido de vuelta, {user.name || "Usuario"}</p>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Balance */}
          <Card className="border-border/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Saldo Disponible</CardTitle>
              <Wallet className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${balance.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">USD</p>
            </CardContent>
          </Card>

          {/* Total Earned */}
          <Card className="border-border/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ganancias Totales</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-500">${totalEarned.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">Acumuladas</p>
            </CardContent>
          </Card>

          {/* Total Deposited */}
          <Card className="border-border/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Invertido</CardTitle>
              <DollarSign className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totalDeposited.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">Total</p>
            </CardContent>
          </Card>

          {/* Active Memberships */}
          <Card className="border-border/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Membresías Activas</CardTitle>
              <Gift className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeMemberships?.length || 0}</div>
              <p className="text-xs text-muted-foreground">VIP Activas</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="memberships" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="memberships">Membresías</TabsTrigger>
            <TabsTrigger value="deposits">Depósitos</TabsTrigger>
            <TabsTrigger value="withdrawals">Retiros</TabsTrigger>
            <TabsTrigger value="actions">Acciones</TabsTrigger>
          </TabsList>

          {/* Memberships Tab */}
          <TabsContent value="memberships" className="space-y-4">
            {membershipsLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-accent" />
              </div>
            ) : activeMemberships && activeMemberships.length > 0 ? (
              <div className="grid gap-4">
                {activeMemberships.map((membership) => {
                  const expiryDate = new Date(membership.expiryDate);
                  const isExpiringSoon = expiryDate.getTime() - Date.now() < 7 * 24 * 60 * 60 * 1000;
                  const capitalAmount = parseFloat(membership.capitalAmount.toString());
                  const earned = parseFloat(membership.totalEarnedFromMembership.toString());

                  return (
                    <Card key={membership.id} className={`border-2 ${isExpiringSoon ? "border-yellow-500/50" : "border-border/50"}`}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle>VIP Nivel {membership.vipLevelId}</CardTitle>
                            <CardDescription>
                              Inversión: ${capitalAmount.toFixed(2)}
                            </CardDescription>
                          </div>
                          <div className="text-right">
                            {isExpiringSoon && (
                              <Badge variant="destructive" className="mb-2">Por Expirar</Badge>
                            )}
                            <p className="text-sm text-muted-foreground">
                              Expira en {formatDistanceToNow(expiryDate, { locale: es })}
                            </p>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <p className="text-xs text-muted-foreground">Ganancias Acumuladas</p>
                            <p className="text-lg font-semibold text-green-500">${earned.toFixed(2)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Compra</p>
                            <p className="text-sm font-medium">
                              {new Date(membership.purchaseDate).toLocaleDateString("es-ES")}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Estado</p>
                            <Badge className="bg-green-500/20 text-green-500">Activa</Badge>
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
                  <p className="text-muted-foreground mb-4">No tienes membresías activas</p>
                  <Button asChild className="bg-accent hover:bg-accent/90">
                    <a href="/memberships">Comprar Membresía</a>
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Deposits Tab */}
          <TabsContent value="deposits" className="space-y-4">
            {depositsLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-accent" />
              </div>
            ) : approvedDeposits.length > 0 || pendingDeposits.length > 0 ? (
              <div className="space-y-4">
                {pendingDeposits.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-yellow-500" />
                      Pendientes de Aprobación
                    </h3>
                    <div className="space-y-2">
                      {pendingDeposits.map((deposit) => (
                        <Card key={deposit.id} className="border-yellow-500/30">
                          <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-medium">${parseFloat(deposit.amount.toString()).toFixed(2)} {deposit.cryptoType}</p>
                                <p className="text-sm text-muted-foreground">
                                  Solicitado hace {formatDistanceToNow(new Date(deposit.createdAt), { locale: es })}
                                </p>
                              </div>
                              <Badge variant="outline" className="border-yellow-500/50 text-yellow-500">
                                Pendiente
                              </Badge>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {approvedDeposits.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">Depósitos Aprobados</h3>
                    <div className="space-y-2">
                      {approvedDeposits.map((deposit) => (
                        <Card key={deposit.id} className="border-green-500/30">
                          <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-medium">${parseFloat(deposit.amount.toString()).toFixed(2)} {deposit.cryptoType}</p>
                                <p className="text-sm text-muted-foreground">
                                  Aprobado hace {formatDistanceToNow(new Date(deposit.approvedAt || deposit.createdAt), { locale: es })}
                                </p>
                              </div>
                              <Badge className="bg-green-500/20 text-green-500">Aprobado</Badge>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Card className="border-border/50">
                <CardContent className="pt-6 text-center">
                  <p className="text-muted-foreground mb-4">No tienes depósitos registrados</p>
                  <Button asChild className="bg-accent hover:bg-accent/90">
                    <a href="/deposit">Hacer Depósito</a>
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Withdrawals Tab */}
          <TabsContent value="withdrawals" className="space-y-4">
            {withdrawalsLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-accent" />
              </div>
            ) : completedWithdrawals.length > 0 ? (
              <div className="space-y-2">
                {completedWithdrawals.map((withdrawal) => {
                  const amount = parseFloat(withdrawal.amount.toString());
                  const netAmount = parseFloat(withdrawal.netAmount.toString());
                  const commission = parseFloat(withdrawal.commission.toString());

                  return (
                    <Card key={withdrawal.id} className="border-green-500/30">
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">${netAmount.toFixed(2)} {withdrawal.cryptoType}</p>
                            <p className="text-xs text-muted-foreground">
                              Solicitado: ${amount.toFixed(2)} | Comisión: ${commission.toFixed(2)} (15%)
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Procesado hace {formatDistanceToNow(new Date(withdrawal.processedAt || withdrawal.createdAt), { locale: es })}
                            </p>
                          </div>
                          <Badge className="bg-green-500/20 text-green-500">Completado</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card className="border-border/50">
                <CardContent className="pt-6 text-center">
                  <p className="text-muted-foreground mb-4">No tienes retiros completados</p>
                  <Button asChild className="bg-accent hover:bg-accent/90">
                    <a href="/withdraw">Solicitar Retiro</a>
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Actions Tab */}
          <TabsContent value="actions" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <Card className="border-border/50 hover:border-accent/50 transition cursor-pointer">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-accent" />
                    Hacer Depósito
                  </CardTitle>
                  <CardDescription>Deposita fondos en tu cuenta</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full bg-accent hover:bg-accent/90">
                    <a href="/deposit">Ir a Depósitos</a>
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-border/50 hover:border-accent/50 transition cursor-pointer">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-accent" />
                    Solicitar Retiro
                  </CardTitle>
                  <CardDescription>Retira tus ganancias</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full bg-accent hover:bg-accent/90">
                    <a href="/withdraw">Ir a Retiros</a>
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-border/50 hover:border-accent/50 transition cursor-pointer">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Gift className="w-5 h-5 text-accent" />
                    Comprar Membresía
                  </CardTitle>
                  <CardDescription>Accede a nuevos niveles VIP</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full bg-accent hover:bg-accent/90">
                    <a href="/memberships">Ver Membresías</a>
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-border/50 hover:border-accent/50 transition cursor-pointer">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-accent" />
                    Mi Red de Referidos
                  </CardTitle>
                  <CardDescription>Gana con tus referidos</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full bg-accent hover:bg-accent/90">
                    <a href="/referrals">Ver Referidos</a>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
        </div>
      </DashboardLayout>
    </>
  );
}


