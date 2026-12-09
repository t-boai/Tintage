import * as React from "react";
import { toast } from "@/components/ui/toast";

// service & helper
import { extractErrorMessage, useDebounce } from "@/app/helper/format.helper";
import { OrderCounters, SellerOrder } from "@/app/interfaces/seller.interfaces";
import { sellerService } from "@/app/services/sellerService";

export function useSellerOrders() {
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
  const [searchQuery, _setSearchQuery] = React.useState("");
  const setSearchQuery = React.useCallback((val: string) => {
    _setSearchQuery(val);
    setPage(1);
  }, []);
  const debouncedSearch = useDebounce(searchQuery, 500);
  const [actionLoading, setActionLoading] = React.useState<string | null>(null);
  const [refreshKey, setRefreshKey] = React.useState(0);

  const [cancelModal, setCancelModal] = React.useState<{
    isOpen: boolean;
    orderId: string | null;
  }>({ isOpen: false, orderId: null });
  const [cancelReason, setCancelReason] = React.useState("");
  const [detailSheet, setDetailSheet] = React.useState<{
    isOpen: boolean;
    orderId: string | null;
  }>({ isOpen: false, orderId: null });
  const [orderDetail, setOrderDetail] = React.useState<SellerOrder | null>(
    null,
  );
  const [isDetailLoading, setIsDetailLoading] = React.useState(false);

  const triggerRefresh = React.useCallback(
    () => setRefreshKey((prev) => prev + 1),
    [],
  );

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
      } catch {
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
      if (res.data) setOrderDetail(res.data);
    } catch {
      toast.add?.({
        type: "error",
        description: "Không thể làm mới dữ liệu đơn hàng.",
      });
    } finally {
      setIsDetailLoading(false);
    }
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
    } catch (error) {
      toast.add?.({
        type: "error",
        description: extractErrorMessage(error, "Không thể xác nhận đơn hàng."),
      });
    } finally {
      setActionLoading(null);
    }
  };

  const executeCancelOrder = async () => {
    if (!cancelModal.orderId) return;
    if (cancelReason.trim().length < 5)
      return toast.add?.({
        type: "error",
        description: "Vui lòng nhập lý do hủy chi tiết (ít nhất 5 ký tự).",
      });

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
    } catch (error) {
      toast.add?.({
        type: "error",
        description: extractErrorMessage(error, "Không thể hủy đơn hàng."),
      });
    } finally {
      setActionLoading(null);
    }
  };

  return {
    orders,
    counters,
    activeTab,
    setActiveTab,
    page,
    setPage,
    totalPages,
    isLoading,
    searchQuery,
    setSearchQuery,
    actionLoading,
    cancelModal,
    setCancelModal,
    cancelReason,
    setCancelReason,
    detailSheet,
    setDetailSheet,
    orderDetail,
    isDetailLoading,
    handleOpenDetail,
    handleConfirmOrder,
    executeCancelOrder,
  };
}
