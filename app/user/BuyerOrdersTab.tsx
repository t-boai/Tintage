"use client";

import * as React from "react";
import Image from "next/image";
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
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

import {
  buyerService,
  BuyerOrder,
  BuyerOrdersResponse,
} from "@/app/services/buyerService";

const formatVND = (amount: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
    amount,
  );

export default function BuyerOrdersTab() {
  const [orders, setOrders] = React.useState<BuyerOrder[]>([]);
  const [counters, setCounters] = React.useState<
    BuyerOrdersResponse["counters"]
  >({
    pending: 0,
    preparing: 0,
    shipping: 0,
    delivered: 0,
  });

  const [activeTab, setActiveTab] = React.useState("all");
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [isLoading, setIsLoading] = React.useState(true);

  const [searchQuery, setSearchQuery] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [refreshKey, setRefreshKey] = React.useState(0);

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

  const handleTabChange = (val: string) => {
    setActiveTab(val);
    setPage(1);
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
              placeholder="Bạn có thể tìm theo Mã đơn hàng..."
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
                <div className="flex items-center justify-between border-b border-neutral-100 bg-neutral-50/50 px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-neutral-200 bg-white">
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
                    <div>
                      <span className="text-sm font-black text-neutral-900">
                        {order.seller?.fullName || "Shop"}
                      </span>
                      <Button
                        variant="link"
                        className="ml-3 h-auto p-0 text-[11px] font-bold text-(--primaryCus)"
                      >
                        <MessageCircle className="mr-1 h-3 w-3" /> Chat ngay
                      </Button>
                    </div>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>

                <div className="p-5">
                  <div className="space-y-4">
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
                              {formatVND(item.price)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-4 border-t border-neutral-100 bg-neutral-50/30 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-col">
                    <span className="flex items-center gap-1 text-[11px] font-bold tracking-wider text-neutral-500 uppercase">
                      <CreditCard className="h-3 w-3" />{" "}
                      {order.paymentMethod || "COD"}
                    </span>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-sm text-neutral-600">
                        Thành tiền:
                      </span>
                      <span className="text-xl font-black text-(--primaryCus)">
                        {formatVND(order.financials?.shopSubTotal || 0)}
                      </span>
                    </div>
                  </div>

                  <div className="flex w-full gap-2 sm:w-auto">
                    {order.status === "PENDING" && (
                      <Button
                        variant="outline"
                        className="w-full border-neutral-300 font-bold hover:bg-neutral-100 sm:w-auto"
                      >
                        Hủy đơn hàng
                      </Button>
                    )}

                    {order.status === "SHIPPING" &&
                      order.shippingDetails?.trackingCode && (
                        <Button
                          variant="outline"
                          className="w-full border-blue-200 bg-blue-50 font-bold text-blue-700 sm:w-auto"
                        >
                          <Truck className="mr-2 h-4 w-4" /> Đang giao:{" "}
                          {order.shippingDetails.trackingCode}
                        </Button>
                      )}

                    {order.status === "DELIVERED" && (
                      <Button className="w-full bg-(--primaryCus) font-bold hover:bg-(--primaryCus)/90 sm:w-auto">
                        <CheckCircle2 className="mr-2 h-4 w-4" /> Đã nhận được
                        hàng
                      </Button>
                    )}

                    {order.status === "COMPLETED" && (
                      <Button
                        variant="outline"
                        className="w-full border-(--primaryCus) font-bold text-(--primaryCus) sm:w-auto"
                      >
                        Đánh giá sản phẩm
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
        <Badge className="border-none bg-emerald-100 font-bold text-emerald-700">
          Đã giao, chờ xác nhận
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
