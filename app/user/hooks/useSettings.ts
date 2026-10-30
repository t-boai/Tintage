import * as React from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";

// z
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

// redux
import { useAppDispatch, useAppSelector } from "@/app/redux/hook";
import { setUser, logout, openAuthModal } from "@/app/redux/slices/authSlice";
import { clearCart } from "@/app/redux/slices/cartSlice";
import { clearHeartList } from "@/app/redux/slices/heartListSlice";

// service & validate
import { authService } from "@/app/services/authService";
import { REGEX_PATTERNS } from "@/app/validates/formAuth.validates";

// shad
import { toast } from "@/components/ui/toast";

// interface & helper
import { User } from "@/app/interfaces/user.interfaces";
import { extractErrorMessage } from "@/app/helper/format.helper";

const profileSchema = z.object({
  fullName: z.string().min(2, "Họ tên quá ngắn").max(50, "Họ tên quá dài"),
});
export type SettingsFormValues = z.infer<typeof profileSchema>;

export function useSettings() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);

  const [isSubmittingProfile, setIsSubmittingProfile] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = React.useState(false);

  const [isPwdModalOpen, setIsPwdModalOpen] = React.useState(false);
  const [pwdStep, setPwdStep] = React.useState<1 | 2 | 3 | 4>(1);
  const [isLoadingPwd, setIsLoadingPwd] = React.useState(false);
  const [step1Error, setStep1Error] = React.useState("");
  const [step2Error, setStep2Error] = React.useState("");
  const [step3Error, setStep3Error] = React.useState("");
  const [focusedInput, setFocusedInput] = React.useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = React.useState("");
  const [otp, setOtp] = React.useState<string[]>(Array(6).fill(""));
  const [actionToken, setActionToken] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [showPwd, setShowPwd] = React.useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [cooldown, setCooldown] = React.useState(0);
  const otpRefs = React.useRef<(HTMLInputElement | null)[]>([]);

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { fullName: user?.fullName || "" },
  });
  const { isDirty } = form.formState;

  React.useEffect(() => {
    if (user && !isDirty) form.reset({ fullName: user.fullName || "" });
  }, [user, form, isDirty]);

  React.useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  React.useEffect(() => {
    if (!isPwdModalOpen) {
      setTimeout(() => {
        setPwdStep(1);
        setCurrentPassword("");
        setOtp(Array(6).fill(""));
        setNewPassword("");
        setConfirmPassword("");
        setShowPwd({ current: false, new: false, confirm: false });
        setStep1Error("");
        setStep2Error("");
        setStep3Error("");
        setFocusedInput(null);
      }, 300);
    }
  }, [isPwdModalOpen]);

  const onSubmitProfile = async (values: SettingsFormValues) => {
    if (!isDirty) return;
    setIsSubmittingProfile(true);
    try {
      const res = await authService.updateProfile(values);
      if (res.data) {
        dispatch(setUser(res.data));
        form.reset({ fullName: res.data.fullName || "" });
        toast.add({
          type: "success",
          description: "Cập nhật hồ sơ thành công!",
        });
      }
    } catch (error) {
      toast.add({
        type: "error",
        description: extractErrorMessage(error, "Lỗi cập nhật."),
      });
    } finally {
      setIsSubmittingProfile(false);
    }
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    if (!user) return;
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.add({
        type: "error",
        description: "Kích thước ảnh không được vượt quá 2MB.",
      });
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    if (!["image/jpeg", "image/png", "image/jpg"].includes(file.type)) {
      toast.add({
        type: "error",
        description: "Chỉ hỗ trợ định dạng JPEG, PNG, JPG.",
      });
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const sigRes = await authService.getAvatarSignature();
      if (!sigRes.data) throw new Error("Không lấy được Signature");
      const { signature, timestamp, folder, apiKey, cloudName } = sigRes.data;

      const formData = new FormData();
      formData.append("file", file);
      formData.append("signature", signature);
      formData.append("timestamp", String(timestamp));
      formData.append("folder", folder);
      formData.append("api_key", apiKey);

      const cloudRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: formData },
      );
      const cloudData = await cloudRes.json();
      if (!cloudRes.ok || !cloudData.secure_url || !cloudData.public_id)
        throw new Error(
          cloudData.error?.message || "Lỗi upload lên Cloudinary",
        );

      const updateRes = await authService.updateAvatar({
        avatarUrl: cloudData.secure_url,
        avatarPublicId: cloudData.public_id,
      });
      if (updateRes.data?.avatar) {
        dispatch(setUser({ ...user, avatar: updateRes.data.avatar } as User));
        toast.add({
          type: "success",
          description: "Cập nhật ảnh đại diện thành công!",
        });
      }
    } catch (error) {
      toast.add({
        type: "error",
        description:
          error instanceof Error ? error.message : "Không thể tải ảnh lên.",
      });
    } finally {
      setIsUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRequestOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setStep1Error("");
    if (!currentPassword)
      return setStep1Error("Vui lòng nhập mật khẩu hiện tại.");

    setIsLoadingPwd(true);
    try {
      await authService.requestChangePasswordOtp(currentPassword);
      setPwdStep(2);
      setCooldown(60);
      setStep1Error("");
      toast.add({
        type: "success",
        description: "Mã OTP đã được gửi về email của bạn.",
      });
    } catch (error) {
      setStep1Error(extractErrorMessage(error, "Lỗi yêu cầu OTP."));
    } finally {
      setIsLoadingPwd(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep2Error("");
    const otpString = otp.join("");
    if (otpString.length < 6)
      return setStep2Error("Vui lòng nhập đầy đủ 6 số OTP.");

    setIsLoadingPwd(true);
    try {
      const res = await authService.verifyChangePasswordOtp(otpString);
      if (res.data?.actionToken) {
        setActionToken(res.data.actionToken);
        setPwdStep(3);
      }
    } catch (error: unknown) {
      const err = error as { response?: { status?: number } };

      if (err?.response?.status === 429) {
        setPwdStep(1);
        setCurrentPassword("");
        setOtp(Array(6).fill(""));
        setStep1Error(
          "Bạn đã nhập sai OTP quá số lần. Vui lòng xin lại mã mới.",
        );
      } else {
        setStep2Error(extractErrorMessage(error, "Mã OTP không hợp lệ."));
        setOtp(Array(6).fill(""));
        otpRefs.current[0]?.focus();
      }
    } finally {
      setIsLoadingPwd(false);
    }
  };

  const handleExecuteChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep3Error("");
    const isNewPwdValid =
      newPassword.length >= 8 &&
      REGEX_PATTERNS.HAS_UPPER.test(newPassword) &&
      REGEX_PATTERNS.HAS_LOWER.test(newPassword) &&
      REGEX_PATTERNS.HAS_NUMBER.test(newPassword) &&
      REGEX_PATTERNS.HAS_SPECIAL.test(newPassword);
    const isConfirmValid =
      confirmPassword.length > 0 && confirmPassword === newPassword;
    if (!isNewPwdValid || !isConfirmValid) return;

    setIsLoadingPwd(true);
    try {
      await authService.executeChangePassword({
        actionToken,
        newPassword,
        confirmPassword,
      });
      setPwdStep(4);
      localStorage.removeItem("accessToken");
      setTimeout(() => {
        setIsPwdModalOpen(false);
        dispatch(logout());
        dispatch(clearCart());
        dispatch(clearHeartList());
        router.push("/");
        setTimeout(() => {
          dispatch(openAuthModal("login"));
        }, 500);
      }, 2000);
    } catch (error) {
      setStep3Error(extractErrorMessage(error, "Lỗi đổi mật khẩu."));
    } finally {
      setIsLoadingPwd(false);
    }
  };

  return {
    user,
    form,
    isDirty,
    isSubmittingProfile,
    isUploadingAvatar,
    fileInputRef,
    isPwdModalOpen,
    setIsPwdModalOpen,
    pwdStep,
    isLoadingPwd,
    step1Error,
    step2Error,
    step3Error,
    focusedInput,
    setFocusedInput,
    currentPassword,
    setCurrentPassword,
    otp,
    setOtp,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    showPwd,
    setShowPwd,
    cooldown,
    otpRefs,
    onSubmitProfile,
    handleFileChange,
    handleRequestOtp,
    handleVerifyOtp,
    handleExecuteChange,
  };
}
