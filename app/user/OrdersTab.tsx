"use client";

import * as React from "react";
import Image from "next/image";
import {
  PackageSearch,
  Search,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Clock,
  PackageCheck,
  Truck,
  CheckCircle2,
  Ban,
  Loader2,
  ReceiptText,
  Copy,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

import {
  sellerService,
  SellerOrder,
  OrderCounters,
} from "@/app/services/sellerService";

const formatVND = (amount: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
    amount,
  );

const formatDate = (isoString: string) => {
  const date = new Date(isoString);
  return date.toLocaleDateString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

export default function SellerOrdersTab() {
  const [orders, setOrders] = React.useState<SellerOrder[]>([]);
  const [counters, setCounters] = React.useState<OrderCounters>({
    all: 0,
    pending: 0,
    preparing: 0,
    shipping: 0,
    delivered: 0,
    completed: 0,
    cancelled: 0,
    returned: 0,
  });

  const [activeTab, setActiveTab] = React.useState("all");
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [isLoading, setIsLoading] = React.useState(true);

  const [searchQuery, setSearchQuery] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [actionLoading, setActionLoading] = React.useState<string | null>(null);
  const [refreshKey, setRefreshKey] = React.useState(0);
  const triggerRefresh = () => setRefreshKey((prev) => prev + 1);

  const [cancelModal, setCancelModal] = React.useState<{
    isOpen: boolean;
    orderId: string | null;
  }>({
    isOpen: false,
    orderId: null,
  });
  const [cancelReason, setCancelReason] = React.useState("");

  const [detailSheet, setDetailSheet] = React.useState<{
    isOpen: boolean;
    orderId: string | null;
  }>({
    isOpen: false,
    orderId: null,
  });
  const [orderDetail, setOrderDetail] = React.useState<SellerOrder | null>(
    null,
  );
  const [isDetailLoading, setIsDetailLoading] = React.useState(false);

  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1);
    }, 500);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  React.useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const res = await sellerService.getSellerOrders({
          tab: activeTab,
          page,
          limit: 10,
          search: debouncedSearch,
        });
        if (isMounted && res.data) {
          setOrders(res.data.items);
          setCounters(res.data.counters);
          setTotalPages(res.data.pagination.totalPages);
        }
      } catch (error: unknown) {
        if (isMounted)
          toast.add?.({
            type: "error",
            description: "Lỗi tải danh sách đơn hàng.",
          });
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    fetchData();
    return () => {
      isMounted = false;
    };
  }, [activeTab, page, debouncedSearch, refreshKey]);

  const handleOpenDetail = async (order: SellerOrder) => {
    setOrderDetail(order);
    setDetailSheet({ isOpen: true, orderId: order._id });
    setIsDetailLoading(true);

    try {
      const res = await sellerService.getOrderDetails(order._id);
      console.log(res);
      if (res.data) setOrderDetail(res.data);
    } catch (error: unknown) {
      console.error("Lỗi lấy chi tiết:", error);
      toast.add?.({
        type: "error",
        description: "Không thể làm mới dữ liệu đơn hàng.",
      });
    } finally {
      setIsDetailLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.add?.({ type: "success", description: "Đã sao chép mã vận đơn!" });
  };

  const handleTabChange = (val: string) => {
    setActiveTab(val);
    setPage(1);
  };

  const handleConfirmOrder = async (orderId: string) => {
    setActionLoading(orderId);
    try {
      await sellerService.confirmOrder(orderId);
      toast.add?.({
        type: "success",
        description: "Xác nhận đơn thành công! Mã vận đơn đã được tạo.",
      });
      triggerRefresh();
    } catch (error: unknown) {
      let errMsg = "Không thể xác nhận đơn hàng.";
      if (error instanceof Error) errMsg = error.message;

      if (typeof error === "object" && error !== null && "response" in error) {
        const axiosError = error as Record<string, unknown>;
        const response = axiosError.response as
          Record<string, unknown> | undefined;
        if (response && response.data) {
          const data = response.data as Record<string, unknown>;
          if (typeof data.message === "string") errMsg = data.message;
        }
      }
      toast.add?.({ type: "error", description: errMsg });
    } finally {
      setActionLoading(null);
    }
  };

  const executeCancelOrder = async () => {
    if (!cancelModal.orderId) return;
    if (cancelReason.trim().length < 5) {
      toast.add?.({
        type: "error",
        description: "Vui lòng nhập lý do hủy chi tiết (ít nhất 5 ký tự).",
      });
      return;
    }
    setActionLoading(cancelModal.orderId);
    const orderIdToCancel = cancelModal.orderId;
    setCancelModal({ isOpen: false, orderId: null });

    try {
      await sellerService.cancelOrder(orderIdToCancel, cancelReason);
      toast.add?.({
        type: "success",
        description: "Đã hủy đơn hàng và hoàn trả tồn kho.",
      });
      setCancelReason("");
      triggerRefresh();
    } catch (error: unknown) {
      let errMsg = "Không thể hủy đơn hàng.";
      if (error instanceof Error) errMsg = error.message;

      if (typeof error === "object" && error !== null && "response" in error) {
        const axiosError = error as Record<string, unknown>;
        const response = axiosError.response as
          Record<string, unknown> | undefined;
        if (response && response.data) {
          const data = response.data as Record<string, unknown>;
          if (typeof data.message === "string") errMsg = data.message;
        }
      }
      toast.add?.({ type: "error", description: errMsg });
    } finally {
      setActionLoading(null);
    }
  };

  const TAB_ITEMS = [
    { id: "all", label: "Tất cả", count: counters.all },
    { id: "pending", label: "Chờ xác nhận", count: counters.pending },
    { id: "preparing", label: "Chuẩn bị hàng", count: counters.preparing },
    { id: "shipping", label: "Đang giao", count: counters.shipping },
    { id: "completed", label: "Hoàn thành", count: counters.completed },
    { id: "cancelled", label: "Đã hủy", count: counters.cancelled },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 space-y-6 pb-10 duration-500">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-neutral-900">
            Quản lý Đơn bán
          </h1>
          <p className="text-sm text-neutral-500">
            Xem và xử lý các đơn đặt hàng từ khách hàng.
          </p>
        </div>
      </div>

      <div className="flex flex-col overflow-hidden rounded-3xl border border-neutral-100 bg-white shadow-sm ring-1 ring-black/5">
        <div className="border-b border-neutral-100 px-4 pt-4 sm:px-6">
          <Tabs
            value={activeTab}
            onValueChange={handleTabChange}
            className="w-full"
          >
            <TabsList className="flex h-12 w-full [scrollbar-width:none] justify-start overflow-x-auto overflow-y-hidden rounded-none bg-transparent p-0 [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              {TAB_ITEMS.map((tab) => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className="relative shrink-0 rounded-none px-4 pt-2 pb-4 font-bold text-neutral-500 data-[state=active]:bg-transparent data-[state=active]:text-(--primaryCus) data-[state=active]:shadow-none"
                >
                  {tab.label}
                  {tab.count > 0 && (
                    <span className="ml-1.5 rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-black text-neutral-600">
                      {tab.count}
                    </span>
                  )}
                  {activeTab === tab.id && (
                    <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-t-full bg-(--primaryCus)" />
                  )}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <div className="bg-neutral-50/50 p-4 sm:px-6">
          <div className="relative w-full max-w-md">
            <Search className="absolute top-2.5 left-3 h-4 w-4 text-neutral-400" />
            <Input
              placeholder="Tìm theo Mã đơn hàng..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full rounded-xl border-neutral-200 bg-white pl-9 text-sm focus-visible:ring-(--primaryCus)"
            />
          </div>
        </div>

        <div className="flex flex-col space-y-4 bg-neutral-50/30 p-4 sm:p-6">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm"
              >
                <Skeleton className="mb-4 h-6 w-1/3" />
                <Skeleton className="mb-4 h-20 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-neutral-400">
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-neutral-100/50">
                <PackageSearch size={32} className="text-neutral-300" />
              </div>
              <p className="font-bold text-neutral-900">
                Không tìm thấy đơn hàng nào
              </p>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order._id}
                className="overflow-hidden rounded-2xl border border-neutral-200/60 bg-white shadow-sm transition-all hover:border-(--primaryCus)/30"
              >
                <div className="flex items-center justify-between border-b border-neutral-100 bg-neutral-50/50 px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-black text-neutral-900">
                      Mã ĐH: {order.orderCode}
                    </span>
                    <span className="hidden text-[11px] font-semibold text-neutral-400 sm:block">
                      {formatDate(order.createdAt)}
                    </span>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>

                <div className="flex flex-col gap-4 p-5 lg:flex-row lg:gap-8">
                  <div className="w-full shrink-0 space-y-3 lg:w-1/3">
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-(--primaryCus)" />
                      <div className="flex flex-col">
                        {order.shippingAddress ? (
                          <>
                            <span className="text-[13px] font-bold text-neutral-900">
                              {order.shippingAddress.fullName}{" "}
                              <span className="font-normal text-neutral-400">
                                |
                              </span>{" "}
                              {order.shippingAddress.phone}
                            </span>
                            <span className="mt-0.5 text-xs leading-tight font-medium text-neutral-500">
                              {order.shippingAddress.addressLine},{" "}
                              {order.shippingAddress.ward},{" "}
                              {order.shippingAddress.district},{" "}
                              {order.shippingAddress.province}
                            </span>
                          </>
                        ) : (
                          <span className="text-[13px] text-neutral-400 italic">
                            Thông tin nhận hàng đang được bảo mật
                          </span>
                        )}
                      </div>
                    </div>
                    {order.shippingDetails?.trackingCode && (
                      <div className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-blue-700">
                        <Truck className="h-4 w-4" />
                        <span className="text-[11px] font-bold tracking-widest">
                          {order.shippingDetails.trackingCode}
                        </span>
                        <button
                          onClick={() =>
                            copyToClipboard(order.shippingDetails!.trackingCode)
                          }
                          className="ml-auto flex h-6 w-6 items-center justify-center rounded-md hover:bg-blue-100"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-3 lg:border-l lg:border-neutral-100 lg:pl-8">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex gap-3">
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-neutral-100 bg-neutral-50">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                        <div className="flex flex-1 flex-col justify-between py-0.5">
                          <div>
                            <p className="line-clamp-2 text-sm leading-tight font-bold text-neutral-900">
                              {item.name}
                            </p>
                            <p className="mt-1 text-[11px] font-semibold text-neutral-400">
                              Phân loại: {item.size}
                            </p>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-neutral-900">
                              x{item.quantity}
                            </span>
                            <span className="text-sm font-black text-(--primaryCus)">
                              {formatVND(item.price)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col items-center justify-between gap-4 border-t border-neutral-100 bg-neutral-50/30 px-5 py-4 sm:flex-row">
                  <div className="flex flex-col text-right sm:text-left">
                    <span className="text-[11px] font-bold tracking-wider text-neutral-500 uppercase">
                      Doanh thu dự kiến
                    </span>
                    <span className="text-lg font-black text-emerald-600">
                      {formatVND(
                        order.financials?.netAmount &&
                          order.financials.netAmount > 0
                          ? order.financials.netAmount
                          : order.financials?.shopSubTotal ||
                              order.items.reduce(
                                (sum, item) => sum + item.price * item.quantity,
                                0,
                              ),
                      )}
                    </span>
                  </div>

                  <div className="flex w-full gap-2 sm:w-auto">
                    {order.status === "PENDING" && (
                      <>
                        <Button
                          variant="outline"
                          className="w-full flex-1 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 sm:w-auto"
                          onClick={() =>
                            setCancelModal({ isOpen: true, orderId: order._id })
                          }
                          disabled={actionLoading === order._id}
                        >
                          Từ chối
                        </Button>
                        <Button
                          className="w-full flex-1 bg-(--primaryCus) font-bold hover:bg-(--primaryCus)/90 sm:w-auto"
                          onClick={() => handleConfirmOrder(order._id)}
                          disabled={actionLoading === order._id}
                        >
                          {actionLoading === order._id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <PackageCheck className="mr-2 h-4 w-4" />
                          )}
                          Chuẩn bị hàng
                        </Button>
                      </>
                    )}
                    {order.status !== "PENDING" && (
                      <Button
                        variant="outline"
                        onClick={() => handleOpenDetail(order)}
                        className="w-full font-bold text-neutral-600 sm:w-auto"
                      >
                        <ReceiptText className="mr-2 h-4 w-4" /> Xem chi tiết
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4">
              <span className="text-xs font-semibold text-neutral-500">
                Trang {page} / {totalPages}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-lg"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-lg"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      <AlertDialog
        open={cancelModal.isOpen}
        onOpenChange={(open) => {
          if (!open) {
            setCancelModal({ isOpen: false, orderId: null });
            setCancelReason("");
          }
        }}
      >
        <AlertDialogContent className="rounded-2xl sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-red-600">
              Từ chối đơn hàng
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-neutral-600">
              Hành động này sẽ hủy đơn hàng và hoàn trả lại số lượng tồn kho.
              Vui lòng cung cấp lý do.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-2">
            <textarea
              className={`w-full resize-none rounded-xl border p-3 text-sm focus:ring-1 focus:outline-none ${
                cancelReason.length > 0 && cancelReason.trim().length < 5
                  ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                  : "border-neutral-200 focus:border-(--primaryCus) focus:ring-(--primaryCus)"
              }`}
              rows={4}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Nhập lý do hủy đơn (Vd: Hết hàng...)"
            />
            <p
              className={`mt-1 text-[11px] transition-colors ${
                cancelReason.length > 0 && cancelReason.trim().length < 5
                  ? "font-bold text-red-500"
                  : "text-neutral-400"
              }`}
            >
              Tối thiểu 5 ký tự (Hiện tại: {cancelReason.trim().length}).
            </p>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-10 rounded-xl font-bold">
              Quay lại
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                executeCancelOrder();
              }}
              disabled={
                cancelReason.trim().length < 5 ||
                actionLoading === cancelModal.orderId
              }
              className="h-10 rounded-xl bg-red-600 font-bold hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {actionLoading === cancelModal.orderId ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}{" "}
              Xác nhận Hủy Đơn
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Sheet
        open={detailSheet.isOpen}
        onOpenChange={(isOpen) => setDetailSheet({ isOpen, orderId: null })}
      >
        <SheetContent className="w-full overflow-y-auto rounded-l-3xl border-l-0 bg-white p-0 shadow-2xl sm:max-w-xl">
          {orderDetail && (
            <>
              <SheetHeader className="sticky top-0 z-10 border-b border-neutral-100 bg-neutral-50/90 p-6 backdrop-blur-md">
                <div className="flex items-center justify-between pr-8">
                  <SheetTitle className="text-lg font-black text-neutral-900 uppercase">
                    Chi tiết Đơn hàng
                  </SheetTitle>
                  <OrderStatusBadge status={orderDetail.status} />
                </div>
                <div className="mt-1 flex items-center gap-2 font-mono text-sm text-neutral-500">
                  Mã:{" "}
                  <span className="font-bold text-neutral-900">
                    {orderDetail.orderCode}
                  </span>
                </div>
              </SheetHeader>

              <div className="space-y-8 p-6">
                <div className="space-y-4">
                  <h3 className="flex items-center gap-2 text-sm font-bold tracking-wider text-neutral-900 uppercase">
                    <Clock className="h-4 w-4 text-(--primaryCus)" /> Lịch sử
                    trạng thái{" "}
                    {isDetailLoading && (
                      <Loader2 className="h-3 w-3 animate-spin text-neutral-400" />
                    )}
                  </h3>
                  <div className="relative ml-2 space-y-6 border-l-2 border-neutral-100 pl-4">
                    {orderDetail.statusHistory?.map((hist, idx) => (
                      <div key={idx} className="relative">
                        <span className="absolute top-1 -left-[23px] flex h-3 w-3 rounded-full bg-(--primaryCus) ring-4 ring-white" />
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-neutral-900">
                            {formatDate(hist.createdAt)}
                          </span>
                          <span className="mt-0.5 text-sm font-semibold text-(--primaryCus)">
                            {hist.status}
                          </span>
                          <span className="mt-1 text-xs text-neutral-500">
                            Bởi: {hist.actionBy} - {hist.reason}
                          </span>
                        </div>
                      </div>
                    )) || (
                      <p className="text-xs text-neutral-400 italic">
                        Chưa có lịch sử trạng thái.
                      </p>
                    )}
                  </div>
                </div>

                {orderDetail.shippingDetails?.trackingCode && (
                  <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
                    <h3 className="mb-2 text-[11px] font-bold tracking-wider text-blue-600 uppercase">
                      Thông tin vận chuyển
                    </h3>
                    <div className="">
                      <div>
                        <p className="text-sm font-black text-neutral-900">
                          {orderDetail.shippingDetails.provider} -{" "}
                          {orderDetail.shippingDetails.trackingCode}
                        </p>
                        {orderDetail.shippingDetails.estimatedDelivery && (
                          <p className="mt-1 mb-2 text-xs text-neutral-500">
                            Dự kiến giao:{" "}
                            {formatDate(
                              orderDetail.shippingDetails.estimatedDelivery,
                            )}
                          </p>
                        )}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          copyToClipboard(
                            orderDetail.shippingDetails!.trackingCode,
                          )
                        }
                        className="h-8 border-blue-200 bg-white font-bold text-blue-600 hover:bg-blue-100"
                      >
                        <Copy className="mr-2 h-3 w-3" /> Sao chép
                      </Button>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  <h3 className="flex items-center gap-2 text-sm font-bold tracking-wider text-neutral-900 uppercase">
                    <PackageCheck className="h-4 w-4 text-(--primaryCus)" />{" "}
                    Kiện hàng
                  </h3>
                  <div className="divide-y divide-neutral-100 rounded-xl border border-neutral-100">
                    {orderDetail.items.map((item, idx) => (
                      <div key={idx} className="flex gap-4 p-4">
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-neutral-50">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                        <div className="flex flex-1 flex-col">
                          <p className="line-clamp-2 text-sm font-bold text-neutral-900">
                            {item.name}
                          </p>
                          <p className="mt-1 text-xs text-neutral-500">
                            Phân loại: {item.size}
                          </p>
                          <div className="mt-2 flex items-center justify-between">
                            <span className="text-sm font-bold text-neutral-900">
                              x{item.quantity}
                            </span>
                            <span className="text-sm font-bold text-neutral-900">
                              {formatVND(item.price)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="flex items-center gap-2 text-sm font-bold tracking-wider text-neutral-900 uppercase">
                    <Wallet className="h-4 w-4 text-emerald-500" /> Đối soát
                    doanh thu
                  </h3>
                  <div className="space-y-3 rounded-xl border border-neutral-100 bg-neutral-50/50 p-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-neutral-500">Tổng tiền hàng</span>
                      <span className="font-bold text-neutral-900">
                        {formatVND(orderDetail.financials?.shopSubTotal || 0)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-neutral-500">Phí sàn (Trừ hộ)</span>
                      <span className="font-bold text-red-500">
                        - {formatVND(orderDetail.financials?.platformFee || 0)}
                      </span>
                    </div>
                    <div className="my-2 border-t border-dashed border-neutral-200" />
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-neutral-900">
                        Thực nhận dự kiến
                      </span>
                      <span className="text-xl font-black text-emerald-600">
                        {formatVND(
                          orderDetail.financials?.netAmount &&
                            orderDetail.financials.netAmount > 0
                            ? orderDetail.financials.netAmount
                            : orderDetail.financials?.shopSubTotal ||
                                orderDetail.items.reduce(
                                  (sum, item) =>
                                    sum + item.price * item.quantity,
                                  0,
                                ),
                        )}
                      </span>
                    </div>
                    {orderDetail.status === "COMPLETED" && (
                      <div className="mt-2 rounded-md bg-emerald-100 py-1.5 text-center text-xs font-bold text-emerald-600">
                        Đã cộng tiền vào Số dư Seller
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function OrderStatusBadge({ status }: { status: string }) {
  switch (status) {
    case "PENDING":
      return (
        <Badge className="border-none bg-orange-100 font-bold text-orange-700 hover:bg-orange-100">
          <Clock className="mr-1 h-3 w-3" /> Chờ xác nhận
        </Badge>
      );
    case "PREPARING":
      return (
        <Badge className="border-none bg-blue-100 font-bold text-blue-700 hover:bg-blue-100">
          <PackageCheck className="mr-1 h-3 w-3" /> Chờ lấy hàng
        </Badge>
      );
    case "SHIPPING":
      return (
        <Badge className="border-none bg-indigo-100 font-bold text-indigo-700 hover:bg-indigo-100">
          <Truck className="mr-1 h-3 w-3" /> Đang giao
        </Badge>
      );
    case "DELIVERED":
    case "COMPLETED":
      return (
        <Badge className="border-none bg-emerald-100 font-bold text-emerald-700 hover:bg-emerald-100">
          <CheckCircle2 className="mr-1 h-3 w-3" /> Hoàn thành
        </Badge>
      );
    case "CANCELLED":
      return (
        <Badge className="border-none bg-neutral-100 font-bold text-neutral-500 hover:bg-neutral-100">
          <Ban className="mr-1 h-3 w-3" /> Đã hủy
        </Badge>
      );
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}
