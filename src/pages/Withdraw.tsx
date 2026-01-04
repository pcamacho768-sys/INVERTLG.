import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import TelegramButton from "@/components/TelegramButton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { trpc } from "@/lib/trpc";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, AlertCircle, Info } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

const withdrawSchema = z.object({
  amount: z.string().refine(val => !isNaN(parseFloat(val)) && parseFloat(val) >= 3, {
    message: "El retiro mínimo es $3"
  }),
  cryptoType: z.string().min(1, "Selecciona una criptomoneda"),
  walletAddress: z.string().min(1, "Ingresa tu dirección de billetera"),
});

type WithdrawFormData = z.infer<typeof withdrawSchema>;

export default function Withdraw() {
  const { user } = useAuth();
  const [selectedCrypto, setSelectedCrypto] = useState<string>("");

  const createWithdrawalMutation = trpc.withdrawals.createWithdrawal.useMutation({
    onSuccess: () => {
      toast.success("Retiro solicitado exitosamente. Será procesado pronto.");
      reset();
    },
    onError: (error) => {
      toast.error(error.message || "Error al solicitar el retiro");
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm<WithdrawFormData>({
    resolver: zodResolver(withdrawSchema),
  });

  const amount = watch("amount");
  const cryptoType = watch("cryptoType");

  const parsedAmount = parseFloat(amount) || 0;
  const commission = parsedAmount * 0.15;
  const netAmount = parsedAmount - commission;

  const balance = parseFloat(user?.balance?.toString() || "0");
  const canWithdraw = balance >= parsedAmount && parsedAmount >= 3;

  const onSubmit = async (data: WithdrawFormData) => {
    await createWithdrawalMutation.mutateAsync(data);
  };

  const getCurrentEcuadorHour = () => {
    const ecuadorTime = new Date(
      new Date().toLocaleString("en-US", { timeZone: "America/Guayaquil" })
    );
    return ecuadorTime.getHours();
  };

  const hour = getCurrentEcuadorHour();
  const isWithinWithdrawWindow = hour >= 10 && hour < 17;

  return (
    <>
      <TelegramButton />
      <DashboardLayout>
        <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Solicitar Retiro</h1>
          <p className="text-muted-foreground">Retira tus ganancias a tu billetera</p>
        </div>

        {!isWithinWithdrawWindow && (
          <Alert className="border-yellow-500/50 bg-yellow-500/10">
            <AlertCircle className="h-4 w-4 text-yellow-500" />
            <AlertDescription className="text-yellow-500">
              Los retiros solo están disponibles entre 10:00 AM y 5:00 PM (hora Ecuador).
              Hora actual: {hour}:00
            </AlertDescription>
          </Alert>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Form */}
          <div className="lg:col-span-2">
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle>Formulario de Retiro</CardTitle>
                <CardDescription>
                  Saldo disponible: <span className="text-accent font-semibold">${balance.toFixed(2)}</span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  {/* Amount */}
                  <div className="space-y-2">
                    <Label htmlFor="amount">Monto a Retirar (USD)</Label>
                    <Input
                      id="amount"
                      type="number"
                      placeholder="10.00"
                      step="0.01"
                      min="3"
                      max={balance}
                      {...register("amount")}
                      className="bg-background/50"
                    />
                    {errors.amount && (
                      <p className="text-sm text-destructive">{errors.amount.message}</p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Mínimo: $3 | Máximo: ${balance.toFixed(2)}
                    </p>
                  </div>

                  {/* Commission Info */}
                  {parsedAmount > 0 && (
                    <div className="bg-accent/5 rounded-lg p-4 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Monto solicitado:</span>
                        <span className="font-semibold">${parsedAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Comisión (15%):</span>
                        <span className="font-semibold text-destructive">-${commission.toFixed(2)}</span>
                      </div>
                      <div className="border-t border-border pt-2 flex justify-between text-sm">
                        <span className="font-semibold">Monto neto:</span>
                        <span className="font-bold text-accent">${netAmount.toFixed(2)}</span>
                      </div>
                    </div>
                  )}

                  {/* Crypto Type */}
                  <div className="space-y-2">
                    <Label htmlFor="cryptoType">Criptomoneda</Label>
                    <Select value={cryptoType} onValueChange={(value) => {
                      setValue("cryptoType", value);
                      setSelectedCrypto(value);
                    }}>
                      <SelectTrigger className="bg-background/50">
                        <SelectValue placeholder="Selecciona una criptomoneda" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USDT">USDT (TRC20)</SelectItem>
                        <SelectItem value="TRX">TRX</SelectItem>
                        <SelectItem value="LTC">LTC</SelectItem>
                        <SelectItem value="BNB">BNB (BEP20)</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.cryptoType && (
                      <p className="text-sm text-destructive">{errors.cryptoType.message}</p>
                    )}
                  </div>

                  {/* Wallet Address */}
                  <div className="space-y-2">
                    <Label htmlFor="walletAddress">Tu Dirección de Billetera</Label>
                    <Input
                      id="walletAddress"
                      placeholder="Ingresa tu dirección de billetera"
                      {...register("walletAddress")}
                      className="bg-background/50"
                    />
                    {errors.walletAddress && (
                      <p className="text-sm text-destructive">{errors.walletAddress.message}</p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Asegúrate de que sea la dirección correcta. No podemos recuperar fondos enviados a direcciones incorrectas.
                    </p>
                  </div>

                  {/* Submit Button */}
                  <Button 
                    type="submit" 
                    className="w-full bg-accent hover:bg-accent/90"
                    disabled={createWithdrawalMutation.isPending || !isWithinWithdrawWindow || !canWithdraw}
                  >
                    {createWithdrawalMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Procesando...
                      </>
                    ) : !isWithinWithdrawWindow ? (
                      "Retiros disponibles 10am-5pm (Ecuador)"
                    ) : !canWithdraw ? (
                      "Saldo insuficiente"
                    ) : (
                      "Solicitar Retiro"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Info */}
          <div className="space-y-4">
            <Card className="border-border/50 bg-accent/5">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Info className="w-4 h-4" />
                  Información Importante
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <div>
                  <p className="font-semibold text-foreground mb-1">Horario de Retiros</p>
                  <p>10:00 AM - 5:00 PM (Hora Ecuador)</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground mb-1">Monto Mínimo</p>
                  <p>$3 USD</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground mb-1">Comisión</p>
                  <p>15% del monto solicitado</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground mb-1">Límite Diario</p>
                  <p>1 retiro por día</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground mb-1">Tiempo de Procesamiento</p>
                  <p>Hasta 24 horas</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-base">Saldo Disponible</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-accent">${balance.toFixed(2)}</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Puedes retirar hasta este monto
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
        </div>
      </DashboardLayout>
    </>
  );
}