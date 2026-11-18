"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, MapPin, Store } from "lucide-react";
import { z } from "zod";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";

import { useAppDispatch, useAppSelector } from "@/app/redux/hook";
import { setUser, closeShopLocationModal } from "@/app/redux/slices/authSlice";

import { useVietnamLocation } from "@/app/hooks/useVietnamLocation";
import { sellerService } from "@/app/services/sellerService";

const shopLocationSchema = z.object({
  province: z.string().min(1, "Vui lòng chọn Tỉnh/Thành"),
  district: z.string().min(1, "Vui lòng chọn Quận/Huyện"),
  ward: z.string().min(1, "Vui lòng chọn Phường/Xã"),
  street: z.string().min(1, "Vui lòng nhập số nhà, tên đường"),
});

type FormState = z.infer<typeof shopLocationSchema>;

export default function RequireShopLocationModal() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user, isShopLocationModalOpen, shopLocationRedirectTo } =
    useAppSelector((state) => state.auth);

  const { provinces, districts, wards, fetchDistricts, fetchWards } =
    useVietnamLocation();

  const [formData, setFormData] = React.useState<FormState>({
    province: "",
    district: "",
    ward: "",
    street: "",
  });

  const [selectedIds, setSelectedIds] = React.useState({
    provinceId: "",
    districtId: "",
    wardId: "",
  });
  const [errors, setErrors] = React.useState<Partial<FormState>>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleClose = React.useCallback(
    (open: boolean) => {
      if (!open && !isSubmitting) {
        dispatch(closeShopLocationModal());
      }
    },
    [dispatch, isSubmitting],
  );

  const handleProvinceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const provinceId = e.target.value;
    const selected = provinces.find((p) => p.id === provinceId);
    if (selected) {
      setFormData({
        ...formData,
        province: selected.full_name,
        district: "",
        ward: "",
      });
      setSelectedIds({ provinceId, districtId: "", wardId: "" });
      fetchDistricts(provinceId);
      setErrors({ ...errors, province: "" });
    }
  };

  const handleDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const districtId = e.target.value;
    const selected = districts.find((d) => d.id === districtId);
    if (selected) {
      setFormData({ ...formData, district: selected.full_name, ward: "" });
      setSelectedIds({ ...selectedIds, districtId, wardId: "" });
      fetchWards(districtId);
      setErrors({ ...errors, district: "" });
    }
  };

  const handleWardChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const wardId = e.target.value;
    const selected = wards.find((w) => w.id === wardId);
    if (selected) {
      setFormData({ ...formData, ward: selected.full_name });
      setSelectedIds({ ...selectedIds, wardId });
      setErrors({ ...errors, ward: "" });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const validation = shopLocationSchema.safeParse(formData);
    if (!validation.success) {
      const newErrors: Partial<FormState> = {};
      validation.error.issues.forEach((issue) => {
        newErrors[issue.path[0] as keyof FormState] = issue.message;
      });
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await sellerService.patchShopLocation(formData);

      toast.add({
        type: "success",
        description: res.message || "Cập nhật địa chỉ kho thành công!",
      });

      dispatch(
        setUser({
          ...user,
          isVerifiedSeller: true,
          shopLocation: res.data || {
            ...formData,
            fullAddress: `${formData.street}, ${formData.ward}, ${formData.district}, ${formData.province}`,
          },
        }),
      );

      const nextRoute = shopLocationRedirectTo;
      dispatch(closeShopLocationModal());

      if (nextRoute) {
        router.push(nextRoute);
      }
    } catch (error: unknown) {
      const errMsg =
        error instanceof Error
          ? error.message
          : "Lỗi khi cập nhật địa chỉ kho lấy hàng.";
      toast.add({ type: "error", description: errMsg });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isShopLocationModalOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md rounded-[2rem] p-6 sm:p-8">
        <DialogHeader className="mb-2 flex flex-col items-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-(--primaryCus)">
            <Store size={32} strokeWidth={2} />
          </div>
          <DialogTitle className="text-xl font-black text-neutral-900">
            Khai báo Kho lấy hàng
          </DialogTitle>
          <DialogDescription className="mt-2 text-sm leading-relaxed text-neutral-500">
            Để đăng bán sản phẩm và kết nối đối tác vận chuyển, Tintage cần biết
            địa chỉ kho hàng chính xác của bạn.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold tracking-wider text-neutral-500 uppercase">
              Tỉnh / Thành phố
            </label>
            <select
              value={selectedIds.provinceId}
              onChange={handleProvinceChange}
              className={`h-11 w-full rounded-xl border px-3 text-sm focus:ring-1 focus:outline-none ${errors.province ? "border-red-500 focus:border-red-500 focus:ring-red-500" : "border-neutral-200 focus:border-(--primaryCus) focus:ring-(--primaryCus)"}`}
            >
              <option value="" disabled>
                Chọn Tỉnh/Thành phố
              </option>
              {provinces.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.full_name}
                </option>
              ))}
            </select>
            {errors.province && (
              <p className="text-[11px] font-bold text-red-500">
                {errors.province}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold tracking-wider text-neutral-500 uppercase">
                Quận / Huyện
              </label>
              <select
                value={selectedIds.districtId}
                onChange={handleDistrictChange}
                disabled={!selectedIds.provinceId}
                className={`h-11 w-full rounded-xl border px-3 text-sm focus:ring-1 focus:outline-none disabled:bg-neutral-100 ${errors.district ? "border-red-500 focus:border-red-500 focus:ring-red-500" : "border-neutral-200 focus:border-(--primaryCus) focus:ring-(--primaryCus)"}`}
              >
                <option value="" disabled>
                  Chọn Quận/Huyện
                </option>
                {districts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.full_name}
                  </option>
                ))}
              </select>
              {errors.district && (
                <p className="text-[11px] font-bold text-red-500">
                  {errors.district}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold tracking-wider text-neutral-500 uppercase">
                Phường / Xã
              </label>
              <select
                value={selectedIds.wardId}
                onChange={handleWardChange}
                disabled={!selectedIds.districtId}
                className={`h-11 w-full rounded-xl border px-3 text-sm focus:ring-1 focus:outline-none disabled:bg-neutral-100 ${errors.ward ? "border-red-500 focus:border-red-500 focus:ring-red-500" : "border-neutral-200 focus:border-(--primaryCus) focus:ring-(--primaryCus)"}`}
              >
                <option value="" disabled>
                  Chọn Phường/Xã
                </option>
                {wards.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.full_name}
                  </option>
                ))}
              </select>
              {errors.ward && (
                <p className="text-[11px] font-bold text-red-500">
                  {errors.ward}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold tracking-wider text-neutral-500 uppercase">
              Số nhà, Tên đường
            </label>
            <Input
              value={formData.street}
              onChange={(e) => {
                setFormData({ ...formData, street: e.target.value });
                setErrors({ ...errors, street: "" });
              }}
              placeholder="VD: 123 Đường Số 1..."
              className={`h-11 rounded-xl focus-visible:ring-(--primaryCus) ${errors.street ? "border-red-500 focus-visible:ring-red-500" : ""}`}
            />
            {errors.street && (
              <p className="text-[11px] font-bold text-red-500">
                {errors.street}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="mt-4 h-12 w-full rounded-xl bg-(--primaryCus) font-bold text-white uppercase hover:bg-(--primaryCus)/90 disabled:opacity-50"
          >
            {isSubmitting ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <MapPin className="mr-2 h-5 w-5" />
            )}
            {isSubmitting ? "Đang lưu..." : "Xác nhận & Hoàn tất"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
