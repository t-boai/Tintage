import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";

// z
import z from "zod";

// service & helper
import {
  sellerService,
  SellerProduct,
  SellerCounters,
  UpdateProductPayload,
} from "@/app/services/sellerService";
import { useDebounce, extractErrorMessage } from "@/app/helper/format.helper";

export type ImageDisplayItem =
  | { type: "existing"; url: string; publicId: string }
  | { type: "new"; file: File; previewUrl: string };

export const clientProductSchema = z.object({
  name: z.string().trim().min(1, "Tên sản phẩm không được để trống"),
  price: z.number().min(0, "Giá bán không được nhỏ hơn 0"),
  originalPrice: z.number().min(0).optional(),
  stock: z.number().int().min(0, "Tồn kho không được âm"),
  totalImagesCount: z
    .number()
    .min(1, "Sản phẩm phải có ít nhất 1 ảnh")
    .max(9, "Tối đa được tải lên 9 ảnh"),
});

export const extractPublicIdFromUrl = (url: string): string => {
  try {
    const parts = url.split("/upload/");
    if (parts.length < 2) return "legacy_image";
    const pathAfterUpload = parts[1].replace(/^v\d+\//, "");
    const lastDotIndex = pathAfterUpload.lastIndexOf(".");
    return lastDotIndex !== -1
      ? pathAfterUpload.substring(0, lastDotIndex)
      : pathAfterUpload;
  } catch {
    return "legacy_image";
  }
};

export function useSelling() {
  const router = useRouter();
  const [products, setProducts] = React.useState<SellerProduct[]>([]);
  const [counters, setCounters] = React.useState<SellerCounters>({
    all: 0,
    active: 0,
    out_of_stock: 0,
    hidden: 0,
  });
  const [activeTab, setActiveTab] = React.useState("active");
  const [isLoading, setIsLoading] = React.useState(true);
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [searchQuery, _setSearchQuery] = React.useState("");
  const setSearchQuery = React.useCallback((val: string) => {
    _setSearchQuery(val);
    setPage(1);
    setSelectedIds([]);
  }, []);
  const debouncedSearch = useDebounce(searchQuery, 500);
  const [refreshKey, setRefreshKey] = React.useState(0);

  const [isSheetOpen, setIsSheetOpen] = React.useState(false);
  const [editingProduct, setEditingProduct] =
    React.useState<SellerProduct | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [editForm, setEditForm] = React.useState<UpdateProductPayload>({
    name: "",
    price: 0,
    originalPrice: 0,
    stock: 0,
  });
  const [displayImages, setDisplayImages] = React.useState<ImageDisplayItem[]>(
    [],
  );
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [deleteState, setDeleteState] = React.useState<{
    isOpen: boolean;
    type: "single" | "bulk" | null;
    productId?: string;
    productName?: string;
  }>({ isOpen: false, type: null });

  const triggerRefresh = React.useCallback(
    () => setRefreshKey((prev) => prev + 1),
    [],
  );

  React.useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const res = await sellerService.getProducts({
          tab: activeTab,
          page,
          limit: 10,
          search: debouncedSearch,
        });
        if (isMounted && res.data) {
          setProducts(res.data.items);
          setCounters(res.data.counters);
          setTotalPages(res.data.pagination.totalPages || 1);
        }
      } catch {
        if (isMounted)
          toast.add({
            type: "error",
            description: "Lỗi tải danh sách sản phẩm.",
          });
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    fetchData();
    return () => {
      isMounted = false;
    };
  }, [activeTab, page, refreshKey, debouncedSearch]);

  const handleToggleActive = async (
    productId: string,
    currentStatus: boolean,
  ) => {
    const newStatus = !currentStatus;
    setProducts((prev) =>
      prev.map((p) =>
        p._id === productId ? { ...p, isActive: newStatus } : p,
      ),
    );
    try {
      await sellerService.updateProduct(productId, { isActive: newStatus });
      toast.add({
        type: "success",
        description: newStatus ? "Đã hiển thị sản phẩm." : "Đã ẩn sản phẩm.",
      });
      triggerRefresh();
      router.refresh();
    } catch {
      setProducts((prev) =>
        prev.map((p) =>
          p._id === productId ? { ...p, isActive: currentStatus } : p,
        ),
      );
      toast.add({
        type: "error",
        description: "Không thể thay đổi trạng thái.",
      });
    }
  };

  const handleBulkAction = async (action: "hide" | "show" | "delete") => {
    if (selectedIds.length === 0) return;
    if (action === "delete")
      return setDeleteState({ isOpen: true, type: "bulk" });
    const isActive = action === "show";
    const originalProducts = [...products];
    setProducts((prev) =>
      prev.map((p) => (selectedIds.includes(p._id) ? { ...p, isActive } : p)),
    );
    try {
      const results = await Promise.allSettled(
        selectedIds.map((id) => sellerService.updateProduct(id, { isActive })),
      );
      toast.add({
        type: "success",
        description: `Đã ${isActive ? "hiển thị" : "ẩn"} ${results.filter((res) => res.status === "fulfilled").length} sản phẩm.`,
      });
      setSelectedIds([]);
      triggerRefresh();
      router.refresh();
    } catch {
      setProducts(originalProducts);
      toast.add({ type: "error", description: "Lỗi cập nhật hàng loạt." });
    }
  };

  const executeDelete = async () => {
    const { type, productId } = deleteState;
    setDeleteState({ isOpen: false, type: null });
    const originalProducts = [...products];
    if (type === "single" && productId) {
      setProducts((prev) => prev.filter((p) => p._id !== productId));
      try {
        await sellerService.deleteProduct(productId);
        toast.add({
          type: "success",
          description: "Đã xóa sản phẩm thành công.",
        });
        triggerRefresh();
        router.refresh();
      } catch (error) {
        setProducts(originalProducts);
        toast.add({
          type: "error",
          description: extractErrorMessage(
            error,
            "Không thể xóa sản phẩm lúc này.",
          ),
        });
      }
    } else if (type === "bulk") {
      setProducts((prev) => prev.filter((p) => !selectedIds.includes(p._id)));
      try {
        const results = await Promise.allSettled(
          selectedIds.map((id) => sellerService.deleteProduct(id)),
        );
        toast.add({
          type: "success",
          description: `Đã xóa thành công ${results.filter((res) => res.status === "fulfilled").length}/${selectedIds.length} sản phẩm.`,
        });
        setSelectedIds([]);
        triggerRefresh();
        router.refresh();
      } catch {
        setProducts(originalProducts);
        toast.add({
          type: "error",
          description: "Lỗi kết nối khi xóa sản phẩm.",
        });
      }
    }
  };

  const handleSaveProduct = async () => {
    if (!editingProduct) return;
    const validationResult = clientProductSchema.safeParse({
      name: editForm.name,
      price: editForm.price,
      originalPrice: editForm.originalPrice,
      stock: editForm.stock,
      totalImagesCount: displayImages.length,
    });
    if (!validationResult.success)
      return toast.add({
        type: "error",
        description:
          validationResult.error.issues[0]?.message || "Dữ liệu không hợp lệ",
      });

    setIsSaving(true);
    try {
      const filesToUpload = displayImages
        .filter(
          (img): img is Extract<ImageDisplayItem, { type: "new" }> =>
            img.type === "new",
        )
        .map((img) => img.file);
      let newUploadedData: { url: string; publicId: string }[] = [];
      if (filesToUpload.length > 0) {
        const sigRes = await sellerService.getProductUploadSignature();
        const { signature, timestamp, folder, apiKey, cloudName, tags } =
          sigRes.data!;
        newUploadedData = await Promise.all(
          filesToUpload.map(async (file) => {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("signature", signature);
            formData.append("timestamp", String(timestamp));
            formData.append("folder", folder);
            formData.append("api_key", apiKey);
            if (tags)
              formData.append(
                "tags",
                Array.isArray(tags) ? tags.join(",") : tags,
              );
            const cloudRes = await fetch(
              `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
              { method: "POST", body: formData },
            );
            const data = await cloudRes.json();
            if (!cloudRes.ok) throw new Error();
            return { url: data.secure_url, publicId: data.public_id };
          }),
        );
      }
      let uploadIndex = 0;
      const finalImages = displayImages.map((img) =>
        img.type === "existing"
          ? { url: img.url, publicId: img.publicId }
          : newUploadedData[uploadIndex++],
      );
      await sellerService.updateProduct(editingProduct._id, {
        ...editForm,
        images: finalImages,
      });
      toast.add({
        type: "success",
        description: "Cập nhật sản phẩm thành công.",
      });
      setIsSheetOpen(false);
      triggerRefresh();
      router.refresh();
    } catch (error) {
      console.error("lỗi cập nhật sản phẩm: ", error);
      toast.add({ type: "error", description: "Lỗi cập nhật sản phẩm." });
    } finally {
      setIsSaving(false);
    }
  };

  return {
    products,
    counters,
    activeTab,
    setActiveTab,
    page,
    setPage,
    totalPages,
    isLoading,
    selectedIds,
    setSelectedIds,
    searchQuery,
    setSearchQuery,
    deleteState,
    setDeleteState,
    isSheetOpen,
    setIsSheetOpen,
    isSaving,
    editForm,
    setEditForm,
    displayImages,
    setDisplayImages,
    fileInputRef,
    editingProduct,
    setEditingProduct,
    handleToggleActive,
    handleBulkAction,
    executeDelete,
    handleSaveProduct,
  };
}
