import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, XCircle, Calendar, FlaskConical, Settings, Save, Package, Truck } from "lucide-react";
import type { Redemption, QualityTest, Well, UpdateWell } from "@shared/schema";
import QualityTestUploadForm from "@/components/quality-test-upload-form";
import { format } from "date-fns";
import { useState } from "react";

export default function WellDashboard() {
  const { toast } = useToast();
  const [editedWell, setEditedWell] = useState<Partial<Well> | null>(null);

  const { data: userWells, isLoading: wellsLoading } = useQuery<Well[]>({
    queryKey: ['/api/wells/user'],
  });

  const { data: pendingRedemptions, isLoading: pendingLoading } = useQuery<Redemption[]>({
    queryKey: ['/api/well-owner/redemptions', { status: 'pending' }],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/well-owner/redemptions?status=pending");
      return res.json();
    }
  });

  const { data: completedRedemptions, isLoading: completedLoading } = useQuery<Redemption[]>({
    queryKey: ['/api/well-owner/redemptions', { status: 'completed' }],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/well-owner/redemptions");
      return res.json();
    }
  });

  const { data: deliveryOrders, isLoading: deliveryLoading } = useQuery<Redemption[]>({
    queryKey: ['/api/well-owner/redemptions', { redemptionType: 'delivery' }],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/well-owner/redemptions?redemptionType=delivery");
      return res.json();
    }
  });

  const { data: qualityTests, isLoading: testsLoading } = useQuery<QualityTest[]>({
    queryKey: ['/api/well-owner/quality-tests'],
  });

  const confirmMutation = useMutation({
    mutationFn: async ({ id, pickupDate }: { id: string; pickupDate?: string }) => {
      const res = await apiRequest("POST", `/api/well-owner/redemptions/${id}/confirm`, { pickupDate });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/well-owner/redemptions'] });
      toast({
        title: "Redemption Confirmed",
        description: "The user has been notified and payout is scheduled.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to confirm redemption",
        variant: "destructive",
      });
    }
  });

  const declineMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("POST", `/api/well-owner/redemptions/${id}/decline`, {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/well-owner/redemptions'] });
      toast({
        title: "Redemption Declined",
        description: "The user has been notified and tokens have been refunded.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to decline redemption",
        variant: "destructive",
      });
    }
  });

  const fulfillMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("POST", `/api/well-owner/redemptions/${id}/fulfill`, {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/well-owner/redemptions'] });
      toast({
        title: "Redemption Fulfilled",
        description: "Water pickup has been marked as complete.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to mark as fulfilled",
        variant: "destructive",
      });
    }
  });

  const shipMutation = useMutation({
    mutationFn: async ({ id, trackingNumber, shippingCarrier, estimatedDeliveryDate }: { 
      id: string; 
      trackingNumber: string; 
      shippingCarrier: string; 
      estimatedDeliveryDate?: string;
    }) => {
      const res = await apiRequest("POST", `/api/well-owner/redemptions/${id}/ship`, {
        trackingNumber,
        shippingCarrier,
        estimatedDeliveryDate,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/well-owner/redemptions'] });
      toast({
        title: "Shipment Confirmed",
        description: "Customer has been notified with tracking information.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to mark as shipped",
        variant: "destructive",
      });
    }
  });

  const updateWellMutation = useMutation({
    mutationFn: async ({ wellId, data }: { wellId: string; data: UpdateWell }) => {
      const res = await apiRequest("PATCH", `/api/wells/${wellId}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wells/user'] });
      queryClient.invalidateQueries({ queryKey: ['/api/network/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/tokens/price'] });
      toast({
        title: "Well Updated",
        description: "Your well information has been updated successfully.",
      });
      setEditedWell(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update well",
        variant: "destructive",
      });
    }
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" data-testid={`badge-status-pending`}>Pending</Badge>;
      case 'confirmed':
        return <Badge variant="default" data-testid={`badge-status-confirmed`}>Confirmed</Badge>;
      case 'fulfilled':
        return <Badge variant="outline" data-testid={`badge-status-fulfilled`}>Fulfilled</Badge>;
      case 'cancelled':
        return <Badge variant="destructive" data-testid={`badge-status-cancelled`}>Cancelled</Badge>;
      default:
        return <Badge data-testid={`badge-status-${status}`}>{status}</Badge>;
    }
  };

  const DeliveryStatusBadge = ({ status }: { status: string | null }) => {
    switch (status) {
      case 'payment_received':
        return <Badge variant="secondary" data-testid="badge-delivery-payment-received">Payment Received</Badge>;
      case 'processing':
        return <Badge variant="default" data-testid="badge-delivery-processing">Processing</Badge>;
      case 'shipped':
        return <Badge className="bg-blue-600" data-testid="badge-delivery-shipped">Shipped</Badge>;
      case 'delivered':
        return <Badge className="bg-green-600" data-testid="badge-delivery-delivered">Delivered</Badge>;
      case 'cancelled':
        return <Badge variant="destructive" data-testid="badge-delivery-cancelled">Cancelled</Badge>;
      default:
        return <Badge data-testid={`badge-delivery-${status}`}>{status || 'Unknown'}</Badge>;
    }
  };

  const DeliveryOrderCard = ({ order }: { order: Redemption }) => {
    const [isShipDialogOpen, setIsShipDialogOpen] = useState(false);
    const [trackingNumber, setTrackingNumber] = useState('');
    const [carrier, setCarrier] = useState('USPS');
    const [estimatedDate, setEstimatedDate] = useState('');

    const cases = Math.round(order.tokensRedeemed / 204);
    const shippingAddress = order.shippingAddress as any;
    const canShip = order.deliveryStatus === 'payment_received';

    const handleShip = () => {
      shipMutation.mutate({
        id: order.id,
        trackingNumber,
        shippingCarrier: carrier,
        estimatedDeliveryDate: estimatedDate || undefined,
      }, {
        onSuccess: () => {
          setIsShipDialogOpen(false);
          setTrackingNumber('');
          setCarrier('USPS');
          setEstimatedDate('');
        }
      });
    };

    return (
      <Card data-testid={`card-delivery-${order.id}`}>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-lg" data-testid={`text-delivery-customer-${order.id}`}>
                {shippingAddress?.name || 'Unknown Customer'}
              </CardTitle>
              <CardDescription data-testid={`text-delivery-date-${order.id}`}>
                Ordered: {order.redemptionDate ? new Date(order.redemptionDate).toLocaleDateString() : 'Unknown'}
              </CardDescription>
            </div>
            <DeliveryStatusBadge status={order.deliveryStatus} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Cases:</span>
                <span className="font-medium" data-testid={`text-delivery-cases-${order.id}`}>
                  {cases} case{cases > 1 ? 's' : ''} ({cases * 6} bottles)
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tokens Redeemed:</span>
                <span className="font-medium" data-testid={`text-delivery-tokens-${order.id}`}>
                  {order.tokensRedeemed.toLocaleString()} G69
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Water Amount:</span>
                <span className="font-medium" data-testid={`text-delivery-gallons-${order.id}`}>
                  {order.gallonsReceived.toFixed(2)} gallons
                </span>
              </div>
            </div>

            {shippingAddress && (
              <div className="bg-muted p-3 rounded-md">
                <h4 className="font-semibold text-sm mb-2">Shipping Address</h4>
                <div className="text-sm space-y-1" data-testid={`text-delivery-address-${order.id}`}>
                  <p>{shippingAddress.street}</p>
                  {shippingAddress.street2 && <p>{shippingAddress.street2}</p>}
                  <p>{shippingAddress.city}, {shippingAddress.state} {shippingAddress.zip}</p>
                  {shippingAddress.phone && <p>Phone: {shippingAddress.phone}</p>}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Container Cost:</span>
                <span className="font-medium">${Number(order.containerCost || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping Cost:</span>
                <span className="font-medium">${Number(order.shippingCost || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Handling Fee:</span>
                <span className="font-medium">${Number(order.handlingFee || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm font-semibold pt-2 border-t">
                <span>Total Paid:</span>
                <span className="text-green-600">
                  ${(Number(order.containerCost || 0) + Number(order.shippingCost || 0) + Number(order.handlingFee || 0)).toFixed(2)}
                </span>
              </div>
            </div>

            {order.trackingNumber && (
              <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-md">
                <div className="flex items-center gap-2 mb-2">
                  <Truck className="w-4 h-4 text-blue-600" />
                  <h4 className="font-semibold text-sm">Tracking Information</h4>
                </div>
                <div className="text-sm space-y-1">
                  <p><strong>Carrier:</strong> {order.shippingCarrier}</p>
                  <p><strong>Tracking #:</strong> <span className="font-mono" data-testid={`text-tracking-${order.id}`}>{order.trackingNumber}</span></p>
                  {order.estimatedDeliveryDate && (
                    <p><strong>Est. Delivery:</strong> {new Date(order.estimatedDeliveryDate).toLocaleDateString()}</p>
                  )}
                </div>
              </div>
            )}

            {canShip && (
              <Dialog open={isShipDialogOpen} onOpenChange={setIsShipDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full" variant="default" data-testid={`button-ship-${order.id}`}>
                    <Package className="w-4 h-4 mr-2" />
                    Mark as Sent
                  </Button>
                </DialogTrigger>
                <DialogContent data-testid="dialog-ship">
                  <DialogHeader>
                    <DialogTitle>Mark Order as Shipped</DialogTitle>
                    <DialogDescription>
                      Enter tracking information. The customer will receive an email notification with these details.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="carrier">Shipping Carrier</Label>
                      <Select value={carrier} onValueChange={setCarrier}>
                        <SelectTrigger id="carrier" data-testid="select-carrier">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="USPS">USPS</SelectItem>
                          <SelectItem value="UPS">UPS</SelectItem>
                          <SelectItem value="FedEx">FedEx</SelectItem>
                          <SelectItem value="DHL">DHL</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="tracking">Tracking Number</Label>
                      <Input
                        id="tracking"
                        value={trackingNumber}
                        onChange={(e) => setTrackingNumber(e.target.value)}
                        placeholder="Enter tracking number"
                        data-testid="input-tracking"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="estimated">Estimated Delivery (Optional)</Label>
                      <Input
                        id="estimated"
                        type="date"
                        value={estimatedDate}
                        onChange={(e) => setEstimatedDate(e.target.value)}
                        data-testid="input-estimated-date"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button 
                      onClick={handleShip} 
                      disabled={!trackingNumber || shipMutation.isPending}
                      data-testid="button-confirm-ship"
                    >
                      {shipMutation.isPending ? "Sending..." : "Send Shipping Notification"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  const RedemptionCard = ({ redemption, isPending }: { redemption: Redemption; isPending: boolean }) => (
    <Card key={redemption.id} data-testid={`card-redemption-${redemption.id}`}>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg" data-testid={`text-location-${redemption.id}`}>
              {redemption.locationName}
            </CardTitle>
            <CardDescription data-testid={`text-date-${redemption.id}`}>
              Requested: {redemption.redemptionDate ? new Date(redemption.redemptionDate).toLocaleDateString() : 'Unknown'}
            </CardDescription>
          </div>
          {getStatusBadge(redemption.status)}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Tokens to Redeem:</span>
            <span className="font-medium" data-testid={`text-tokens-${redemption.id}`}>
              {redemption.tokensRedeemed.toLocaleString()} G69
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Water Amount:</span>
            <span className="font-medium" data-testid={`text-gallons-${redemption.id}`}>
              {redemption.gallonsReceived.toFixed(2)} gallons
            </span>
          </div>
          {redemption.wellOwnerAmount && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Your Payout (97%):</span>
              <span className="font-medium text-green-600" data-testid={`text-payout-${redemption.id}`}>
                ${Number(redemption.wellOwnerAmount).toFixed(2)}
              </span>
            </div>
          )}
          {redemption.pickupDate && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                <Calendar className="inline w-4 h-4 mr-1" />
                Pickup Date:
              </span>
              <span className="font-medium" data-testid={`text-pickup-${redemption.id}`}>
                {new Date(redemption.pickupDate).toLocaleString()}
              </span>
            </div>
          )}
        </div>

        {isPending && (
          <div className="flex gap-2 mt-4">
            <Button
              onClick={() => confirmMutation.mutate({ id: redemption.id })}
              disabled={confirmMutation.isPending}
              className="flex-1"
              variant="default"
              data-testid={`button-confirm-${redemption.id}`}
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              {confirmMutation.isPending ? "Confirming..." : "Confirm"}
            </Button>
            <Button
              onClick={() => declineMutation.mutate(redemption.id)}
              disabled={declineMutation.isPending}
              className="flex-1"
              variant="destructive"
              data-testid={`button-decline-${redemption.id}`}
            >
              <XCircle className="w-4 h-4 mr-2" />
              {declineMutation.isPending ? "Declining..." : "Decline"}
            </Button>
          </div>
        )}

        {redemption.status === 'confirmed' && (
          <div className="mt-4">
            <Button
              onClick={() => fulfillMutation.mutate(redemption.id)}
              disabled={fulfillMutation.isPending}
              className="w-full"
              variant="outline"
              data-testid={`button-fulfill-${redemption.id}`}
            >
              {fulfillMutation.isPending ? "Marking as fulfilled..." : "Mark as Fulfilled"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="container max-w-6xl mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2" data-testid="heading-well-dashboard">Well Owner Dashboard</h1>
        <p className="text-muted-foreground" data-testid="text-dashboard-description">
          Manage water redemption requests from G69 token holders
        </p>
      </div>

      <Tabs defaultValue="pending" className="w-full">
        <TabsList className="grid w-full max-w-5xl grid-cols-5" data-testid="tabs-dashboard">
          <TabsTrigger value="pending" data-testid="tab-pending">
            Pending Requests
            {pendingRedemptions && pendingRedemptions.length > 0 && (
              <Badge className="ml-2" variant="secondary" data-testid="badge-pending-count">
                {pendingRedemptions.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="delivery" data-testid="tab-delivery">
            <Package className="w-4 h-4 mr-2" />
            Delivery Orders
            {deliveryOrders && deliveryOrders.length > 0 && (
              <Badge className="ml-2" variant="secondary" data-testid="badge-delivery-count">
                {deliveryOrders.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="completed" data-testid="tab-completed">All Redemptions</TabsTrigger>
          <TabsTrigger value="quality-tests" data-testid="tab-quality-tests">
            Quality Tests
          </TabsTrigger>
          <TabsTrigger value="well-settings" data-testid="tab-well-settings">
            <Settings className="w-4 h-4 mr-2" />
            Well Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-6">
          {pendingLoading ? (
            <div className="text-center py-12" data-testid="loading-pending">
              <p className="text-muted-foreground">Loading pending requests...</p>
            </div>
          ) : pendingRedemptions && pendingRedemptions.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {pendingRedemptions.map((redemption) => (
                <RedemptionCard key={redemption.id} redemption={redemption} isPending={true} />
              ))}
            </div>
          ) : (
            <Card data-testid="card-no-pending">
              <CardContent className="text-center py-12">
                <p className="text-muted-foreground">No pending redemption requests</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="delivery" className="mt-6">
          {deliveryLoading ? (
            <div className="text-center py-12" data-testid="loading-delivery">
              <p className="text-muted-foreground">Loading delivery orders...</p>
            </div>
          ) : deliveryOrders && deliveryOrders.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {deliveryOrders.map((order) => (
                <DeliveryOrderCard key={order.id} order={order} />
              ))}
            </div>
          ) : (
            <Card data-testid="card-no-delivery">
              <CardContent className="text-center py-12">
                <Package className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">No delivery orders yet</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Delivery orders will appear here when customers redeem tokens for home delivery
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="completed" className="mt-6">
          {completedLoading ? (
            <div className="text-center py-12" data-testid="loading-completed">
              <p className="text-muted-foreground">Loading redemptions...</p>
            </div>
          ) : completedRedemptions && completedRedemptions.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {completedRedemptions
                .filter(r => r.status !== 'pending')
                .map((redemption) => (
                  <RedemptionCard key={redemption.id} redemption={redemption} isPending={false} />
                ))}
            </div>
          ) : (
            <Card data-testid="card-no-completed">
              <CardContent className="text-center py-12">
                <p className="text-muted-foreground">No completed redemptions yet</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="quality-tests" className="mt-6">
          <div className="space-y-6">
            <QualityTestUploadForm />

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FlaskConical className="w-5 h-5" />
                  Test History
                </CardTitle>
                <CardDescription>
                  All quality tests submitted for your wells
                </CardDescription>
              </CardHeader>
              <CardContent>
                {testsLoading ? (
                  <div className="text-center py-12" data-testid="loading-tests">
                    <p className="text-muted-foreground">Loading tests...</p>
                  </div>
                ) : qualityTests && qualityTests.length > 0 ? (
                  <div className="space-y-4">
                    {qualityTests.map((test) => (
                      <Card key={test.id} data-testid={`card-test-${test.id}`}>
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <p className="font-semibold text-lg" data-testid={`text-test-date-${test.id}`}>
                                {(() => {
                                  const dateStr = test.testDate.toString();
                                  const [year, month, day] = dateStr.split('T')[0].split('-');
                                  return format(new Date(parseInt(year), parseInt(month) - 1, parseInt(day)), 'MMMM d, yyyy');
                                })()}
                              </p>
                              <p className="text-sm text-muted-foreground">{test.labName}</p>
                            </div>
                            <div className="flex gap-2">
                              <Badge 
                                variant={
                                  test.overallGrade === 'excellent' ? 'default' :
                                  test.overallGrade === 'good' ? 'secondary' :
                                  test.overallGrade === 'fair' ? 'outline' : 'destructive'
                                }
                                data-testid={`badge-grade-${test.id}`}
                              >
                                {test.overallGrade}
                              </Badge>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                            {test.phLevel !== null && test.phLevel !== undefined && (
                              <div>
                                <span className="text-muted-foreground">pH:</span>
                                <span className="ml-2 font-medium">{test.phLevel.toFixed(1)}</span>
                              </div>
                            )}
                            {test.totalHardness !== null && test.totalHardness !== undefined && (
                              <div>
                                <span className="text-muted-foreground">Hardness:</span>
                                <span className="ml-2 font-medium">{test.totalHardness} ppm</span>
                              </div>
                            )}
                            {test.bacteriaCount !== null && test.bacteriaCount !== undefined && (
                              <div>
                                <span className="text-muted-foreground">Bacteria:</span>
                                <span className="ml-2 font-medium">{test.bacteriaCount} CFU</span>
                              </div>
                            )}
                            {test.nitrateLevel !== null && test.nitrateLevel !== undefined && (
                              <div>
                                <span className="text-muted-foreground">Nitrate:</span>
                                <span className="ml-2 font-medium">{test.nitrateLevel} mg/L</span>
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-3 mt-3">
                            {test.epaCompliant ? (
                              <Badge variant="outline" className="text-green-600">
                                <CheckCircle2 className="w-3 h-3 mr-1" />
                                EPA Compliant
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-red-600">
                                <XCircle className="w-3 h-3 mr-1" />
                                EPA Non-Compliant
                              </Badge>
                            )}
                            {test.whoCompliant && (
                              <Badge variant="outline" className="text-green-600">
                                <CheckCircle2 className="w-3 h-3 mr-1" />
                                WHO Compliant
                              </Badge>
                            )}
                          </div>
                          {test.reportUrl && (
                            <div className="mt-3">
                              <a
                                href={test.reportUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-blue-600 hover:underline"
                                data-testid={`link-report-${test.id}`}
                              >
                                View Test Strip Image →
                              </a>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12" data-testid="no-tests">
                    <FlaskConical className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-muted-foreground">No quality tests submitted yet</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Submit your first test above to build transparency
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="well-settings" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Well Settings
              </CardTitle>
              <CardDescription>
                Update your well information (GPM, description, water quality details)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {wellsLoading ? (
                <div className="text-center py-12" data-testid="loading-wells">
                  <p className="text-muted-foreground">Loading wells...</p>
                </div>
              ) : userWells && userWells.length > 0 ? (
                <div className="space-y-6">
                  {userWells.map((well) => {
                    const isEditing = editedWell?.id === well.id;
                    const currentData = isEditing ? editedWell : well;

                    return (
                      <Card key={well.id} data-testid={`card-well-${well.id}`}>
                        <CardHeader>
                          <div className="flex justify-between items-start">
                            <div>
                              <CardTitle>{well.name}</CardTitle>
                              <CardDescription>{well.location}</CardDescription>
                            </div>
                            {well.isVerified && (
                              <Badge variant="default">Verified</Badge>
                            )}
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor={`flowRate-${well.id}`}>
                                Flow Rate (GPM) <span className="text-red-500">*</span>
                              </Label>
                              <Input
                                id={`flowRate-${well.id}`}
                                type="number"
                                value={currentData?.flowRateGpm || ''}
                                onChange={(e) => setEditedWell({ 
                                  ...well, 
                                  flowRateGpm: parseInt(e.target.value) || 0 
                                })}
                                disabled={!isEditing}
                                data-testid={`input-flowrate-${well.id}`}
                              />
                              <p className="text-xs text-muted-foreground">
                                Gallons per minute - affects network capacity and token pricing
                              </p>
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor={`quality-${well.id}`}>Water Quality Grade</Label>
                              <Select
                                value={currentData?.qualityGrade || 'good'}
                                onValueChange={(value: any) => setEditedWell({ 
                                  ...well, 
                                  qualityGrade: value 
                                })}
                                disabled={!isEditing}
                              >
                                <SelectTrigger data-testid={`select-quality-${well.id}`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="excellent">Excellent</SelectItem>
                                  <SelectItem value="good">Good</SelectItem>
                                  <SelectItem value="fair">Fair</SelectItem>
                                  <SelectItem value="poor">Poor</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor={`description-${well.id}`}>Description</Label>
                            <Textarea
                              id={`description-${well.id}`}
                              value={currentData?.description || ''}
                              onChange={(e) => setEditedWell({ 
                                ...well, 
                                description: e.target.value 
                              })}
                              disabled={!isEditing}
                              rows={3}
                              data-testid={`textarea-description-${well.id}`}
                            />
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor={`ph-${well.id}`}>pH Level</Label>
                              <Input
                                id={`ph-${well.id}`}
                                type="number"
                                step="0.1"
                                value={currentData?.phLevel || ''}
                                onChange={(e) => setEditedWell({ 
                                  ...well, 
                                  phLevel: parseFloat(e.target.value) || null 
                                })}
                                disabled={!isEditing}
                                data-testid={`input-ph-${well.id}`}
                              />
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor={`hardness-${well.id}`}>Hardness (ppm)</Label>
                              <Input
                                id={`hardness-${well.id}`}
                                type="number"
                                value={currentData?.totalHardness || ''}
                                onChange={(e) => setEditedWell({ 
                                  ...well, 
                                  totalHardness: parseInt(e.target.value) || null 
                                })}
                                disabled={!isEditing}
                                data-testid={`input-hardness-${well.id}`}
                              />
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor={`chlorine-${well.id}`}>Chlorine (ppm)</Label>
                              <Input
                                id={`chlorine-${well.id}`}
                                type="number"
                                step="0.1"
                                value={currentData?.chlorineLevel || ''}
                                onChange={(e) => setEditedWell({ 
                                  ...well, 
                                  chlorineLevel: parseFloat(e.target.value) || null 
                                })}
                                disabled={!isEditing}
                                data-testid={`input-chlorine-${well.id}`}
                              />
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor={`iron-${well.id}`}>Iron (ppm)</Label>
                              <Input
                                id={`iron-${well.id}`}
                                type="number"
                                step="0.1"
                                value={currentData?.ironLevel || ''}
                                onChange={(e) => setEditedWell({ 
                                  ...well, 
                                  ironLevel: parseFloat(e.target.value) || null 
                                })}
                                disabled={!isEditing}
                                data-testid={`input-iron-${well.id}`}
                              />
                            </div>
                          </div>

                          <div className="flex gap-2 pt-4">
                            {isEditing ? (
                              <>
                                <Button
                                  onClick={() => {
                                    if (editedWell && well.id) {
                                      const updateData: UpdateWell = {};
                                      if (editedWell.flowRateGpm !== well.flowRateGpm) updateData.flowRateGpm = editedWell.flowRateGpm;
                                      if (editedWell.description !== well.description) updateData.description = editedWell.description;
                                      if (editedWell.qualityGrade !== well.qualityGrade) updateData.qualityGrade = editedWell.qualityGrade as any;
                                      if (editedWell.phLevel !== well.phLevel) updateData.phLevel = editedWell.phLevel as any;
                                      if (editedWell.totalHardness !== well.totalHardness) updateData.totalHardness = editedWell.totalHardness as any;
                                      if (editedWell.chlorineLevel !== well.chlorineLevel) updateData.chlorineLevel = editedWell.chlorineLevel as any;
                                      if (editedWell.ironLevel !== well.ironLevel) updateData.ironLevel = editedWell.ironLevel as any;
                                      
                                      updateWellMutation.mutate({ wellId: well.id, data: updateData });
                                    }
                                  }}
                                  disabled={updateWellMutation.isPending}
                                  data-testid={`button-save-${well.id}`}
                                >
                                  <Save className="w-4 h-4 mr-2" />
                                  {updateWellMutation.isPending ? "Saving..." : "Save Changes"}
                                </Button>
                                <Button
                                  variant="outline"
                                  onClick={() => setEditedWell(null)}
                                  disabled={updateWellMutation.isPending}
                                  data-testid={`button-cancel-${well.id}`}
                                >
                                  Cancel
                                </Button>
                              </>
                            ) : (
                              <Button
                                variant="outline"
                                onClick={() => setEditedWell(well)}
                                data-testid={`button-edit-${well.id}`}
                              >
                                <Settings className="w-4 h-4 mr-2" />
                                Edit Well
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12" data-testid="no-wells">
                  <Settings className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p className="text-muted-foreground">No wells registered yet</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Register your first well to get started
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
