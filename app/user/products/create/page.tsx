"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  UploadCloud,
  X,
  Loader2,
  Save,
  Send,
  Info,
  DollarSign,
  Tags,
  Image as ImageIcon,
  ChevronLeft,
  Check,
  ChevronsUpDown,
  Search,
  AlertCircle,
  Store,
  MapPin,
} from "lucide-react";

// Components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

// Redux
import { useAppDispatch, useAppSelector } from "@/app/redux/hook";
import {
  openAuthModal,
  openShopLocationModal,
} from "@/app/redux/slices/authSlice";

import { sellerService } from "@/app/services/sellerService";
import { CreateProductPayload } from "@/app/interfaces/seller.interfaces";
import { homeService } from "@/app/services/homeService";
import { productService } from "@/app/services/productService";
import { CategoriesItem } from "@/app/interfaces/home.interfaces";

import {
  STATIC_COLORS,
  STATIC_SIZE_GROUPS,
  STATIC_GENDERS,
} from "@/app/config/filterSearch.config";

type NewImageItem = { type: "new"; file: File; previewUrl: string };

interface CloudinaryErrorResponse {
  error?: { message?: string };
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const triggerBaseClass =
  "flex h-11 w-full items-center justify-between rounded-xl border border-neutral-200 bg-neutral-50/50 px-4 py-2 text-[13px] font-medium transition-colors hover:bg-white focus:bg-white focus:outline-none focus:ring-1 focus:ring-(--primaryCus) disabled:opacity-50 disabled:cursor-not-allowed";

function useOutsideClick(
  ref: React.RefObject<HTMLDivElement | null>,
  handler: () => void,
) {
  React.useEffect(() => {
    const listener = (event: MouseEvent | TouchEvent) => {
      if (!ref.current || ref.current.contains(event.target as Node)) return;
      handler();
    };
    document.addEventListener("mousedown", listener);
    document.addEventListener("touchstart", listener);
    return () => {
      document.removeEventListener("mousedown", listener);
      document.removeEventListener("touchstart", listener);
    };
  }, [ref, handler]);
}

function SmartDropdown({
  options,
  value,
  onChange,
  placeholder,
  allowAdd = false,
  isGrouped = false,
  disabled = false,
}: {
  options: { label: string; value: string; group?: string }[];
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
  allowAdd?: boolean;
  isGrouped?: boolean;
  disabled?: boolean;
}) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const ref = React.useRef<HTMLDivElement>(null);

  useOutsideClick(ref, () => {
    if (isOpen) setIsOpen(false);
  });

  const filteredOptions = React.useMemo(() => {
    if (!search) return options;
    return options.filter((o) =>
      o.label.toLowerCase().includes(search.toLowerCase()),
    );
  }, [options, search]);

  const displayLabel = allowAdd
    ? value
    : options.find((o) => o.value === value)?.label || "";

  const grouped = React.useMemo(() => {
    if (!isGrouped) return { ungrouped: filteredOptions };
    const groups: Record<string, typeof options> = {};
    filteredOptions.forEach((o) => {
      const g = o.group || "Khác";
      if (!groups[g]) groups[g] = [];
      groups[g].push(o);
    });
    return groups;
  }, [filteredOptions, isGrouped]);

  return (
    <div ref={ref} className="relative w-full">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(triggerBaseClass, "gap-2")}
      >
        <span
          className={cn(
            "min-w-0 truncate text-left",
            !displayLabel ? "text-neutral-500" : "text-neutral-900",
          )}
        >
          {displayLabel || placeholder}
        </span>
        <ChevronsUpDown className="h-4 w-4 shrink-0 text-neutral-400" />
      </button>

