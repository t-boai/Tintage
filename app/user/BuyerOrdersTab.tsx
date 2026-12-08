"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Clock,
  PackageCheck,
  Truck,
  CheckCircle2,
  Ban,
  ShoppingBag,
  Store,
  CreditCard,
  MessageCircle,
  Loader2,
  ReceiptText,
  MapPin,
  Phone,
} from "lucide-react";

// shad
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

// service & interface
import { buyerService } from "@/app/services/buyerService";
import { chatService } from "@/app/services/chatService";
import {
  BuyerOrder,
  BuyerOrdersResponse,
} from "@/app/interfaces/buyer.interfaces";

// helpers
import { formatPrice } from "@/app/helper/format-price";
import { formatDate } from "@/app/helper/format.helper";

// redux
import { useAppDispatch } from "@/app/redux/hook";
import {
  setActiveConversationId,
  setConversationProductContext,
  upsertConversation,
} from "@/app/redux/slices/chatSlice";

export default function BuyerOrdersTab() {
  const [orders, setOrders] = React.useState<BuyerOrder[]>([]);
  const [counters, setCounters] = React.useState<
    BuyerOrdersResponse["counters"]
  >({ pending: 0, preparing: 0, shipping: 0, delivered: 0 });
  const [activeTab, setActiveTab] = React.useState("all");
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [isLoading, setIsLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [refreshKey, setRefreshKey] = React.useState(0);

  const [actionLoading, setActionLoading] = React.useState<string | null>(null);

  const [cancelModal, setCancelModal] = React.useState<{
    isOpen: boolean;
    orderId: string | null;
  }>({ isOpen: false, orderId: null });
  const [cancelReason, setCancelReason] = React.useState("");
  const [confirmModal, setConfirmModal] = React.useState<{
    isOpen: boolean;
    orderId: string | null;
  }>({ isOpen: false, orderId: null });

  const [detailSheet, setDetailSheet] = React.useState<{
    isOpen: boolean;
    orderId: string | null;
  }>({ isOpen: false, orderId: null });
  const [orderDetail, setOrderDetail] = React.useState<BuyerOrder | null>(null);
  const [isDetailLoading, setIsDetailLoading] = React.useState(false);

  const triggerRefresh = () => setRefreshKey((prev) => prev + 1);

  const router = useRouter();
  const dispatch = useAppDispatch();
  const [chatLoadingSellerId, setChatLoadingSellerId] = React.useState<
    string | null
  >(null);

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
        const res = await buyerService.getBuyerOrders({
          tab: activeTab,
          page,
          limit: 10,
          search: debouncedSearch,
        });
        if (isMounted && res.data) {
          setOrders(res.data.records || []);
          setCounters(
            res.data.counters || {
              pending: 0,
              preparing: 0,
              shipping: 0,
              delivered: 0,
            },
          );
          setTotalPages(res.data.pagination?.totalPages || 1);
        }
      } catch (error: unknown) {
        console.error("Lỗi tải danh sách đơn hàng: ", error);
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

  const handleOpenDetail = async (order: BuyerOrder) => {
    setOrderDetail(order);
    setDetailSheet({ isOpen: true, orderId: order._id });
    setIsDetailLoading(true);

    try {
      const res = await buyerService.getOrderDetails(order._id);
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

  const executeCancelOrder = async () => {
    if (!cancelModal.orderId) return;
    if (cancelReason.trim().length < 3) {
      toast.add?.({
        type: "error",
        description: "Vui lòng nhập lý do hủy chi tiết.",
      });
      return;
    }
    setActionLoading(cancelModal.orderId);
    const orderIdToCancel = cancelModal.orderId;
    setCancelModal({ isOpen: false, orderId: null });
    try {
      await buyerService.cancelOrder(orderIdToCancel, cancelReason);
      toast.add?.({
        type: "success",
        description: "Đã hủy đơn hàng thành công.",
      });
      setCancelReason("");
      triggerRefresh();
    } catch (error: unknown) {
      let errMsg = "Không thể hủy đơn hàng.";
      if (error instanceof Error) errMsg = error.message;
      if (typeof error === "object" && error !== null && "response" in error) {
        const responseData = (error as Record<string, unknown>).response as
          { data?: { message?: string } } | undefined;
        if (responseData?.data?.message) errMsg = responseData.data.message;
      }
      toast.add?.({ type: "error", description: errMsg });
    } finally {
      setActionLoading(null);
    }
  };

  const executeConfirmReceived = async () => {
    if (!confirmModal.orderId) return;
    setActionLoading(confirmModal.orderId);
    const orderIdToConfirm = confirmModal.orderId;
    setConfirmModal({ isOpen: false, orderId: null });
    try {
      await buyerService.confirmReceived(orderIdToConfirm);
      toast.add?.({
        type: "success",
        description:
          "Cảm ơn bạn đã xác nhận. Tiền sẽ được thanh toán cho Người bán.",
      });
      triggerRefresh();
    } catch (error: unknown) {
      let errMsg = "Không thể xác nhận nhận hàng.";
      if (error instanceof Error) errMsg = error.message;
      if (typeof error === "object" && error !== null && "response" in error) {
        const responseData = (error as Record<string, unknown>).response as
          { data?: { message?: string } } | undefined;
        if (responseData?.data?.message) errMsg = responseData.data.message;
      }
      toast.add?.({ type: "error", description: errMsg });
    } finally {
      setActionLoading(null);
    }
  };

  const handleTabChange = (val: string) => {
    setActiveTab(val);
    setPage(1);
  };

  const handleChatWithSeller = async (order: BuyerOrder) => {
    const sellerObj = order.seller as
      (typeof order.seller & { _id?: string; id?: string }) | undefined;
    const sellerId = sellerObj?._id || sellerObj?.id;

    if (!sellerId) {
      toast.add?.({
        type: "error",
        description: "Không tìm thấy thông tin cửa hàng.",
      });
      return;
    }

    setChatLoadingSellerId(sellerId);
    try {
      const res = await chatService.getOrCreateConversation(sellerId);
      if (res?.data) {
        dispatch(upsertConversation(res.data));

        const firstItem = order.items?.[0];
        if (firstItem) {
          const orderProductCtx = {
            productId: firstItem.productId || order._id,
            name: `[Đơn ${order.orderCode}] ${firstItem.name}`,
            price: firstItem.price,
            image: firstItem.image || "",
            slug: firstItem.productId || "",
          };

          if (typeof window !== "undefined") {
            sessionStorage.setItem(
              `chat_product_ctx_${res.data._id}`,
              JSON.stringify(orderProductCtx),
            );
          }

          dispatch(
            setConversationProductContext({
              conversationId: res.data._id,
              product: orderProductCtx,
            }),
          );
        }

        dispatch(setActiveConversationId(res.data._id));
        router.push(`/messages?convId=${res.data._id}`);
      }
    } catch (error: unknown) {
      const errMsg =
        error instanceof Error
          ? error.message
          : "Không thể mở cuộc trò chuyện lúc này.";
      toast.add?.({ type: "error", description: errMsg });
    } finally {
      setChatLoadingSellerId(null);
    }
  };

  const TAB_ITEMS = [
    { id: "all", label: "Tất cả", count: 0 },
    { id: "pending", label: "Chờ xác nhận", count: counters.pending },
    { id: "preparing", label: "Đang chuẩn bị", count: counters.preparing },
    { id: "shipping", label: "Đang giao", count: counters.shipping },
    { id: "delivered", label: "Đã giao", count: counters.delivered },
    { id: "completed", label: "Hoàn thành", count: 0 },
    { id: "cancelled", label: "Đã hủy", count: 0 },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 space-y-6 pb-10 duration-500">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-neutral-900">
            Đơn mua của tôi
          </h1>
          <p className="text-sm text-neutral-500">
            Theo dõi hành trình đơn hàng và lịch sử mua sắm.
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
            <TabsList className="flex h-12 w-full scrollbar-none justify-start overflow-x-auto overflow-y-hidden rounded-none bg-transparent p-0 [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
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
          ) : !orders || orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-neutral-400">
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-neutral-100/50">
                <ShoppingBag size={32} className="text-neutral-300" />
              </div>
              <p className="font-bold text-neutral-900">Chưa có đơn hàng</p>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order._id}
                className="overflow-hidden rounded-2xl border border-neutral-200/60 bg-white shadow-sm transition-all hover:border-(--primaryCus)/30"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 bg-neutral-50/50 px-3.5 py-3 sm:px-5">
                  <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-neutral-200 bg-white">
                      {order.seller?.avatar ? (
                        <Image
                          src={order.seller.avatar}
                          alt={order.seller.fullName}
                          width={32}
                          height={32}
                          className="object-cover"
                        />
                      ) : (
                        <Store className="h-4 w-4 text-neutral-400" />
                      )}
                    </div>
                    <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-0.5">
                      <span className="truncate text-xs font-black text-neutral-900 sm:text-sm">
                        {order.seller?.fullName || "Shop"}
                      </span>
                      <Button
                        type="button"
                        variant="link"
                        disabled={Boolean(chatLoadingSellerId)}
                        onClick={() => handleChatWithSeller(order)}
                        className="h-auto shrink-0 p-0 text-[11px] font-bold text-(--primaryCus)"
                      >
                        <MessageCircle className="mr-1 h-3 w-3" /> Chat ngay
                      </Button>
                    </div>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>

                <div className="space-y-4 p-5">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex gap-4">
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-neutral-100 bg-neutral-50">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between py-1">
                        <div>
                          <p className="line-clamp-2 text-sm leading-tight font-bold text-neutral-900">
                            {item.name}
                          </p>
                          <p className="mt-1 text-xs font-medium text-neutral-500">
                            Phân loại: {item.size}
                          </p>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-neutral-900">
                            x{item.quantity}
                          </span>
                          <span className="text-sm font-black text-(--primaryCus)">
                            {formatPrice(item.price)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-4 border-t border-neutral-100 bg-neutral-50/30 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-col">
                    <span className="flex items-center gap-1 text-[11px] font-bold tracking-wider text-neutral-500 uppercase">
                      <CreditCard className="h-3 w-3" />{" "}
                      {order.paymentMethod || "Thanh toán khi nhận hàng"}
                    </span>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-sm text-neutral-600">
                        Thành tiền:
                      </span>
                      <span className="text-xl font-black text-(--primaryCus)">
                        {formatPrice(order.financials?.shopSubTotal || 0)}
                      </span>
                    </div>
                  </div>

                  <div className="flex w-full flex-col gap-2 min-[380px]:flex-row min-[380px]:flex-wrap min-[380px]:justify-end sm:w-auto">
                    {order.status === "PENDING" && (
                      <Button
                        variant="outline"
                        onClick={() =>
                          setCancelModal({ isOpen: true, orderId: order._id })
                        }
                        disabled={actionLoading === order._id}
                        className="w-full border-neutral-300 font-bold hover:bg-neutral-100 sm:w-auto"
                      >
                        Hủy đơn
                      </Button>
                    )}
                    {(order.status === "SHIPPING" ||
                      order.status === "DELIVERED") && (
                      <Button
                        onClick={() =>
                          setConfirmModal({ isOpen: true, orderId: order._id })
                        }
                        disabled={actionLoading === order._id}
                        className="w-full bg-(--primaryCus) font-bold hover:bg-(--primaryCus)/90 sm:w-auto"
                      >
                        {actionLoading === order._id ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="mr-2 h-4 w-4" />
                        )}
                        Đã nhận hàng
                      </Button>
                    )}
                    {order.status === "COMPLETED" && (
                      <Button
                        variant="outline"
                        className="w-full border-(--primaryCus) font-bold text-(--primaryCus) sm:w-auto"
                      >
                        Đánh giá
                      </Button>
                    )}
                    {["CANCELLED", "RETURNED"].includes(order.status) && (
                      <Button
                        variant="outline"
                        className="w-full font-bold text-neutral-600 sm:w-auto"
                      >
                        Mua lại
                      </Button>
                    )}
                    ={" "}
                    <Button
                      variant="outline"
                      onClick={() => handleOpenDetail(order)}
                      className="w-full font-bold text-neutral-600 min-[380px]:w-auto"
                    >
                      <ReceiptText className="mr-2 h-4 w-4" /> Xem chi tiết
                    </Button>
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
            <AlertDialogTitle className="text-neutral-900">
              Hủy đơn hàng
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-neutral-600">
              Bạn có chắc chắn muốn hủy đơn hàng này không? Vui lòng cho Shop
              biết lý do nhé.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-2">
            <textarea
              className={`w-full resize-none rounded-xl border p-3 text-sm focus:ring-1 focus:outline-none ${cancelReason.length > 0 && cancelReason.trim().length < 3 ? "border-red-500 focus:border-red-500 focus:ring-red-500" : "border-neutral-200 focus:border-(--primaryCus) focus:ring-(--primaryCus)"}`}
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Nhập lý do hủy đơn (Vd: Tôi muốn đổi địa chỉ, Đổi ý...)"
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-10 rounded-xl font-bold">
              Không, quay lại
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                executeCancelOrder();
              }}
              disabled={
                cancelReason.trim().length < 3 ||
                actionLoading === cancelModal.orderId
              }
              className="h-10 rounded-xl bg-red-600 font-bold hover:bg-red-700"
            >
              {actionLoading === cancelModal.orderId ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}{" "}
              Xác nhận Hủy
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={confirmModal.isOpen}
        onOpenChange={(open) => {
          if (!open) setConfirmModal({ isOpen: false, orderId: null });
        }}
      >
        <AlertDialogContent className="rounded-2xl sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-emerald-600">
              Đã nhận được hàng?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-neutral-600">
              Bạn xác nhận đã nhận được đầy đủ sản phẩm và không có nhu cầu trả
              hàng/hoàn tiền?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-10 rounded-xl font-bold">
              Chưa nhận được
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                executeConfirmReceived();
              }}
              disabled={actionLoading === confirmModal.orderId}
              className="h-10 rounded-xl bg-emerald-600 font-bold hover:bg-emerald-700"
            >
              {actionLoading === confirmModal.orderId ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}{" "}
              Đã nhận hàng
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Sheet
        open={detailSheet.isOpen}
        onOpenChange={(isOpen) => setDetailSheet({ isOpen, orderId: null })}
      >
        <SheetContent className="w-[92vw] max-w-xl overflow-y-auto rounded-l-3xl border-l-0 bg-white p-0 shadow-2xl">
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
                    <Clock className="h-4 w-4 text-(--primaryCus)" /> Hành trình
                    đơn hàng{" "}
                    {isDetailLoading && (
                      <Loader2 className="h-3 w-3 animate-spin text-neutral-400" />
                    )}
                  </h3>
                  <div className="relative ml-2 space-y-6 border-l-2 border-neutral-100 pl-4">
                    {orderDetail.statusHistory?.map((hist, idx) => (
                      <div key={idx} className="relative">
                        <span className="absolute top-1 -left-5.75 flex h-3 w-3 rounded-full bg-(--primaryCus) ring-4 ring-white" />
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-neutral-900">
                            {formatDate(hist.createdAt)}
                          </span>
                          <span className="mt-0.5 text-sm font-semibold text-(--primaryCus)">
                            {hist.status}
                          </span>
                          <span className="mt-1 text-xs text-neutral-500">
                            Lý do: {hist.reason}
                          </span>
                        </div>
                      </div>
                    )) || (
                      <p className="text-xs text-neutral-400 italic">
                        Đang tải lịch sử...
                      </p>
                    )}
                  </div>
                </div>

                {/* Thông tin nhận hàng (Rất quan trọng với Buyer) */}
                {orderDetail.shippingAddress && (
                  <div className="space-y-4">
                    <h3 className="flex items-center gap-2 text-sm font-bold tracking-wider text-neutral-900 uppercase">
                      <MapPin className="h-4 w-4 text-(--primaryCus)" /> Địa chỉ
                      nhận hàng
                    </h3>
                    <div className="rounded-xl border border-neutral-100 bg-neutral-50/50 p-4">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-sm font-black text-neutral-900">
                          {orderDetail.shippingAddress.fullName}
                        </span>
                        <span className="text-sm font-bold text-neutral-600">
                          {orderDetail.shippingAddress.phone}
                        </span>
                      </div>
                      <p className="text-sm text-neutral-600">
                        {orderDetail.shippingAddress.addressLine}
                      </p>
                      <p className="text-sm text-neutral-600">
                        {orderDetail.shippingAddress.ward},{" "}
                        {orderDetail.shippingAddress.district},{" "}
                        {orderDetail.shippingAddress.province}
                      </p>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  <h3 className="flex items-center gap-2 text-sm font-bold tracking-wider text-neutral-900 uppercase">
                    <Store className="h-4 w-4 text-(--primaryCus)" /> Thông tin
                    Shop
                  </h3>
                  <div className="flex items-center justify-between rounded-xl border border-neutral-100 p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-neutral-200 bg-white">
                        {orderDetail.seller?.avatar ? (
                          <Image
                            src={orderDetail.seller.avatar}
                            alt={orderDetail.seller.fullName}
                            width={40}
                            height={40}
                            className="object-cover"
                          />
                        ) : (
                          <Store className="h-5 w-5 text-neutral-400" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-black text-neutral-900">
                          {orderDetail.seller.fullName}
                        </p>
                        {orderDetail.seller.phone && (
                          <p className="mt-0.5 flex items-center gap-1 text-xs font-bold text-neutral-500">
                            <Phone className="h-3 w-3" />{" "}
                            {orderDetail.seller.phone}
                          </p>
                        )}
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={Boolean(chatLoadingSellerId)}
                      onClick={() => handleChatWithSeller(orderDetail)}
                      className="border-(--primaryCus) font-bold text-(--primaryCus)"
                    >
                      <MessageCircle className="mr-2 h-3 w-3" /> Liên hệ
                    </Button>
                  </div>
                </div>

                {orderDetail.shippingDetails?.trackingCode && (
                  <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
                    <h3 className="mb-2 text-[11px] font-bold tracking-wider text-blue-600 uppercase">
                      Thông tin vận chuyển
                    </h3>
                    <p className="text-sm font-black text-neutral-900">
                      {orderDetail.shippingDetails.provider} -{" "}
                      {orderDetail.shippingDetails.trackingCode}
                    </p>
                  </div>
                )}

                <div className="space-y-4">
                  <h3 className="flex items-center gap-2 text-sm font-bold tracking-wider text-neutral-900 uppercase">
                    <PackageCheck className="h-4 w-4 text-(--primaryCus)" /> Sản
                    phẩm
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
                              {formatPrice(item.price)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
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
        <Badge className="border-none bg-orange-100 font-bold text-orange-700">
          <Clock className="mr-1 h-3 w-3" /> Chờ xác nhận
        </Badge>
      );
    case "PREPARING":
      return (
        <Badge className="border-none bg-blue-100 font-bold text-blue-700">
          <PackageCheck className="mr-1 h-3 w-3" /> Đang chuẩn bị
        </Badge>
      );
    case "SHIPPING":
      return (
        <Badge className="border-none bg-indigo-100 font-bold text-indigo-700">
          <Truck className="mr-1 h-3 w-3" /> Đang giao
        </Badge>
      );
    case "DELIVERED":
      return (
        <Badge className="animate-pulse border-none bg-emerald-100 font-bold text-emerald-700">
          Chờ bạn xác nhận
        </Badge>
      );
    case "COMPLETED":
      return (
        <Badge className="border-none bg-emerald-100 font-bold text-emerald-700">
          <CheckCircle2 className="mr-1 h-3 w-3" /> Hoàn thành
        </Badge>
      );
    case "CANCELLED":
      return (
        <Badge className="border-none bg-neutral-100 font-bold text-neutral-500">
          <Ban className="mr-1 h-3 w-3" /> Đã hủy
        </Badge>
      );
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}
