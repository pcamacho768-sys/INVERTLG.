import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import TelegramButton from "@/components/TelegramButton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { trpc } from "@/lib/trpc";
import { Loader2, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function Admin() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (user && user.role !== "admin") {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  const { data: pendingDeposits, isLoading: depositsLoading, refetch: refetchDeposits } = 
    trpc.deposits.getPendingDeposits.useQuery(undefined, { enabled: user?.role === "admin" });

  const { data: pendingWithdrawals, isLoading: withdrawalsLoading, refetch: refetchWithdrawals } = 
    trpc.withdrawals.getPendingWithdrawals.useQuery(undefined, { enabled: user?.role === "admin" });

  const approveMutation = trpc.deposits.approveDeposit.useMutation({
    onSuccess: () => {
      toast.success("Depósito aprobado");
      refetchDeposits();
    },
    onError: (error) => {
      toast.error(error.message || "Error al aprobar depósito");
    },
  });

  const rejectDepositMutation = trpc.deposits.rejectDeposit.useMutation({
    onSuccess: () => {
      toast.success("Depósito rechazado");
      refetchDeposits();
    },
    onError: (error) => {
      toast.error(error.message || "Error al rechazar depósito");
    },
  });

  const completeWithdrawalMutation = trpc.withdrawals.completeWithdrawal.useMutation({
    onSuccess: () => {
      toast.success("Retiro completado");
      refetchWithdrawals();
    },
    onError: (error) => {
      toast.error(error.message || "Error al completar retiro");
    },
  });

  const rejectWithdrawalMutation = trpc.withdrawals.rejectWithdrawal.useMutation({
    onSuccess: () => {
      toast.success("Retiro rechazado");
      refetchWithdrawals();
    },
    onError: (error) => {
      toast.error(error.message || "Error al rechazar retiro");
    },
  });

  if (user?.role !== "admin") {
    return null;
  }

  const totalPendingDeposits = pendingDeposits?.reduce((sum, d) => sum + parseFloat(d.amount.toString()), 0) || 0;
  const totalPendingWithdrawals = pendingWithdrawals?.reduce((sum, w) => sum + parseFloat(w.netAmount.toString()), 0) || 0;

  return (
    <>
      <TelegramButton />
      <DashboardLayout>
        <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Panel de Administración</h1>
          <p className="text-muted-foreground">Gestiona depósitos, retiros y transacciones</p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-2 gap-4">
          <Card className="border-border/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Depósitos Pendientes</CardTitle>
              <AlertCircle className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingDeposits?.length || 0}</div>
              <p className="text-xs text-muted-foreground">
                ${totalPendingDeposits.toFixed(2)} pendientes
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Retiros Pendientes</CardTitle>
              <AlertCircle className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingWithdrawals?.length || 0}</div>
              <p className="text-xs text-muted-foreground">
                ${totalPendingWithdrawals.toFixed(2)} pendientes
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="deposits" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="deposits">
              Depósitos Pendientes ({pendingDeposits?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="withdrawals">
              Retiros Pendientes ({pendingWithdrawals?.length || 0})
            </TabsTrigger>
          </TabsList>

          {/* Deposits Tab */}
          <TabsContent value="deposits" className="space-y-4">
            {depositsLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-accent" />
              </div>
            ) : pendingDeposits && pendingDeposits.length > 0 ? (
              <div className="space-y-4">
                {pendingDeposits.map((deposit) => {
                  const amount = parseFloat(deposit.amount.toString());

                  return (
                    <Card key={deposit.id} className="border-yellow-500/30">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="text-lg">
                              Usuario #{deposit.userId}
                            </CardTitle>
                            <CardDescription>
                              Solicitado: {new Date(deposit.createdAt).toLocaleString("es-ES")}
                            </CardDescription>
                          </div>
                          <Badge variant="outline" className="border-yellow-500/50 text-yellow-500">
                            Pendiente
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Monto</p>
                            <p className="font-bold text-lg">${amount.toFixed(2)}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Criptomoneda</p>
                            <p className="font-semibold">{deposit.cryptoType}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Dirección</p>
                            <p className="font-mono text-xs truncate">{deposit.walletAddress}</p>
                          </div>
                        </div>

                        {deposit.proofUrl && (
                          <div>
                            <p className="text-sm text-muted-foreground mb-2">Comprobante</p>
                            <a 
                              href={deposit.proofUrl} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-accent hover:underline text-sm"
                            >
                              Ver comprobante
                            </a>
                          </div>
                        )}

                        <div className="flex gap-2 pt-4 border-t border-border">
                          <Button
                            className="flex-1 bg-green-500 hover:bg-green-600"
                            disabled={approveMutation.isPending}
                            onClick={() => approveMutation.mutate({
                              depositId: deposit.id,
                              amount: deposit.amount.toString(),
                            })}
                          >
                            {approveMutation.isPending ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Aprobando...
                              </>
                            ) : (
                              <>
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Aprobar
                              </>
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            className="flex-1 border-destructive text-destructive hover:bg-destructive/10"
                            disabled={rejectDepositMutation.isPending}
                            onClick={() => {
                              const reason = prompt("Razón del rechazo:");
                              if (reason) {
                                rejectDepositMutation.mutate({
                                  depositId: deposit.id,
                                  reason,
                                });
                              }
                            }}
                          >
                            {rejectDepositMutation.isPending ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Rechazando...
                              </>
                            ) : (
                              <>
                                <XCircle className="w-4 h-4 mr-2" />
                                Rechazar
                              </>
                            )}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Alert>
                <CheckCircle className="h-4 w-4 text-green-500" />
                <AlertDescription>
                  No hay depósitos pendientes. ¡Todos están procesados!
                </AlertDescription>
              </Alert>
            )}
          </TabsContent>

          {/* Withdrawals Tab */}
          <TabsContent value="withdrawals" className="space-y-4">
            {withdrawalsLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-accent" />
              </div>
            ) : pendingWithdrawals && pendingWithdrawals.length > 0 ? (
              <div className="space-y-4">
                {pendingWithdrawals.map((withdrawal) => {
                  const amount = parseFloat(withdrawal.amount.toString());
                  const netAmount = parseFloat(withdrawal.netAmount.toString());
                  const commission = parseFloat(withdrawal.commission.toString());

                  return (
                    <Card key={withdrawal.id} className="border-yellow-500/30">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="text-lg">
                              Usuario #{withdrawal.userId}
                            </CardTitle>
                            <CardDescription>
                              Solicitado: {new Date(withdrawal.requestedAt).toLocaleString("es-ES")}
                            </CardDescription>
                          </div>
                          <Badge variant="outline" className="border-yellow-500/50 text-yellow-500">
                            Pendiente
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Monto Solicitado</p>
                            <p className="font-bold text-lg">${amount.toFixed(2)}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Monto Neto</p>
                            <p className="font-bold text-lg text-accent">${netAmount.toFixed(2)}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Comisión (15%)</p>
                            <p className="font-semibold text-destructive">${commission.toFixed(2)}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Criptomoneda</p>
                            <p className="font-semibold">{withdrawal.cryptoType}</p>
                          </div>
                        </div>

                        <div>
                          <p className="text-sm text-muted-foreground mb-2">Dirección de Billetera</p>
                          <p className="font-mono text-xs bg-background/50 p-2 rounded break-all">
                            {withdrawal.walletAddress}
                          </p>
                        </div>

                        <div className="flex gap-2 pt-4 border-t border-border">
                          <Button
                            className="flex-1 bg-green-500 hover:bg-green-600"
                            disabled={completeWithdrawalMutation.isPending}
                            onClick={() => completeWithdrawalMutation.mutate({
                              withdrawalId: withdrawal.id,
                            })}
                          >
                            {completeWithdrawalMutation.isPending ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Completando...
                              </>
                            ) : (
                              <>
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Completar
                              </>
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            className="flex-1 border-destructive text-destructive hover:bg-destructive/10"
                            disabled={rejectWithdrawalMutation.isPending}
                            onClick={() => {
                              const reason = prompt("Razón del rechazo:");
                              if (reason) {
                                rejectWithdrawalMutation.mutate({
                                  withdrawalId: withdrawal.id,
                                  reason,
                                });
                              }
                            }}
                          >
                            {rejectWithdrawalMutation.isPending ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Rechazando...
                              </>
                            ) : (
                              <>
                                <XCircle className="w-4 h-4 mr-2" />
                                Rechazar
                              </>
                            )}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Alert>
                <CheckCircle className="h-4 w-4 text-green-500" />
                <AlertDescription>
                  No hay retiros pendientes. ¡Todos están procesados!
                </AlertDescription>
              </Alert>
            )}
          </TabsContent>
        </Tabs>
        </div>
      </DashboardLayout>
    </>
  );
}