      {isOpen && (
        <div className="animate-in fade-in zoom-in-95 absolute top-[calc(100%+4px)] left-0 z-100 w-full overflow-hidden rounded-xl border border-neutral-200 bg-white p-1 shadow-xl">
          <div className="flex items-center border-b border-neutral-100 px-3 py-2">
            <Search className="mr-2 h-4 w-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Tìm kiếm..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent text-[13px] outline-none placeholder:text-neutral-400"
            />
          </div>
          <div className="custom-scrollbar max-h-60 overflow-y-auto p-1">
            {filteredOptions.length === 0 && !allowAdd && (
              <div className="py-4 text-center text-[13px] text-neutral-500">
                Không tìm thấy kết quả.
              </div>
            )}

            {filteredOptions.length === 0 && allowAdd && search && (
              <div className="px-2 py-3 text-center text-[13px] text-neutral-500">
                Thêm mới <b className="text-neutral-900">{search}</b>
                <button
                  type="button"
                  onClick={() => {
                    onChange(search);
                    setIsOpen(false);
                    setSearch("");
                  }}
                  className="mt-2 block w-full rounded-md bg-(--primaryCus) py-1.5 font-bold text-white transition-colors hover:bg-(--primaryCus)/90"
                >
                  Sử dụng tên này
                </button>
              </div>
            )}

            {!isGrouped &&
              filteredOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                    setSearch("");
                  }}
                  className="flex w-full items-center rounded-lg px-2 py-2 text-left text-[13px] font-medium hover:bg-neutral-100"
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4 text-(--primaryCus)",
                      value === opt.value ? "opacity-100" : "opacity-0",
                    )}
                  />
                  {opt.label}
                </button>
              ))}

            {isGrouped &&
              Object.entries(grouped).map(([groupName, items]) => (
                <div key={groupName} className="mb-2 last:mb-0">
                  <div className="sticky top-0 z-10 bg-white/90 px-3 py-1.5 text-[10px] font-bold tracking-widest text-neutral-500 uppercase backdrop-blur-sm">
                    {groupName}
                  </div>
                  {items.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        onChange(opt.value);
                        setIsOpen(false);
                        setSearch("");
                      }}
                      className="flex w-full items-center rounded-lg py-2 pr-2 pl-4 text-left text-[13px] font-medium hover:bg-neutral-100"
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4 text-(--primaryCus)",
                          value === opt.value ? "opacity-100" : "opacity-0",
                        )}
                      />
                      {opt.label}
                    </button>
                  ))}
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function CreateProductPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user, isLoading: isAuthLoading } = useAppSelector(
    (state) => state.auth,
  );

  const hasShopLocation = Boolean(
    user?.shopLocation?.province || user?.isVerifiedSeller,
  );

  const [globalError, setGlobalError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (isAuthLoading) return;

    if (!user) {
      dispatch(openAuthModal("login"));
      router.replace("/");
      return;
    }

    if (!hasShopLocation) {
      dispatch(openShopLocationModal());
    }
  }, [isAuthLoading, user, hasShopLocation, dispatch, router]);

  const notifyError = (msg: string) => {
    console.error("Lỗi Submit:", msg);
    setGlobalError(msg);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    try {
      const t = toast as unknown as Record<string, unknown>;
      if (t && typeof t.add === "function") {
        (t.add as (opts: { type: string; description: string }) => void)({
          type: "error",
          description: msg,
        });
      } else if (t && typeof t.error === "function") {
        (t.error as (msg: string) => void)(msg);
      } else if (typeof toast === "function") {
        (
          toast as unknown as (opts: {
            variant: string;
            description: string;
          }) => void
        )({ variant: "destructive", description: msg });
      }
    } catch {}
  };

  const notifySuccess = (msg: string) => {
    setGlobalError(null);
    try {
      const t = toast as unknown as Record<string, unknown>;
      if (t && typeof t.add === "function") {
        (t.add as (opts: { type: string; description: string }) => void)({
          type: "success",
          description: msg,
        });
      } else if (t && typeof t.success === "function") {
        (t.success as (msg: string) => void)(msg);
      } else if (typeof toast === "function") {
        (toast as unknown as (opts: { description: string }) => void)({
          description: msg,
        });
      }
    } catch {}
  };

  const [categories, setCategories] = React.useState<CategoriesItem[]>([]);
  const [dbBrands, setDbBrands] = React.useState<string[]>([]);
  const [isLoadingData, setIsLoadingData] = React.useState(true);

  React.useEffect(() => {
    if (isAuthLoading || !user || !hasShopLocation) return;

    let isMounted = true;
    Promise.all([
      homeService.getCategories(),
      productService.searchProducts({ getFilters: true }),
    ])
      .then(([catsRes, searchRes]) => {
        if (isMounted) {
          setCategories(catsRes || []);
          if (searchRes?.filtersInfo?.brands?.length) {
            setDbBrands(searchRes.filtersInfo.brands.map((b) => b.name));
          } else {
            setDbBrands([]);
          }
          setIsLoadingData(false);
        }
      })
      .catch((err: unknown) => {
        console.error("Lỗi fetch data ban đầu:", err);
        if (isMounted) {
          setIsLoadingData(false);
          setGlobalError(
            "Không thể tải dữ liệu danh mục ban đầu. Vui lòng tải lại trang.",
          );
        }
      });
    return () => {
      isMounted = false;
    };
  }, [isAuthLoading, user, hasShopLocation]);

  const [form, setForm] = React.useState({
    name: "",
    category: "",
    price: "",
    originalPrice: "",
    stock: "1",
    condition: "100",
    gender: "unisex",
    size: "",
    material: "",
    description: "",
  });

  const [brandInput, setBrandInput] = React.useState("");
  const [selectedColors, setSelectedColors] = React.useState<string[]>([]);
  const [colorNote, setColorNote] = React.useState("");

  const toggleColor = (colorId: string) => {
    setSelectedColors((prev) =>
      prev.includes(colorId)
        ? prev.filter((id) => id !== colorId)
        : [...prev, colorId],
    );
  };

  const [isSavingDraft, setIsSavingDraft] = React.useState(false);
  const [isPublishing, setIsPublishing] = React.useState(false);

  const [displayImages, setDisplayImages] = React.useState<NewImageItem[]>([]);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const displayImagesRef = React.useRef(displayImages);
  React.useEffect(() => {
    displayImagesRef.current = displayImages;
  }, [displayImages]);

  React.useEffect(() => {
    return () =>
      displayImagesRef.current.forEach((img) =>
        URL.revokeObjectURL(img.previewUrl),
      );
  }, []);

  const handleAddImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    if (displayImages.length + files.length > 9) {
      notifyError("Chỉ được tải lên tối đa 9 ảnh.");
      return;
    }
    const validFiles: NewImageItem[] = [];
    files.forEach((file) => {
      if (file.size > MAX_FILE_SIZE)
        notifyError(`Ảnh "${file.name}" vượt 5MB.`);
      else
        validFiles.push({
          type: "new",
          file,
          previewUrl: URL.createObjectURL(file),
        });
    });
    setDisplayImages((prev) => [...prev, ...validFiles]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setDisplayImages((prev) => {
      URL.revokeObjectURL(prev[indexToRemove].previewUrl);
      return prev.filter((_, i) => i !== indexToRemove);
    });
  };

  const formatCurrency = (val: string) =>
    val ? parseInt(val, 10).toLocaleString("vi-VN") : "";

  const handleSubmit = async (isActive: boolean) => {
    // Chặn trước khi upload Cloudinary nếu thiếu kho lấy hàng
    if (!hasShopLocation) {
      dispatch(openShopLocationModal());
      return;
    }

    try {
      setGlobalError(null);
      if (isActive) setIsPublishing(true);
      else setIsSavingDraft(true);

      const finalBrand = brandInput.trim();

      if (!form.name.trim()) throw new Error("Vui lòng nhập tên sản phẩm.");
      if (!form.category) throw new Error("Vui lòng chọn danh mục.");
      if (displayImages.length === 0)
        throw new Error("Vui lòng thêm ít nhất 1 hình ảnh.");

      if (isActive) {
        if (!finalBrand)
          throw new Error("Vui lòng chọn hoặc nhập thương hiệu.");
        if (!form.size) throw new Error("Vui lòng chọn kích cỡ.");
        if (selectedColors.length === 0 && !colorNote.trim())
          throw new Error("Vui lòng chọn hoặc ghi chú màu sắc.");
        if (Number(form.price) < 1000)
          throw new Error("Giá bán phải từ 1.000đ trở lên.");
        if (Number(form.stock) < 1)
          throw new Error("Số lượng tồn kho phải ít nhất là 1 để đăng bán.");
        if (form.description.trim().length < 10) {
          throw new Error("Mô tả sản phẩm quá ngắn (tối thiểu 10 ký tự).");
        }
      }

      let uploadedData: { url: string; publicId: string }[] = [];

      if (displayImages.length > 0) {
        const sigRes = await sellerService.getProductUploadSignature();
        if (!sigRes.data) throw new Error("Lỗi xác thực tải ảnh từ máy chủ.");

        const { signature, timestamp, folder, apiKey, cloudName, tags } =
          sigRes.data;

        const uploadPromises = displayImages.map(async (img) => {
          const formData = new FormData();
          formData.append("file", img.file);
          formData.append("api_key", apiKey);
          formData.append("timestamp", String(timestamp));
          formData.append("signature", signature);

          if (folder) formData.append("folder", folder);
          if (tags) {
            const tagsStr = Array.isArray(tags) ? tags.join(",") : String(tags);
            formData.append("tags", tagsStr);
          }

          const cloudRes = await fetch(
            `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
            { method: "POST", body: formData },
          );
          if (!cloudRes.ok) {
            const errData = (await cloudRes
              .json()
              .catch(() => null)) as CloudinaryErrorResponse | null;
            throw new Error(
              `Cloudinary Error: ${errData?.error?.message || "Lỗi tải ảnh"}`,
            );
          }
          const data = (await cloudRes.json()) as {
            secure_url: string;
            public_id: string;
          };
          return { url: data.secure_url, publicId: data.public_id };
        });

        uploadedData = await Promise.all(uploadPromises);
      }

      const finalColors = [...selectedColors];
      if (colorNote.trim()) finalColors.push(colorNote.trim());

      const payload: CreateProductPayload = {
        name: form.name.trim(),
        brand: finalBrand || "No Brand",
        category: form.category,
        price: Number(form.price) || 0,
        originalPrice: Number(form.originalPrice) || 0,
        stock: Number(form.stock) || 0,
        condition: Number(form.condition) || 100,
        gender: form.gender,
        size: form.size || "FreeSize",
        colors: finalColors,
        material: form.material.trim(),
        description: form.description.trim(),
        isActive,
        images: uploadedData,
      };

      await sellerService.createProduct(payload);

      notifySuccess(
        isActive ? "Đăng bán sản phẩm thành công!" : "Đã lưu nháp an toàn.",
      );

      displayImages.forEach((img) => URL.revokeObjectURL(img.previewUrl));
      setDisplayImages([]);
      router.back();
      router.refresh();
    } catch (error: unknown) {
      let errorMessage = "Đã xảy ra lỗi hệ thống.";
      const errObj = error as {
        response?: { data?: { message?: string } };
        data?: { message?: string };
        message?: string;
      };

      if (errObj?.response?.data?.message) {
        errorMessage = errObj.response.data.message;
      } else if (errObj?.data?.message) {
        errorMessage = errObj.data.message;
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === "string") {
        errorMessage = error;
      }

      notifyError(errorMessage);
    } finally {
      setIsPublishing(false);
      setIsSavingDraft(false);
    }
  };

  if (isAuthLoading || !user) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-(--primaryCus)" />
      </div>
    );
  }

  if (!hasShopLocation) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-3 sm:px-4">
        <div className="w-full max-w-md rounded-2xl border border-neutral-200/60 bg-white p-5 text-center shadow-sm sm:rounded-3xl sm:p-8">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-(--primaryCus)">
            <Store size={32} />
          </div>
          <h1 className="text-xl font-black text-neutral-900">
            Cần khai báo kho lấy hàng
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-neutral-500">
            Vui lòng cập nhật địa chỉ kho lấy hàng trước khi tạo và đăng bán sản
            phẩm trên TINTAGE.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Button
              type="button"
              onClick={() => dispatch(openShopLocationModal())}
              className="h-11 w-full rounded-xl bg-(--primaryCus) font-bold text-white hover:bg-(--primaryCus)/90"
            >
              <MapPin className="mr-2 h-4 w-4" /> Khai báo địa chỉ ngay
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => router.back()}
              className="h-11 w-full rounded-xl font-bold text-neutral-500"
            >
              Quay lại
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const isFormLocked = isPublishing || isSavingDraft || isLoadingData;

  const brandOptions = dbBrands.map((b) => ({ label: b, value: b }));
  const categoryOptions = categories.map((c) => ({
    label: c.name,
    value: String((c as { _id?: string; id?: string })._id || c.id),
  }));
  const sizeOptions = STATIC_SIZE_GROUPS.flatMap((g) =>
    g.items.map((i) => ({
      label: i.label,
      value: String(i.value),
      group: g.groupName,
    })),
  );

  return (
    <div className="animate-in fade-in mx-auto max-w-275 space-y-5 px-3 pt-4 pb-24 duration-500 sm:space-y-6 sm:px-4 sm:pt-6 sm:pb-28 md:px-6 md:pt-8 md:pb-32 lg:px-8 xl:max-w-7xl 2xl:max-w-345">
      <div className="flex items-center gap-3 sm:gap-4 md:gap-5">
        <Button
          variant="outline"
          size="icon"
          onClick={() => router.back()}
          disabled={isFormLocked}
          className="transition-hover h-10 w-10 shrink-0 rounded-xl border-neutral-200 bg-white text-neutral-600 shadow-sm hover:bg-neutral-100 hover:text-neutral-900 sm:h-11 sm:w-11"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div className="min-w-0">
          <h1 className="text-xl font-extrabold tracking-tight text-neutral-900 sm:text-2xl md:text-3xl">
            Thêm sản phẩm mới
          </h1>
          <p className="mt-0.5 text-xs font-medium text-neutral-500 sm:mt-1 sm:text-sm">
            Hoàn thiện thông tin để đăng bán trên sàn thương mại.
          </p>
        </div>
      </div>

      {globalError && (
        <div className="animate-in fade-in slide-in-from-top-2 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800 shadow-sm">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-500" />
          <p className="text-sm font-semibold">{globalError}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12 xl:gap-8">
        <div className="space-y-5 sm:space-y-6 lg:col-span-8 lg:space-y-8">
          <section className="rounded-2xl border border-neutral-200/60 bg-white shadow-sm ring-1 ring-black/5">
            <div className="rounded-t-2xl border-b border-neutral-100 bg-neutral-50/50 px-4 py-3.5 sm:px-6 sm:py-4">
              <div className="flex items-center gap-2">
                <Info className="h-4.5 w-4.5 text-(--primaryCus) sm:h-5 sm:w-5" />
                <h2 className="text-sm font-bold text-neutral-900 sm:text-base">
                  Thông tin cơ bản
                </h2>
              </div>
            </div>

            <div className="space-y-4 p-4 sm:space-y-6 sm:p-6">
              <div className="space-y-2">
                <label className="text-[13px] font-bold text-neutral-700">
                  Tên sản phẩm <span className="text-red-500">*</span>
                </label>
                <Input
                  disabled={isFormLocked}
                  placeholder="Ví dụ: Áo khoác da bò vintage..."
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={cn(triggerBaseClass, "justify-start")}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
                <div className="space-y-2">
                  <label className="text-[13px] font-bold text-neutral-700">
                    Thương hiệu <span className="text-red-500">*</span>
                  </label>
                  <SmartDropdown
                    options={brandOptions}
                    value={brandInput}
                    onChange={setBrandInput}
                    placeholder="Chọn thương hiệu..."
                    allowAdd={true}
                    disabled={isFormLocked}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[13px] font-bold text-neutral-700">
                    Danh mục <span className="text-red-500">*</span>
                  </label>
                  <SmartDropdown
                    options={categoryOptions}
                    value={form.category}
                    onChange={(val) => setForm({ ...form, category: val })}
                    placeholder="Chọn danh mục..."
                    disabled={isFormLocked}
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-neutral-200/60 bg-white shadow-sm ring-1 ring-black/5">
            <div className="rounded-t-2xl border-b border-neutral-100 bg-neutral-50/50 px-4 py-3.5 sm:px-6 sm:py-4">
              <div className="flex items-center gap-2">
                <Tags className="h-4.5 w-4.5 text-(--primaryCus) sm:h-5 sm:w-5" />
                <h2 className="text-sm font-bold text-neutral-900 sm:text-base">
                  Chi tiết sản phẩm
                </h2>
              </div>
            </div>

            <div className="space-y-5 p-4 sm:space-y-7 sm:p-6 lg:space-y-8">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-12">
                <div className="space-y-2 sm:col-span-2 xl:col-span-5">
                  <label className="text-[13px] font-bold text-neutral-700">
                    Giới tính
                  </label>
                  <div className="flex h-11 rounded-xl bg-neutral-100/80 p-1">
                    {STATIC_GENDERS.map((g) => {
                      const isActive = form.gender === g.id;
                      return (
                        <button
                          key={g.id}
                          type="button"
                          disabled={isFormLocked}
                          onClick={() => setForm({ ...form, gender: g.id })}
                          className={cn(
                            "flex flex-1 items-center justify-center rounded-lg text-xs font-semibold transition-all duration-200 disabled:opacity-50 sm:text-sm",
                            isActive
                              ? "bg-white text-neutral-900 shadow-sm ring-1 ring-black/5"
                              : "text-neutral-500 hover:text-neutral-700",
                          )}
                        >
                          {g.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2 xl:col-span-4">
                  <label className="text-[13px] font-bold text-neutral-700">
                    Kích cỡ <span className="text-red-500">*</span>
                  </label>
                  <SmartDropdown
                    options={sizeOptions}
                    value={form.size}
                    onChange={(val) => setForm({ ...form, size: val })}
                    placeholder="Chọn Size..."
                    isGrouped={true}
                    disabled={isFormLocked}
                  />
                </div>

                <div className="space-y-2 xl:col-span-3">
                  <label className="text-[13px] font-bold text-neutral-700">
                    Độ mới (%)
                  </label>
                  <Input
                    disabled={isFormLocked}
                    type="number"
                    min={0}
                    max={100}
                    value={form.condition}
                    onChange={(e) =>
                      setForm({ ...form, condition: e.target.value })
                    }
                    className={cn(triggerBaseClass, "justify-start")}
                  />
                </div>
              </div>

              <hr className="border-neutral-100" />

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[13px] font-bold text-neutral-700">
                    Màu sắc <span className="text-red-500">*</span>
                  </label>
                  <span className="text-xs text-neutral-400">
                    Chọn nhiều màu nếu cần
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 rounded-xl border border-neutral-100 bg-neutral-50/50 p-2.5 sm:gap-2.5 sm:p-3">
                  {STATIC_COLORS.map((color) => {
                    const isSelected = selectedColors.includes(color.id);
                    return (
                      <button
                        key={color.id}
                        type="button"
                        disabled={isFormLocked}
                        onClick={() => toggleColor(color.id)}
                        className={cn(
                          "relative flex h-8 w-8 items-center justify-center rounded-full border shadow-sm transition-all hover:scale-105 disabled:opacity-50 sm:h-9 sm:w-9",
                          isSelected
                            ? "border-(--primaryCus) ring-2 ring-(--primaryCus) ring-offset-2"
                            : "border-neutral-200/50",
                        )}
                        style={{ backgroundColor: color.hex }}
                        title={color.name}
                      >
                        {isSelected && (
                          <Check
                            size={16}
                            strokeWidth={3}
                            className={
                              color.id === "white" || color.id === "khaki"
                                ? "text-neutral-900"
                                : "text-white"
                            }
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
                <Input
                  disabled={isFormLocked}
                  placeholder="Ghi chú màu sắc (VD: Xanh navy đậm, Đỏ đô...)"
                  value={colorNote}
                  onChange={(e) => setColorNote(e.target.value)}
                  className={cn(triggerBaseClass, "justify-start")}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[13px] font-bold text-neutral-700">
                  Chất liệu
                </label>
                <Input
                  disabled={isFormLocked}
                  placeholder="100% Cotton, Denim, Nỉ bông..."
                  value={form.material}
                  onChange={(e) =>
                    setForm({ ...form, material: e.target.value })
                  }
                  className={cn(triggerBaseClass, "justify-start")}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[13px] font-bold text-neutral-700">
                  Mô tả chi tiết <span className="text-red-500">*</span>
                </label>
                <textarea
                  disabled={isFormLocked}
                  placeholder="Nêu rõ xuất xứ, phong cách, hoặc tình trạng lỗi nhẹ (nếu có) - tối thiểu 10 ký tự..."
                  rows={5}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full resize-y rounded-xl border border-neutral-200 bg-neutral-50/50 p-4 text-[13px] font-medium transition-colors focus:border-(--primaryCus) focus:bg-white focus:ring-1 focus:ring-(--primaryCus) focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-5 sm:space-y-6 lg:sticky lg:top-24 lg:col-span-4 lg:space-y-8 lg:self-start">
          <section className="rounded-2xl border border-neutral-200/60 bg-white shadow-sm ring-1 ring-black/5">
            <div className="rounded-t-2xl border-b border-neutral-100 bg-neutral-50/50 px-4 py-3.5 sm:px-6 sm:py-4">
              <div className="flex items-center gap-2">
                <DollarSign className="h-4.5 w-4.5 text-emerald-500 sm:h-5 sm:w-5" />
                <h2 className="text-sm font-bold text-neutral-900 sm:text-base">
                  Bán hàng
                </h2>
              </div>
            </div>

            <div className="space-y-4 p-4 sm:space-y-5 sm:p-6">
              <div className="space-y-2">
                <label className="text-[13px] font-bold text-neutral-700">
                  Giá bán (VNĐ) <span className="text-red-500">*</span>
                </label>
                <Input
                  disabled={isFormLocked}
                  type="text"
                  placeholder="0"
                  value={formatCurrency(form.price)}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      price: e.target.value.replace(/\D/g, ""),
                    })
                  }
                  className={cn(
                    triggerBaseClass,
                    "h-12 border-emerald-200 bg-emerald-50/30 text-lg font-bold text-emerald-700 focus:ring-emerald-500",
                  )}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[13px] font-bold text-neutral-700">
                  Giá gốc (để gạch bỏ)
                </label>
                <Input
                  disabled={isFormLocked}
                  type="text"
                  placeholder="0"
                  value={formatCurrency(form.originalPrice)}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      originalPrice: e.target.value.replace(/\D/g, ""),
                    })
                  }
                  className={cn(
                    triggerBaseClass,
                    "font-medium text-neutral-400 focus:ring-neutral-400",
                  )}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[13px] font-bold text-neutral-700">
                  Số lượng kho <span className="text-red-500">*</span>
                </label>
                <Input
                  disabled={isFormLocked}
                  type="number"
                  min={1}
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  className={cn(triggerBaseClass, "font-bold")}
                />
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-neutral-200/60 bg-white shadow-sm ring-1 ring-black/5">
            <div className="flex items-center justify-between border-b border-neutral-100 bg-neutral-50/50 px-4 py-3.5 sm:px-6 sm:py-4">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-4.5 w-4.5 text-blue-500 sm:h-5 sm:w-5" />
                <h2 className="text-sm font-bold text-neutral-900 sm:text-base">
                  Hình ảnh <span className="text-red-500">*</span>
                </h2>
              </div>
              <span className="rounded-md bg-neutral-200/50 px-2 py-1 text-[11px] font-semibold text-neutral-500">
                {displayImages.length}/9
              </span>
            </div>

            <div className="p-4 sm:p-5">
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3 md:grid-cols-5 lg:grid-cols-3">
                {displayImages.map((img, i) => (
                  <div
                    key={i}
                    className="group relative aspect-square overflow-hidden rounded-xl border border-neutral-200 shadow-sm"
                  >
                    <Image
                      src={img.previewUrl}
                      alt={`img-${i}`}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                      unoptimized
                    />
                    {!isFormLocked && (
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(i)}
                        className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md transition-all hover:bg-red-500"
                      >
                        <X size={14} strokeWidth={3} />
                      </button>
                    )}
                    {i === 0 && (
                      <span className="absolute bottom-0 left-0 w-full bg-(--primaryCus) py-0.5 text-center text-[10px] font-bold tracking-wider text-white">
                        ẢNH BÌA
                      </span>
                    )}
                  </div>
                ))}

                {displayImages.length < 9 && !isFormLocked && (
                  <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50 transition-colors hover:border-(--primaryCus) hover:bg-(--primaryCus)/5">
                    <UploadCloud className="h-6 w-6 text-neutral-400" />
                    <span className="text-[10px] font-bold text-neutral-500">
                      Tải ảnh lên
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      className="hidden"
                      ref={fileInputRef}
                      onChange={handleAddImages}
                    />
                  </label>
                )}
              </div>
              <p className="mt-4 text-center text-[11px] font-medium text-neutral-400">
                Chấp nhận định dạng JPG, PNG, WEBP. Tối đa 5MB/ảnh.
              </p>
            </div>
          </section>
        </div>
      </div>

      <div className="fixed inset-x-3 bottom-3 z-50 flex items-center justify-between gap-2 rounded-2xl border border-neutral-200/60 bg-white/85 p-2 shadow-2xl ring-1 ring-black/5 backdrop-blur-xl sm:inset-x-auto sm:bottom-6 sm:left-1/2 sm:w-[90%] sm:max-w-150 sm:-translate-x-1/2 sm:gap-3 sm:p-3">
        <Button
          type="button"
          variant="ghost"
          onClick={() => handleSubmit(false)}
          disabled={isFormLocked}
          className="h-10.5 flex-1 rounded-xl px-3 text-xs font-bold text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 sm:h-11 sm:flex-initial sm:px-6 sm:text-sm"
        >
          {isSavingDraft ? (
            <Loader2 className="mr-1.5 h-4 w-4 shrink-0 animate-spin sm:mr-2" />
          ) : (
            <Save className="mr-1.5 h-4 w-4 shrink-0 sm:mr-2" />
          )}
          <span className="truncate">Lưu bản nháp</span>
        </Button>
        <Button
          type="button"
          onClick={() => handleSubmit(true)}
          disabled={isFormLocked}
          className="h-10.5 flex-1 rounded-xl bg-(--primaryCus) px-4 text-xs font-bold text-white shadow-md transition-all hover:bg-(--primaryCus)/90 hover:shadow-lg sm:h-11 sm:flex-initial sm:px-8 sm:text-sm"
        >
          {isPublishing ? (
            <Loader2 className="mr-1.5 h-4 w-4 shrink-0 animate-spin sm:mr-2" />
          ) : (
            <Send className="mr-1.5 h-4 w-4 shrink-0 sm:mr-2" />
          )}
          <span className="truncate">Đăng bán ngay</span>
        </Button>
      </div>
    </div>
  );
}
