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
import { Loader2, Copy, Check, AlertCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const depositSchema = z.object({
  amount: z.string().refine(val => !isNaN(parseFloat(val)) && parseFloat(val) >= 9, {
    message: "El depósito mínimo es $9"
  }),
  cryptoType: z.string().min(1, "Selecciona una criptomoneda"),
  walletAddress: z.string().min(1, "Ingresa tu dirección de billetera"),
  proofUrl: z.string().optional(),
});

type DepositFormData = z.infer<typeof depositSchema>;

export default function Deposit() {
  const { user } = useAuth();
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null);
  const [selectedCrypto, setSelectedCrypto] = useState<string>("");

  const { data: walletAddresses, isLoading: walletsLoading } = 
    trpc.deposits.getWalletAddresses.useQuery();

  const createDepositMutation = trpc.deposits.createDeposit.useMutation({
    onSuccess: () => {
      toast.success("Depósito registrado exitosamente. Espera la aprobación del administrador.");
      reset();
    },
    onError: (error) => {
      toast.error(error.message || "Error al registrar el depósito");
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm<DepositFormData>({
    resolver: zodResolver(depositSchema),
  });

  const amount = watch("amount");
  const cryptoType = watch("cryptoType");

  const selectedWallet = walletAddresses?.find(w => w.cryptoType === cryptoType);

  const onSubmit = async (data: DepositFormData) => {
    await createDepositMutation.mutateAsync(data);
  };

  const copyToClipboard = (text: string, crypto: string) => {
    navigator.clipboard.writeText(text);
    setCopiedAddress(crypto);
    setTimeout(() => setCopiedAddress(null), 2000);
  };

  return (
    <>
      <TelegramButton />
      <DashboardLayout>
        <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Hacer Depósito</h1>
          <p className="text-muted-foreground">Deposita fondos en tu cuenta para invertir</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Form */}
          <div className="lg:col-span-2">
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle>Formulario de Depósito</CardTitle>
                <CardDescription>
                  Completa los datos de tu depósito. El mínimo es $9 USD.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  {/* Amount */}
                  <div className="space-y-2">
                    <Label htmlFor="amount">Monto a Depositar (USD)</Label>
                    <Input
                      id="amount"
                      type="number"
                      placeholder="100.00"
                      step="0.01"
                      min="9"
                      {...register("amount")}
                      className="bg-background/50"
                    />
                    {errors.amount && (
                      <p className="text-sm text-destructive">{errors.amount.message}</p>
                    )}
                  </div>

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
                        {walletsLoading ? (
                          <div className="p-2 text-sm text-muted-foreground">Cargando...</div>
                        ) : (
                          walletAddresses?.map((wallet) => (
                            <SelectItem key={wallet.id} value={wallet.cryptoType}>
                              {wallet.cryptoType} ({wallet.network})
                            </SelectItem>
                          ))
                        )}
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
                    disabled={createDepositMutation.isPending}
                  >
                    {createDepositMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Registrando...
                      </>
                    ) : (
                      "Registrar Depósito"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Wallet Info */}
          <div className="space-y-4">
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-lg">Direcciones de Depósito</CardTitle>
                <CardDescription>Copia la dirección de tu criptomoneda</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {walletsLoading ? (
                  <div className="flex justify-center py-4">
                    <Loader2 className="w-6 h-6 animate-spin text-accent" />
                  </div>
                ) : walletAddresses && walletAddresses.length > 0 ? (
                  walletAddresses.map((wallet) => (
                    <div key={wallet.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-sm">{wallet.cryptoType}</p>
                        <p className="text-xs text-muted-foreground">{wallet.network}</p>
                      </div>
                      <div className="bg-background/50 rounded-lg p-3 space-y-2">
                        <p className="text-xs font-mono break-all text-muted-foreground">
                          {wallet.address}
                        </p>
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full"
                          onClick={() => copyToClipboard(wallet.address, wallet.cryptoType)}
                        >
                          {copiedAddress === wallet.cryptoType ? (
                            <>
                              <Check className="w-3 h-3 mr-1" />
                              Copiado
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 mr-1" />
                              Copiar
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      No hay direcciones de depósito disponibles en este momento.
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            {/* Info Card */}
            <Card className="border-border/50 bg-accent/5">
              <CardHeader>
                <CardTitle className="text-base">Información Importante</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                <p>• El depósito mínimo es $9 USD</p>
                <p>• Los depósitos deben ser aprobados por un administrador</p>
                <p>• Recibirás una notificación cuando tu depósito sea aprobado</p>
                <p>• Asegúrate de enviar exactamente el monto indicado</p>
              </CardContent>
            </Card>
          </div>
        </div>
        </div>
      </DashboardLayout>
    </>
  );
}
