"use client";

import Image from "next/image";
import {
  Loader2,
  ShieldCheck,
  Mail,
  Phone,
  Camera,
  AlertCircle,
  KeyRound,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

// shad
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

// helper & validate
import { checkItemForm } from "@/app/helper/checkItemForm.helper";
import { REGEX_PATTERNS } from "@/app/validates/formAuth.validates";
import { useSettings } from "@/app/user/hooks/useSettings";

// hooks

export default function SettingsTab() {
  const {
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
  } = useSettings();

  if (!user) return null;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 space-y-4 duration-500 sm:space-y-6">
      <div className="rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-6 md:p-8">
        <h1 className="text-lg font-black tracking-tight text-neutral-900 sm:text-xl">
          Tài khoản của tôi
        </h1>
        <p className="mt-1 text-xs text-neutral-500 sm:text-sm">
          Quản lý thông tin hồ sơ và bảo mật tài khoản của bạn.
        </p>
      </div>

      <div className="rounded-3xl border border-neutral-100 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="mb-6 text-base font-bold text-neutral-900">
          Ảnh đại diện
        </h2>
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-8">
          <div
            className={`group relative h-28 w-28 shrink-0 cursor-pointer overflow-hidden rounded-full border-4 border-neutral-50 shadow-sm transition-all ${isUploadingAvatar ? "bg-neutral-200" : "bg-neutral-100 hover:border-red-50"}`}
            onClick={() => !isUploadingAvatar && fileInputRef.current?.click()}
          >
            <Image
              src={user.avatar || "/default-avatar.png"}
              alt="Avatar"
              fill
              className={`object-cover transition-opacity ${isUploadingAvatar ? "opacity-30 blur-sm" : "group-hover:opacity-50"}`}
              unoptimized
            />
            {isUploadingAvatar ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-(--primaryCus)" />
              </div>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
                <Camera className="text-neutral-700" size={28} />
              </div>
            )}
          </div>
          <div className="flex-1 text-center sm:text-left">
            <p className="text-sm font-bold text-neutral-900">
              Thay đổi ảnh đại diện
            </p>
            <p className="mt-1 text-xs leading-relaxed text-neutral-500">
              Định dạng hỗ trợ: JPEG, PNG, JPG.
              <br />
              Dung lượng tối đa: 2MB.
            </p>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/jpeg, image/png, image/jpg"
              className="hidden"
            />
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploadingAvatar}
              className="mt-4 rounded-xl text-xs font-bold text-neutral-700 shadow-sm hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isUploadingAvatar ? "Đang tải ảnh lên..." : "Chọn ảnh mới"}
            </Button>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-neutral-100 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="mb-6 text-base font-bold text-neutral-900">
          Thông tin cá nhân
        </h2>
        <form
          onSubmit={form.handleSubmit(onSubmitProfile)}
          className="space-y-6"
        >
          <div className="space-y-2">
            <label className="text-xs font-bold tracking-wider text-neutral-500 uppercase">
              Họ và Tên
            </label>
            <Input
              {...form.register("fullName")}
              className="h-12 rounded-xl border-neutral-200 bg-neutral-50 px-4 text-sm font-medium text-neutral-900 focus-visible:ring-(--primaryCus)"
            />
          </div>
          <div className="h-px w-full bg-neutral-100" />
          <div className="space-y-2">
            <label className="text-xs font-bold tracking-wider text-neutral-500 uppercase">
              Địa chỉ Email
            </label>
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <Mail className="absolute top-3.5 left-4 h-5 w-5 text-neutral-400" />
                <Input
                  value={user.email}
                  disabled
                  className="h-12 cursor-not-allowed rounded-xl border-neutral-200 bg-neutral-100/50 pl-11 font-medium text-neutral-500 opacity-70"
                />
              </div>
            </div>
            <div className="mt-1.5 flex items-center justify-between">
              {user.isEmailVerified ? (
                <p className="flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                  <ShieldCheck size={14} /> Đã xác minh bảo mật
                </p>
              ) : (
                <p className="flex items-center gap-1 text-[11px] font-bold text-amber-500">
                  <AlertCircle size={14} /> Chưa xác minh email
                </p>
              )}
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold tracking-wider text-neutral-500 uppercase">
              Số điện thoại
            </label>
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
              <div className="relative flex-1">
                <Phone className="absolute top-3.5 left-4 h-5 w-5 text-neutral-400" />
                <Input
                  value={user.phone || "Chưa cập nhật"}
                  disabled
                  className="h-12 cursor-not-allowed rounded-xl border-neutral-200 bg-neutral-100/50 pl-11 font-medium text-neutral-500 opacity-70"
                />
              </div>
              <Button
                type="button"
                variant="outline"
                className="h-11 w-full shrink-0 rounded-xl font-bold text-neutral-600 transition-colors hover:border-neutral-300 hover:bg-neutral-50 sm:h-12 sm:w-auto"
              >
                {user.phone ? "Thay đổi" : "Thiết lập"}
              </Button>
            </div>
          </div>
          <div className="mt-6 flex items-center justify-end border-t border-neutral-100 pt-5 sm:mt-8 sm:pt-6">
            <Button
              type="submit"
              disabled={!isDirty || isSubmittingProfile}
              className="h-11 w-full rounded-xl bg-(--primaryCus) px-8 text-xs font-bold tracking-wider text-white uppercase shadow-lg shadow-red-200 transition-all hover:bg-(--primaryCus)/90 disabled:bg-neutral-200 disabled:text-neutral-400 disabled:shadow-none sm:h-12 sm:w-auto sm:text-sm"
            >
              {isSubmittingProfile ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Đang lưu...
                </>
              ) : (
                "Lưu thay đổi"
              )}
            </Button>
          </div>
        </form>
      </div>

      <div className="rounded-3xl border border-neutral-100 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="mb-6 text-base font-bold text-neutral-900">
          Bảo mật tài khoản
        </h2>
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-neutral-100 bg-neutral-50 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
              <KeyRound size={20} className="text-neutral-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-neutral-900">
                Mật khẩu đăng nhập
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                Đổi mật khẩu định kỳ giúp bảo vệ tài khoản của bạn khỏi các rủi
                ro bảo mật.
              </p>
            </div>
          </div>
          <Dialog open={isPwdModalOpen} onOpenChange={setIsPwdModalOpen}>
            <DialogTrigger
              render={
                <Button
                  variant="outline"
                  className="shrink-0 rounded-xl bg-white font-bold text-neutral-700 shadow-sm hover:border-neutral-300"
                >
                  Đổi mật khẩu
                </Button>
              }
            />
            <DialogContent className="w-[calc(100vw-24px)] max-w-md rounded-2xl p-5 sm:rounded-[2rem] sm:p-8">
              {pwdStep === 1 && (
                <form
                  onSubmit={handleRequestOtp}
                  className="animate-in fade-in zoom-in-95"
                >
                  <DialogHeader className="mb-6">
                    <DialogTitle className="text-xl font-black text-neutral-900">
                      Xác thực danh tính
                    </DialogTitle>
                    <DialogDescription className="mt-2 text-xs text-neutral-500">
                      Vui lòng nhập mật khẩu hiện tại để tiếp tục.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="relative space-y-1">
                      <Input
                        type={showPwd.current ? "text" : "password"}
                        placeholder="Mật khẩu hiện tại"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className={`h-12 rounded-xl pr-10 focus-visible:ring-(--primaryCus) ${step1Error ? "border-red-500 bg-red-50 text-red-600 focus-visible:ring-red-500" : "bg-neutral-50"}`}
                        required
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowPwd({ ...showPwd, current: !showPwd.current })
                        }
                        className={`absolute top-3.5 right-3 hover:text-neutral-600 ${step1Error ? "text-red-400" : "text-neutral-400"}`}
                      >
                        {showPwd.current ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                      {step1Error && (
                        <p className="animate-in fade-in slide-in-from-top-1 mt-1.5 flex items-center gap-1 text-[11px] font-bold text-red-500">
                          <AlertCircle size={12} /> {step1Error}
                        </p>
                      )}
                    </div>
                    <Button
                      type="submit"
                      disabled={isLoadingPwd || !currentPassword}
                      className="h-12 w-full rounded-xl bg-(--primaryCus) font-bold tracking-wider text-white uppercase hover:bg-(--primaryCus)/90 disabled:opacity-50"
                    >
                      {isLoadingPwd ? (
                        <Loader2 className="animate-spin" />
                      ) : (
                        "Xác thực & Gửi mã"
                      )}
                    </Button>
                  </div>
                </form>
              )}

              {pwdStep === 2 && (
                <form
                  onSubmit={handleVerifyOtp}
                  className="animate-in fade-in slide-in-from-right-4"
                >
                  <DialogHeader className="mb-6 text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-(--primaryCus)">
                      <ShieldCheck size={24} />
                    </div>
                    <DialogTitle className="text-xl font-black text-neutral-900">
                      Nhập mã xác thực
                    </DialogTitle>
                    <DialogDescription className="mt-2 text-xs text-neutral-500">
                      Mã OTP gồm 6 chữ số đã được gửi tới email <br />
                      <b className="text-neutral-700">{user.email}</b>
                    </DialogDescription>
                  </DialogHeader>
                  <div className="flex justify-center gap-1.5 sm:gap-2">
                    {otp.map((digit, i) => (
                      <Input
                        key={i}
                        ref={(el) => {
                          otpRefs.current[i] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => {
                          const v = e.target.value.replace(/\D/g, "").slice(-1);
                          const n = [...otp];
                          n[i] = v;
                          setOtp(n);
                          if (v && i < 5) otpRefs.current[i + 1]?.focus();
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Backspace" && !otp[i] && i > 0)
                            otpRefs.current[i - 1]?.focus();
                        }}
                        className={`h-11 w-9 rounded-xl p-0 text-center text-base font-black focus-visible:ring-(--primaryCus) sm:h-12 sm:w-12 sm:text-lg ${step2Error ? "border-red-500 bg-red-50 text-red-600" : "border-neutral-200 bg-neutral-50"}`}
                      />
                    ))}
                  </div>
                  <div className="mt-2 h-6 text-center">
                    {step2Error && (
                      <p className="animate-in fade-in text-xs font-bold text-red-500">
                        {step2Error}
                      </p>
                    )}
                  </div>
                  <div className="space-y-4">
                    <Button
                      type="submit"
                      disabled={isLoadingPwd || otp.join("").length < 6}
                      className="h-12 w-full rounded-xl bg-(--primaryCus) font-bold tracking-wider text-white uppercase hover:bg-(--primaryCus)/90 disabled:opacity-50"
                    >
                      {isLoadingPwd ? (
                        <Loader2 className="animate-spin" />
                      ) : (
                        "Xác nhận mã"
                      )}
                    </Button>
                    <div className="text-center text-xs font-medium text-neutral-500">
                      {cooldown > 0 ? (
                        <span>Gửi lại mã sau {cooldown}s</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleRequestOtp()}
                          className="font-bold text-(--primaryCus) hover:underline"
                        >
                          Gửi lại mã
                        </button>
                      )}
                    </div>
                  </div>
                </form>
              )}

              {pwdStep === 3 && (
                <form
                  onSubmit={handleExecuteChange}
                  className="animate-in fade-in slide-in-from-right-4"
                >
                  <DialogHeader className="mb-6">
                    <DialogTitle className="text-xl font-black text-neutral-900">
                      Thiết lập mật khẩu mới
                    </DialogTitle>
                    <DialogDescription className="mt-2 text-xs text-neutral-500">
                      Tạo mật khẩu mạnh để bảo vệ tài khoản của bạn.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    {step3Error && (
                      <div className="animate-in fade-in slide-in-from-top-2 rounded-xl border border-red-100 bg-red-50 p-3">
                        <p className="flex items-center justify-center gap-1.5 text-xs font-bold text-red-600">
                          <AlertCircle size={14} /> {step3Error}
                        </p>
                      </div>
                    )}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold tracking-wider text-neutral-500 uppercase">
                        Mật khẩu mới
                      </label>
                      <div className="relative">
                        <Input
                          type={showPwd.new ? "text" : "password"}
                          placeholder="Nhập mật khẩu mới"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          onFocus={() => setFocusedInput("newPassword")}
                          className={`h-12 rounded-xl pr-10 focus-visible:ring-(--primaryCus) ${step3Error ? "border-red-500 bg-red-50" : "bg-neutral-50"}`}
                          required
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowPwd({ ...showPwd, new: !showPwd.new })
                          }
                          className="absolute top-3.5 right-3 text-neutral-400 hover:text-neutral-600"
                        >
                          {showPwd.new ? (
                            <EyeOff size={18} />
                          ) : (
                            <Eye size={18} />
                          )}
                        </button>
                      </div>
                      <div
                        className={`grid transition-all duration-300 ease-in-out ${focusedInput === "newPassword" || newPassword.length > 0 ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                      >
                        <div className="overflow-hidden">
                          <div className="mt-1.5 grid grid-cols-1 gap-x-2 gap-y-1 rounded-lg border border-neutral-100 bg-neutral-50 p-2.5 min-[380px]:grid-cols-2">
                            {checkItemForm(
                              newPassword.length >= 8,
                              "Tối thiểu 8 ký tự",
                            )}
                            {checkItemForm(
                              REGEX_PATTERNS.HAS_UPPER.test(newPassword),
                              "1 Chữ cái hoa",
                            )}
                            {checkItemForm(
                              REGEX_PATTERNS.HAS_LOWER.test(newPassword),
                              "1 Chữ thường",
                            )}
                            {checkItemForm(
                              REGEX_PATTERNS.HAS_NUMBER.test(newPassword),
                              "1 Chữ số",
                            )}
                            {checkItemForm(
                              REGEX_PATTERNS.HAS_SPECIAL.test(newPassword),
                              "1 Ký tự đặc biệt",
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold tracking-wider text-neutral-500 uppercase">
                        Xác nhận mật khẩu
                      </label>
                      <div className="relative">
                        <Input
                          type={showPwd.confirm ? "text" : "password"}
                          placeholder="Nhập lại mật khẩu"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          onFocus={() => setFocusedInput("confirmPassword")}
                          className="h-12 rounded-xl bg-neutral-50 pr-10 focus-visible:ring-(--primaryCus)"
                          required
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowPwd({
                              ...showPwd,
                              confirm: !showPwd.confirm,
                            })
                          }
                          className="absolute top-3.5 right-3 text-neutral-400 hover:text-neutral-600"
                        >
                          {showPwd.confirm ? (
                            <EyeOff size={18} />
                          ) : (
                            <Eye size={18} />
                          )}
                        </button>
                      </div>
                      <div
                        className={`grid transition-all duration-300 ease-in-out ${focusedInput === "confirmPassword" || confirmPassword.length > 0 ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                      >
                        <div className="overflow-hidden">
                          <div className="mt-1.5 rounded-lg border border-neutral-100 bg-neutral-50 p-2.5">
                            {checkItemForm(
                              confirmPassword.length > 0 &&
                                confirmPassword === newPassword,
                              "Mật khẩu xác nhận trùng khớp",
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    <Button
                      type="submit"
                      disabled={
                        isLoadingPwd ||
                        newPassword.length < 8 ||
                        confirmPassword !== newPassword
                      }
                      className="mt-2 h-12 w-full rounded-xl bg-(--primaryCus) font-bold tracking-wider text-white uppercase hover:bg-(--primaryCus)/90 disabled:opacity-50"
                    >
                      {isLoadingPwd ? (
                        <Loader2 className="animate-spin" />
                      ) : (
                        <span className="flex items-center justify-center">
                          Hoàn tất <ArrowRight size={16} className="ml-2" />
                        </span>
                      )}
                    </Button>
                  </div>
                </form>
              )}

              {pwdStep === 4 && (
                <div className="animate-in zoom-in-95 flex flex-col items-center justify-center py-6 text-center duration-500">
                  <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-500">
                    <CheckCircle2 size={48} strokeWidth={2.5} />
                  </div>
                  <DialogTitle className="mb-2 text-2xl font-black text-neutral-900">
                    Đổi mật khẩu thành công!
                  </DialogTitle>
                  <DialogDescription className="text-sm text-neutral-500">
                    Tài khoản của bạn đã được bảo vệ với mật khẩu mới.
                  </DialogDescription>
                  <div className="mt-8 flex items-center justify-center gap-2 text-xs font-bold text-neutral-400">
                    <Loader2 size={14} className="animate-spin" />
                    Đang chuyển hướng để đăng nhập lại...
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}
